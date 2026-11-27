// lib/exhibits/ds-lite.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'ds-lite' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { canvasTex, grainMap, GROOVE, rgeo, bgeo, place, merged, contactShadows, roundRect, shadowed, rbox, box, cyl, at } = MUSEUM.mod['lib/kit/core.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

/* =====================================================================
   "Doodle Drop" — an original two-screen stylus puzzle for the DS exhibit.
   Draw lines on the lower (touch) screen; the ball falls from the upper
   screen and must land in the cup. World: x 0..256, upper screen y 0..192,
   a hidden gap (the hinge), then the lower screen.
   ===================================================================== */
const SFX = (() => {
  let ac = null, muted = false;
  function tone(f, d = 0.06, type = 'square', vol = 0.05, slide = 0) {
    if (muted) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
      gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    } catch { /* audio unavailable */ }
  }
  return {
    click: () => tone(1500, 0.025, 'square', 0.02),
    bounce: (v) => tone(200 + Math.min(v, 300), 0.05, 'triangle', 0.05),
    star: () => { tone(988, 0.07); setTimeout(() => tone(1319, 0.12), 70); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'square', 0.04), i * 110)),
    fail: () => tone(330, 0.35, 'sawtooth', 0.035, -240),
    drop: () => tone(520, 0.1, 'triangle', 0.05, 400),
    toggle() { muted = !muted; return muted; },
  };
})();

const GW = 256, GH = 192, GAP = 40, BY = GH + GAP;   // BY: world y of the lower screen's top edge
const lb = (y) => BY + y;
const BR = 5, GRAV = 300, VMAX = 330;
const LEVELS = [
  { name: 'FIRST DROP', hint: 'DRAW A RAMP TO THE CUP', spawn: 40, ink: 260,
    walls: [], spikes: [], pegs: [], stars: [[110, lb(92)], [168, lb(128)]], cup: [232, lb(184)] },
  { name: 'DETOUR', hint: 'GET OVER THE WALL', spawn: 214, ink: 240,
    walls: [[246, 66, 176, 96], [152, 62, 152, 128], [128, lb(72), 128, lb(192)]], spikes: [], pegs: [],
    stars: [[96, lb(44)], [56, lb(120)]], cup: [36, lb(184)] },
  { name: 'PEG FIELD', hint: 'D-PAD MOVES THE BALL', spawn: 112, ink: 220,
    walls: [[36, lb(112), 36, lb(188)]], spikes: [[0, lb(190), 256, lb(190)]],
    pegs: [[64, 104, 10], [128, 104, 10], [192, 104, 10], [96, 146, 8], [160, 146, 8]],
    stars: [[128, lb(40)], [84, lb(84)]], cup: [36, lb(112)] },
  { name: 'PEG PARADE', hint: 'MIND THE PEGS', spawn: 128, ink: 210,
    walls: [[8, 104, 106, 146], [248, 104, 150, 146]], spikes: [[0, lb(190), 256, lb(190)]],
    pegs: [[100, lb(92), 9], [156, lb(92), 9], [128, lb(132), 9]],
    stars: [[186, lb(56)], [60, lb(60)]], cup: [228, lb(122)] },
  { name: 'UNDER THE BAR', hint: 'SNEAK UNDER THE BAR', spawn: 228, ink: 240,
    walls: [[250, 64, 158, 90], [134, 56, 134, 120], [22, 136, 146, 158], [0, lb(104), 100, lb(104)]],
    spikes: [[100, lb(190), 256, lb(190)]], pegs: [],
    stars: [[150, lb(80)], [112, lb(150)]], cup: [36, lb(184)] },
];
const PAL = { ink: '#2346c7', wall: '#4a3f55', ball: '#e8402f', star: '#ffc83a', cream: '#ecdcc4', dark: '#231c18', orange: '#e8a93c' };

function pxText(g, s, x, y, { size = 8, color = PAL.dark, align = 'left', font = 'Silkscreen', weight = 400, outline = null } = {}) {
  g.font = `${weight} ${size}px "${font}", monospace`; g.textAlign = align; g.textBaseline = 'top';
  if (outline) { g.lineJoin = 'round'; g.lineWidth = Math.max(2, size / 6); g.strokeStyle = outline; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}
function drawStar(g, x, y, r, rot, fill, stroke) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath(); g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); }
}
function graphPaper(g, yOff) {
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, GW, GH);
  g.fillStyle = '#dde8f2';
  for (let y = (16 - (yOff % 16)) % 16; y < GH; y += 16) g.fillRect(0, y, GW, 1);
  for (let x = 0; x < GW; x += 16) g.fillRect(x, 0, 1, GH);
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

class DoodleDrop {
  constructor(held) {
    this.held = held; this.state = 'off'; this.t = 0; this.st = 0; this.parts = [];
    this.toastT = 0; this.lastBounce = 0; this.best = LEVELS.map(() => 0);
  }
  power(on) { this.state = on ? 'title' : 'off'; this.st = 0; this.parts = []; this.stroke = null; }
  setState(s) { this.state = s; this.st = 0; }
  toast(text) { this.toastText = text; this.toastT = 1.3; }
  load(i) {
    this.level = (i + LEVELS.length) % LEVELS.length;
    const L = this.L = LEVELS[this.level];
    this.spawnX = L.spawn; this.strokes = []; this.stroke = null; this.ink = L.ink;
    const [cx, cy] = L.cup, hw = 20, h = 28;
    this.cup = { x: cx, y: cy, hw, h };
    this.solids = [...L.walls, [cx - hw, cy - h, cx - hw, cy], [cx - hw, cy, cx + hw, cy], [cx + hw, cy - h, cx + hw, cy]];
    this.aim();
  }
  aim() {
    this.setState('aim');
    this.ball = { x: this.spawnX, y: 24, vx: 0, vy: 0 }; this.still = 0;
    this.stars = this.L.stars.map(([x, y]) => ({ x, y, got: false }));
  }
  strokeLen(s) { let d = 0; for (let i = 1; i < s.length; i++) d += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return d; }

  // ---- input ----
  button(name) {
    if (name === 'SELECT') { this.toast(SFX.toggle() ? 'SOUND OFF' : 'SOUND ON'); return; }
    const s = this.state;
    if (s === 'title' || s === 'end') { if (name === 'A' || name === 'START') { this.load(0); SFX.drop(); } return; }
    if (s === 'win') return;
    if (name === 'L' || name === 'R') { this.load(this.level + (name === 'R' ? 1 : -1)); return; }
    if (name === 'START') { this.load(this.level); this.toast('RESTART'); return; }
    if (name === 'X') {
      const last = this.strokes.pop();
      if (last) { this.ink += this.strokeLen(last); if (last === this.stroke) this.stroke = null; }
      return;
    }
    if (name === 'Y') { this.strokes = []; this.stroke = null; this.ink = this.L.ink; return; }
    if (name === 'A' && s === 'aim') { this.setState('drop'); SFX.drop(); return; }
    if (name === 'B' && (s === 'drop' || s === 'fail')) this.aim();
  }
  pointer(type, x, y) {
    if (type === 'down' && (this.state === 'title' || this.state === 'end')) { this.load(0); SFX.drop(); return; }
    if (!['aim', 'drop', 'fail'].includes(this.state)) { this.stroke = null; return; }
    if (type === 'up') { this.stroke = null; this.strokes = this.strokes.filter(s => s.length > 1); return; }
    const wy = y + BY;
    if (type === 'down') {
      if (this.ink < 3) { this.toast('OUT OF INK!'); return; }
      this.stroke = [[x, wy]]; this.strokes.push(this.stroke);
      return;
    }
    if (!this.stroke) return;
    const p = this.stroke[this.stroke.length - 1];
    let dx = x - p[0], dy = wy - p[1];
    const d = Math.hypot(dx, dy);
    if (d < 3) return;
    const use = Math.min(d, this.ink);
    dx *= use / d; dy *= use / d;
    this.stroke.push([p[0] + dx, p[1] + dy]);
    this.ink -= use;
    if (this.ink < 0.5) { this.ink = 0; this.stroke = null; this.toast('OUT OF INK!'); }
  }

  // ---- simulation ----
  update(dt) {
    this.t += dt; this.st += dt;
    if (this.toastT > 0) this.toastT -= dt;
    for (const p of this.parts) { p.life -= dt; p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.parts = this.parts.filter(p => p.life > 0);
    const b = this.ball;
    switch (this.state) {
      case 'aim': {
        const dir = (this.held.RIGHT ? 1 : 0) - (this.held.LEFT ? 1 : 0);
        this.spawnX = Math.max(10, Math.min(GW - 10, this.spawnX + dir * 110 * dt));
        b.x = this.spawnX; b.y = 24 + Math.sin(this.t * 4) * 1.5;
        break;
      }
      case 'drop': {
        const n = 8, h = dt / n;
        for (let i = 0; i < n && this.state === 'drop'; i++) this.physics(h);
        if (this.state === 'drop') {
          this.still = Math.hypot(b.vx, b.vy) < 8 ? this.still + dt : 0;
          if (this.still > 1.6) this.fail('STUCK!');
          else if (this.st > 14) this.fail('TIME UP!');
        }
        break;
      }
      case 'win':
        if (this.st > 1.8) { if (this.level === LEVELS.length - 1) this.setState('end'); else this.load(this.level + 1); }
        break;
      case 'fail':
        if (this.st > 1.1) this.aim();
        break;
    }
  }
  physics(h) {
    const b = this.ball;
    b.vy += GRAV * h;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
    b.x += b.vx * h; b.y += b.vy * h;
    if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.5; }
    if (b.x > GW - BR) { b.x = GW - BR; b.vx = -Math.abs(b.vx) * 0.5; }
    for (const w of this.solids) this.hitSeg(w[0], w[1], w[2], w[3], 2, 0.1);
    for (const s of this.strokes) for (let i = 1; i < s.length; i++) this.hitSeg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], 1.5, 0.25);
    for (const [x, y, r] of this.L.pegs) this.hitCircle(x, y, r, 0.55);
    for (const s of this.L.spikes) if (segDist(b.x, b.y, ...s) < BR + 4) return this.fail('OUCH!');
    for (const s of this.stars) {
      if (!s.got && Math.hypot(s.x - b.x, s.y - b.y) < BR + 7) { s.got = true; SFX.star(); this.burst(s.x, s.y, PAL.star, 12); }
    }
    const c = this.cup;
    if (Math.abs(b.x - c.x) < c.hw - 2 && b.y > c.y - c.h + 2 && b.y < c.y) return this.win();
    if (b.y > BY + GH + 14) return this.fail('MISSED!');
  }
  hitSeg(ax, ay, bx, by, th, rest) {
    const b = this.ball, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    let t = L2 ? ((b.x - ax) * dx + (b.y - ay) * dy) / L2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + dx * t, py = ay + dy * t, r = BR + th;
    let nx = b.x - px, ny = b.y - py;
    const d = Math.hypot(nx, ny);
    if (d >= r) return;
    if (d < 1e-6) { const l = Math.hypot(dx, dy) || 1; nx = dy / l; ny = -dx / l; if (ny > 0) { nx = -nx; ny = -ny; } }
    else { nx /= d; ny /= d; }
    this.resolve(px + nx * r, py + ny * r, nx, ny, rest);
  }
  hitCircle(x, y, r, rest) {
    const b = this.ball; let nx = b.x - x, ny = b.y - y;
    const d = Math.hypot(nx, ny);
    if (d >= BR + r || d < 1e-6) return;
    nx /= d; ny /= d;
    this.resolve(x + nx * (BR + r), y + ny * (BR + r), nx, ny, rest);
  }
  resolve(x, y, nx, ny, rest) {
    const b = this.ball; b.x = x; b.y = y;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    b.vx -= (1 + rest) * vn * nx; b.vy -= (1 + rest) * vn * ny;
    b.vx *= 0.998; b.vy *= 0.998;
    if (-vn > 70 && this.t - this.lastBounce > 0.08) { this.lastBounce = this.t; SFX.bounce(-vn); }
  }
  win() {
    this.setState('win'); SFX.win();
    this.best[this.level] = Math.max(this.best[this.level], this.stars.filter(s => s.got).length);
    this.burst(this.cup.x, this.cup.y - 20, PAL.star, 18); this.burst(this.cup.x, this.cup.y - 20, '#d6463f', 10);
  }
  fail(msg) { this.setState('fail'); this.failMsg = msg; SFX.fail(); this.burst(this.ball.x, this.ball.y, '#8d93a0', 10); }
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * 170, vy: -40 - Math.random() * 120, life: 0.6 + Math.random() * 0.5, color });
  }

  // ---- rendering ----
  drawWorld(g, yOff) {
    const L = this.L, t = this.t;
    g.save(); g.translate(0, -yOff); g.lineCap = g.lineJoin = 'round';
    for (const [ax, ay, bx, by] of L.spikes) {
      const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, nx = uy, ny = -ux;
      g.fillStyle = '#8d93a0'; g.strokeStyle = '#3d4250'; g.lineWidth = 1;
      for (let d = 0; d < len - 0.1; d += 8) {
        const x0 = ax + ux * d, y0 = ay + uy * d;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ux * 4 + nx * 7, y0 + uy * 4 + ny * 7); g.lineTo(x0 + ux * 8, y0 + uy * 8);
        g.closePath(); g.fill(); g.stroke();
      }
    }
    g.strokeStyle = PAL.wall; g.lineWidth = 4;
    for (const [ax, ay, bx, by] of L.walls) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    for (const [x, y, r] of L.pegs) {
      g.fillStyle = '#7d6bd6'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#3b2f7a'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - r * 0.45, y - r * 0.55, 2, 2);
    }
    // cup + flag
    const c = this.cup;
    g.fillStyle = 'rgba(232,169,60,.25)'; g.fillRect(c.x - c.hw, c.y - c.h, c.hw * 2, c.h);
    g.strokeStyle = '#c9861d'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(c.x - c.hw, c.y - c.h); g.lineTo(c.x - c.hw, c.y); g.lineTo(c.x + c.hw, c.y); g.lineTo(c.x + c.hw, c.y - c.h); g.stroke();
    const fx = c.x + (c.x > GW / 2 ? -c.hw : c.hw) * 0.6, fy = c.y - c.h;
    g.strokeStyle = PAL.wall; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 20); g.stroke();
    g.fillStyle = '#d6463f'; g.beginPath(); g.moveTo(fx, fy - 20); g.lineTo(fx + 11, fy - 16 + Math.sin(t * 6) * 1.5); g.lineTo(fx, fy - 12); g.fill();
    for (const s of this.stars || []) if (!s.got) drawStar(g, s.x, s.y, 6, t * 1.5, PAL.star, '#a8741a');
    g.strokeStyle = PAL.ink; g.lineWidth = 3;
    for (const s of this.strokes) {
      if (s.length < 2) continue;
      g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1]); g.stroke();
    }
    if (this.state !== 'fail' || this.st < 0.25 || Math.floor(this.st * 10) % 2) {
      const b = this.ball;
      g.fillStyle = PAL.ball; g.beginPath(); g.arc(b.x, b.y, BR, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#7a1d14'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#fff'; g.fillRect(b.x - 2.5, b.y - 2.5, 2, 2);
    }
    for (const p of this.parts) { g.fillStyle = p.color; g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
    g.restore();
  }
  drawTitle(g, upper) {
    const t = this.t;
    if (upper) {
      const gr = g.createLinearGradient(0, 0, 0, GH);
      ['#efb043', '#e5762f', '#d6463f', '#a83355', '#5e2a4f'].forEach((c, i) => gr.addColorStop(i / 4, c));
      g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
      if (this.state === 'end') {
        pxText(g, 'ALL CLEAR!', 128, 40, { size: 30, font: 'Pixelify Sans', weight: 700, color: PAL.cream, align: 'center', outline: PAL.dark });
        const got = this.best.reduce((a, b) => a + b, 0), all = LEVELS.reduce((a, l) => a + l.stars.length, 0);
        drawStar(g, 104, 100, 9, 0, PAL.star, PAL.dark);
        pxText(g, `${got} / ${all}`, 118, 94, { size: 16, color: PAL.cream, outline: PAL.dark });
      } else {
        pxText(g, 'DOODLE', 128, 26, { size: 34, font: 'Pixelify Sans', weight: 700, color: PAL.cream, align: 'center', outline: PAL.dark });
        pxText(g, 'DROP', 128, 62, { size: 34, font: 'Pixelify Sans', weight: 700, color: PAL.star, align: 'center', outline: PAL.dark });
      }
      g.fillStyle = 'rgba(35,28,24,.5)'; g.fillRect(0, 158, GW, 2);
      const bx = 128 + Math.sin(t * 1.3) * 96, by = 152 - Math.abs(Math.sin(t * 3.2)) * 36;
      g.fillStyle = PAL.ball; g.beginPath(); g.arc(bx, by, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.fillRect(bx - 3, by - 3, 2, 2);
      pxText(g, 'A POCKET PUZZLE FOR THE MUSEUM', 128, 174, { color: PAL.cream, align: 'center' });
    } else {
      graphPaper(g, 0);
      if (Math.floor(t * 2) % 2 === 0) {
        pxText(g, this.state === 'end' ? 'TOUCH TO PLAY AGAIN' : 'TOUCH TO START', 128, 22, { size: 16, font: 'Pixelify Sans', weight: 700, color: PAL.ink, align: 'center' });
      }
      const rows = [['STYLUS', 'DRAW LINES'], ['A', 'DROP THE BALL'], ['B', 'TRY AGAIN'], ['X / Y', 'UNDO / CLEAR'], ['D-PAD', 'MOVE THE BALL'], ['L / R', 'CHANGE LEVEL'], ['SELECT', 'SOUND ON/OFF']];
      rows.forEach(([k, v], i) => {
        pxText(g, k, 112, 62 + i * 16, { color: PAL.ball, align: 'right' });
        pxText(g, v, 122, 62 + i * 16, { color: PAL.dark });
      });
    }
    if (this.st < 0.35 && this.state === 'title') { g.fillStyle = `rgba(255,255,255,${1 - this.st / 0.35})`; g.fillRect(0, 0, GW, GH); }
  }
  drawTop(g) {
    if (this.state === 'off') return;
    if (this.state === 'title' || this.state === 'end') return this.drawTitle(g, true);
    graphPaper(g, 0); this.drawWorld(g, 0);
    const b = this.ball;
    if (this.state === 'aim') {
      g.fillStyle = 'rgba(232,64,47,.45)';
      for (let y = b.y + 12; y < GH; y += 8) g.fillRect(b.x - 1, y, 2, 3);
    }
    g.fillStyle = PAL.dark; g.fillRect(0, 0, GW, 12);
    pxText(g, `${this.level + 1}/${LEVELS.length} ${this.L.name}`, 4, 2, { color: PAL.cream });
    this.stars.forEach((s, i) => drawStar(g, GW - 88 + i * 10, 6, 4, 0, s.got ? PAL.star : '#5a4a3f'));
    pxText(g, 'INK', GW - 66, 2, { color: PAL.orange });
    g.fillStyle = '#5a4a3f'; g.fillRect(GW - 44, 3, 40, 6);
    g.fillStyle = '#4f7cff'; g.fillRect(GW - 44, 3, 40 * this.ink / this.L.ink, 6);
    const msg = this.state === 'aim' ? 'D-PAD MOVE  ·  A DROP' : this.state === 'drop' ? 'B RETRY  ·  X UNDO  ·  Y CLEAR' : '';
    if (msg) {
      g.fillStyle = 'rgba(35,28,24,.78)'; g.fillRect(0, GH - 13, GW, 13);
      pxText(g, msg, 128, GH - 11, { color: PAL.cream, align: 'center' });
    }
  }
  drawBottom(g) {
    if (this.state === 'off') return;
    if (this.state === 'title' || this.state === 'end') return this.drawTitle(g, false);
    graphPaper(g, BY); this.drawWorld(g, BY);
    if (this.state === 'aim' && !this.strokes.length) pxText(g, this.L.hint, 128, 6, { color: '#8b7f74', align: 'center' });
    const banner = (s, col) => pxText(g, s, 128, 70, { size: 28, font: 'Pixelify Sans', weight: 700, color: col, align: 'center', outline: '#fffaf0' });
    if (this.state === 'win') banner('NICE!', '#2a9d4b');
    if (this.state === 'fail') banner(this.failMsg, '#d6463f');
    if (this.toastT > 0) {
      g.fillStyle = 'rgba(35,28,24,.85)'; g.fillRect(64, 150, 128, 18);
      pxText(g, this.toastText, 128, 155, { color: PAL.cream, align: 'center' });
    }
  }
}

/* =====================================================================
   Nintendo DS Lite (2006) — clickable buttons, touch screen, mini-game
   ===================================================================== */
const DS_KEYS = {
  ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT',
  KeyX: 'A', KeyZ: 'B', KeyS: 'X', KeyA: 'Y', KeyQ: 'L', KeyW: 'R',
  Enter: 'START', ShiftLeft: 'SELECT', ShiftRight: 'SELECT',
};
function makeDSLite() {
  const root = new THREE.Group();
  const S = 4.0 / 133, m = (mm) => mm * S;           // real dimensions in millimetres → scene units
  const W = m(133), D = m(73.9), HB = m(12), HT = m(9.5);
  // pale pink as on the exhibit photos (≈ #d6b0a4 there; the warm hall light adds saturation, so the hex
  // is greyer): semi-matte, fresh plastic (no agedPlastic)
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xd9a8a3, map: grainMap, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.25 });
  const shellD = new THREE.MeshPhysicalMaterial({ color: 0xc99791, map: grainMap, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.3 });
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xe2b7b2, roughness: 0.35, clearcoat: 0.6 });
  // button legends: one atlas, cells of 64×64 (A B X Y) and 256×64 (START SELECT)
  const legends = canvasTex(512, 128, (g) => {
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = 'bold 42px Arial'; g.fillStyle = '#b48e8c';
    ['A', 'B', 'X', 'Y'].forEach((l, i) => g.fillText(l, 32 + i * 64, 32));
    g.textAlign = 'left'; g.font = 'bold 38px Arial'; g.fillStyle = '#a88381';
    g.fillText('START', 8, 96); g.fillText('SELECT', 264, 96);
  });
  const legendMat = new THREE.MeshStandardMaterial({ map: legends, transparent: true, opacity: 0.45, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const legend = (u0, v0, du, dv, w, h) => { // a flat label from the atlas cell [u0, u0 + du] × [v0, v0 + dv]
    const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * du, v0 + uv.getY(i) * dv);
    const mesh = new THREE.Mesh(geo, legendMat); mesh.rotation.x = -Math.PI / 2; return mesh;
  };
  const black = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 });
  const acrylic = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false });
  const led = new THREE.MeshStandardMaterial({ color: 0x2c3a2f, emissive: 0x000000 });

  const held = {};
  const game = new DoodleDrop(held);
  const btns = {};                                   // name → { obj, axis, rest, depth, k }
  const tag = (obj, name) => obj.traverse(o => { o.userData.btn = name; });
  const addBtn = (name, obj, axis = 'y', depth = -m(1)) => { tag(obj, name); btns[name] = { obj, axis, rest: obj.position[axis], depth, k: 0 }; };

  // pedestal with a museum-orange band
  const TOP = 0.62;
  at(rbox(5.4, TOP, 3.8, 0.05, new THREE.MeshStandardMaterial({ color: 0x2e241f, roughness: 0.55 }), 4), 0, TOP / 2, 0.1, root);
  at(box(5.42, 0.05, 3.82, new THREE.MeshStandardMaterial({ color: 0xe8a93c, roughness: 0.5 })), 0, TOP - 0.12, 0.1, root);

  // the console sits tilted on an acrylic stand so both screens face the visitor
  const TILT = 0.6, FZ = 1.25;
  const ds = at(new THREE.Group(), 0, TOP + 0.06, FZ, root);
  ds.rotation.x = TILT;
  at(box(W * 0.8, 0.04, D * 0.94, acrylic), 0, -0.025, -D * 0.48, ds);
  at(box(W * 0.8, 0.12, 0.04, acrylic), 0, 0.01, 0.03, ds);
  const back = new THREE.Vector3(0, -0.045, -D * 0.92).applyAxisAngle(new THREE.Vector3(1, 0, 0), TILT).add(ds.position);
  const legH = back.y - TOP;
  at(box(W * 0.78, legH, 0.04, acrylic), 0, TOP + legH / 2, back.z, root);
  at(box(W * 0.78, 0.03, FZ - back.z, acrylic), 0, TOP + 0.015, (FZ + back.z) / 2, root);

  // flat slab with rounded corners in plan and a small bevel on the edges (y = 0…h, centred in x/z):
  // DS Lite halves are flat with crisp edges, a RoundedBox of the same radius looks like a pillow
  const slab = (w, d, h, r, bev = m(1.1)) => new THREE.ExtrudeGeometry(roundRect(w - 2 * bev, d - 2 * bev, r - bev),
    { depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: seg(6, 4) })
    .translate(0, 0, bev).rotateX(-Math.PI / 2);

  // ---- lower half (origin = front-bottom edge; back/hinge toward −z) ----
  at(shadowed(new THREE.Mesh(slab(W, D, HB, m(4)), shell)), 0, 0, -D / 2, ds);
  const zs = m(-35.5);
  at(box(m(66), m(0.4), m(50), black), 0, HB + m(0.1), zs, ds);
  const bot = new Screen(m(62), m(46.5), { res: [GW, GH], pixel: true, fps: 60, offColor: 0x141615, draw: (g) => game.drawBottom(g) });
  bot.mesh.rotation.x = -Math.PI / 2;
  const lcd = (scr) => Object.assign(scr.mat, { clearcoat: 0, roughness: 1, envMapIntensity: 0, specularIntensity: 0, toneMapped: false });
  lcd(bot);
  at(bot.mesh, 0, HB + m(0.35), zs, ds);
  const frame = (cx, cy, cz, w, h, flat) => { // a raised light bezel around a screen glass (4 strips)
    const t = m(2.4), H = m(0.6), strips = [[0, h / 2 + t / 2, w + 2 * t, t], [0, -h / 2 - t / 2, w + 2 * t, t], [-w / 2 - t / 2, 0, t, h], [w / 2 + t / 2, 0, t, h]];
    return strips.map(([x, y, sw, sh]) => flat ? place(bgeo(sw, H, sh), cx + x, cy, cz - y) : place(bgeo(sw, sh, H), cx + x, cy + y, cz));
  };
  ds.add(merged(frame(0, HB + m(0.3), zs, m(66), m(50), true), btnMat));

  // dark details flush with the shell, one mesh: D-pad well, front edge (volume slot, Slot-2 cover seam,
  // headphone / mic jack), hinge gaps and the microphone slit are added below
  const darks = [];
  const FZ0 = m(0.05), fy = HB * 0.47;                // front face (z = 0) and the height of its parts
  // D-pad sits in a cross-shaped well, slightly larger than the cross
  const DPX = m(-47.5), DPZ = m(-39.5);
  darks.push(place(bgeo(m(18.9), m(0.3), m(6.5)), DPX, HB + m(0.02), DPZ), place(bgeo(m(6.5), m(0.3), m(18.9)), DPX, HB + m(0.02), DPZ));
  // volume slider: a slot with a ribbed knob on its right half
  darks.push(place(bgeo(m(13), m(2.4), m(0.4)), m(-44), fy, FZ0));
  for (let i = 0; i < 4; i++) darks.push(place(bgeo(m(0.35), m(1.6), m(0.3)), m(-41.6) + i * m(1.1), fy, m(0.75)));
  // Slot-2 (GBA) cover: a recessed panel outlined by a thin seam
  const SW = m(62), SH = m(5.6), st = m(0.35);
  for (const [x, y, w, h] of [[0, SH / 2, SW, st], [0, -SH / 2, SW, st], [-SW / 2, 0, st, SH], [SW / 2, 0, st, SH]]) {
    darks.push(place(bgeo(w, h, m(0.3)), x, fy + y, FZ0));
  }
  // headphone / microphone jack: a pill-shaped opening
  darks.push(rgeo(m(9), m(3), m(0.5), m(1.45)).translate(m(44.5), fy, FZ0));
  const knob = at(rbox(m(5), m(2), m(0.9), m(0.4), shellD), m(-40), fy, m(0.3), ds); knob.castShadow = false;

  // D-pad (tilts toward the pressed arm)
  const dpad = at(new THREE.Group(), DPX, HB + m(1.1), DPZ, ds);
  dpad.add(rbox(m(18), m(2.4), m(5.6), m(1), btnMat), rbox(m(5.6), m(2.4), m(18), m(1), btnMat));
  at(cyl(m(1.4), m(1.4), m(0.3), shellD, 20), 0, m(1.2), 0, dpad);
  tag(dpad, 'DPAD');

  // A B X Y (legends are embossed, barely visible on the photo)
  const face = { X: [0, -1], B: [0, 1], Y: [-1, 0], A: [1, 0] };
  for (const [name, [dx, dz]] of Object.entries(face)) {
    const b = at(new THREE.Group(), m(51.5) + dx * m(7.2), HB + m(1.1), m(-43.5) + dz * m(7.2), ds);
    b.add(cyl(m(3.2), m(3.4), m(2.2), btnMat, 32));
    const lbl = legend('ABXY'.indexOf(name) / 8, 0.5, 1 / 8, 0.5, m(4.2), m(4.2)); lbl.position.y = m(1.12); b.add(lbl);
    addBtn(name, b);
  }
  // START / SELECT: below the A B X Y cluster, closer to the screen; labels on their right
  for (const [name, z] of [['START', -18], ['SELECT', -10]]) {
    const b = at(new THREE.Group(), m(42), HB + m(0.7), m(z), ds);
    b.add(cyl(m(1.6), m(1.7), m(1.4), btnMat, 24));
    addBtn(name, b, 'y', -m(0.5));
    const lbl = legend(name === 'START' ? 0 : 0.5, 0, 0.5, 0.5, m(8), m(2)); at(lbl, m(48.5), HB + m(0.05), m(z), ds);
  }
  // L / R shoulders on the back corners
  for (const [name, sx] of [['L', -1], ['R', 1]]) {
    const b = at(new THREE.Group(), sx * m(54), HB * 0.62, -D - m(0.8), ds);
    b.add(rbox(m(22), m(7), m(6), m(2.6), shellD));
    addBtn(name, b, 'z', m(1.4));
  }
  // power slider on the right edge
  const pw = at(rbox(m(2), m(3.5), m(7), m(0.8), shellD), W / 2 + m(0.4), HB * 0.5, m(-14), ds);
  tag(pw, 'POWER');

  // hinge almost full width: a central barrel + two end knuckles with gaps; microphone slit in the
  // middle, two indicator windows ("II": power, charge) on the right knuckle
  const pivotY = HB + HT / 2, pivotZ = -D + m(5), HR = m(5.6);
  const hingeGeo = [[0, m(92)], [m(-53.4), m(13)], [m(53.4), m(13)]]
    .map(([x, len]) => new THREE.CylinderGeometry(HR, HR, len, seg(32, 6)).rotateZ(Math.PI / 2).translate(x, pivotY, pivotZ));
  ds.add(shadowed(new THREE.Mesh(mergeGeometries(hingeGeo), shell)));
  for (const sx of [-1, 1]) darks.push(new THREE.CylinderGeometry(HR * 0.93, HR * 0.93, m(1), seg(24, 6)).rotateZ(Math.PI / 2).translate(sx * m(46.4), pivotY, pivotZ));
  const onHinge = (geo, x, a = 0.45) => geo.rotateX(-a).translate(x, pivotY + HR * Math.sin(a), pivotZ + HR * Math.cos(a)); // on the barrel, facing the visitor
  darks.push(onHinge(bgeo(m(0.7), m(2.6), m(0.3)), 0));
  ds.add(merged(darks, GROOVE));
  ds.add(new THREE.Mesh(onHinge(bgeo(m(0.8), m(2.8), m(0.3)), m(55.2)), led));
  ds.add(new THREE.Mesh(onHinge(bgeo(m(0.8), m(2.8), m(0.3)), m(57.2)), new THREE.MeshStandardMaterial({ color: 0x3a2a22 })));

  // ---- upper half (lid) ----
  const lid = at(new THREE.Group(), 0, pivotY, pivotZ, ds);
  const LL = m(68.5), ly = m(2) + LL / 2;
  // the slab's thickness is along y: centre it and turn it so the inner face looks along +z
  at(shadowed(new THREE.Mesh(slab(W, LL, HT, m(4)).translate(0, -HT / 2, 0).rotateX(Math.PI / 2), shell)), 0, ly, 0, lid);
  const sy = ly + m(0.5);                            // top screen centre
  at(box(m(66), m(51), m(0.4), black), 0, sy, HT / 2 + m(0.1), lid);
  const top = new Screen(m(62), m(46.5), { res: [GW, GH], pixel: true, fps: 60, offColor: 0x141615, draw: (g) => game.drawTop(g) });
  at(top.mesh, 0, sy, HT / 2 + m(0.35), lid);
  lcd(top);
  const holes = []; // speakers: 2 rows × 3 holes on each side + recessed outlines of the 4 rubber bumpers, one mesh
  for (const sx of [-1, 1]) for (const dx of [-4.8, 0, 4.8]) for (const dy of [2.2, -2.2]) {
    holes.push(place(new THREE.CylinderGeometry(m(0.55), m(0.55), m(0.3), seg(10, 6)), sx * m(46) + m(dx), ly + m(dy), HT / 2 + m(0.05), Math.PI / 2));
  }
  const bumpers = [];
  for (const sx of [-1, 1]) for (const dy of [m(26.5), m(-25.5)]) {
    holes.push(place(bgeo(m(2.9), m(2.9), m(0.2)), sx * m(45), sy + dy, HT / 2 + m(0.03)));
    bumpers.push(place(rgeo(m(2.5), m(2.5), m(0.24), m(0.1)), sx * m(45), sy + dy, HT / 2 + m(0.03)));
  }
  lid.add(merged(holes, GROOVE));
  lid.add(merged(bumpers, shellD));
  lid.add(merged(frame(0, sy, HT / 2 + m(0.2), m(66), m(51), false), btnMat));

  root.add(contactShadows([[0, 0.004, 0.1, 5.9, 4.3], [0, TOP + 0.003, (FZ + back.z) / 2, W * 0.95, FZ - back.z + 0.5]]));

  // stylus resting on the pedestal
  const sty = at(new THREE.Group(), 1.95, TOP + 0.04, 1.4, root);
  sty.rotation.y = 0.35;
  const shaft = cyl(m(1.3), m(1.3), m(87), shellD, 16); shaft.rotation.x = Math.PI / 2; sty.add(shaft);
  const tip = cyl(m(0.4), m(1.3), m(4), btnMat, 16); tip.rotation.x = Math.PI / 2; at(tip, 0, 0, m(45.5), sty);

  // ---- interaction ----
  const press = (name, down) => {
    if (!!held[name] === down) return;
    held[name] = down;
    if (down) { SFX.click(); if (bot.on) game.button(name); }
  };
  const dpadDir = (point) => {
    const p = dpad.worldToLocal(point.clone());
    return Math.abs(p.x) > Math.abs(p.z) ? (p.x > 0 ? 'RIGHT' : 'LEFT') : (p.z > 0 ? 'DOWN' : 'UP');
  };
  const uvPx = (uv) => [uv.x * GW, (1 - uv.y) * GH];
  let gest = null;

  return {
    group: root, screens: [top, bot], touchMesh: bot.mesh,
    lid: { obj: lid, open: -0.2 - TILT, closed: Math.PI / 2 },
    view: { y: 2.15, dist: 10.5 },
    hint: 'click a screen to power on · draw with the<br/>stylus on the lower screen · press the buttons',
    keys: [['↑ ↓ ← →', 'D-pad'], ['X · Z', 'A · B'], ['S · A', 'X · Y'], ['Q · W', 'L · R'], ['Enter', 'Start'], ['Shift', 'Select'], ['Mouse', 'stylus on the lower screen']],
    onPower(on) {
      game.power(on);
      for (const k in held) held[k] = false;
      led.emissive.set(on ? 0x33ff66 : 0x000000); led.color.set(on ? 0x66ff99 : 0x2c3a2f);
    },
    tick(now, dt) { // returns true while buttons / d-pad are still moving
      if (bot.on) game.update(dt);
      const k = Math.min(1, dt * 30);
      let moved = 0;
      for (const [name, b] of Object.entries(btns)) {
        const step = ((held[name] ? b.depth : 0) - b.k) * k;
        b.k += step; moved += Math.abs(step);
        b.obj.position[b.axis] = b.rest + b.k;
      }
      const rx = (((held.DOWN ? 1 : 0) - (held.UP ? 1 : 0)) * 0.14 - dpad.rotation.x) * k;
      const rz = (((held.LEFT ? 1 : 0) - (held.RIGHT ? 1 : 0)) * 0.14 - dpad.rotation.z) * k;
      dpad.rotation.x += rx; dpad.rotation.z += rz;
      return moved + Math.abs(rx) + Math.abs(rz) > 1e-6;
    },
    // returns true when the press is ours (the camera should not orbit)
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit) return false;
        const btn = hit.object.userData.btn;
        if (btn === 'POWER') { gest = {}; return 'power'; } // room.js toggles the power
        if (btn) { gest = { btn: btn === 'DPAD' ? dpadDir(hit.point) : btn }; press(gest.btn, true); return true; }
        if (!bot.on) return false;                     // off: a click on a screen powers it on
        if (hit.object === bot.mesh) { gest = { touch: true }; game.pointer('down', ...uvPx(hit.uv)); return true; }
        if (hit.object === top.mesh) { gest = {}; return true; }
        return false;
      }
      if (!gest) return;
      if (type === 'move' && gest.touch) { const hit = pick([bot.mesh]); if (hit) game.pointer('move', ...uvPx(hit.uv)); }
      if (type === 'up') { if (gest.btn) press(gest.btn, false); if (gest.touch) game.pointer('up'); gest = null; }
    },
    onKey(e, down) {
      const name = DS_KEYS[e.code];
      if (!name) return false;
      if (down ? !bot.on : !held[name]) return false;
      if (name === 'START' && document.activeElement !== document.body) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/ds-lite.js'] = { default: makeDSLite };
})();
