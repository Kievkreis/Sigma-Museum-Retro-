// lib/exhibits/tetris-apollo.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'tetris-apollo' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Apollo «100 in 1» brick game (90s), matched to docs/exhibits/19-…/photo.webp: black-teal screen housing with a
// green-to-yellow frame around the LCD, a rounded ridge, the blue-grey button panel with yellow domes (LEFT, RIGHT,
// DOWN, big ROTATE; small ON/OFF, MUTE, START/P, RESET) and the red Apollo script. Stands on the handheld easel.
// It plays: a falling-blocks game on a 10 × 20 brick LCD (click the domes or use the arrow keys).
const THREE = MUSEUM.mod['three'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { plastic, contactShadows, at, shadowed } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pedestal, easel, slab, keyPad, seg7, reflectiveLCD } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const S = 2.9 / 100, m = (mm) => mm * S;            // shown 2.9× life size
// photo pixels → device-local units: body x 372…752, y 88 (top) … 978 (front edge); 65 mm wide → 0.171 mm/px
const K = 0.171, X = (px) => m((px - 562) * K), Z = (py) => m((py - 978) * K);

/* ---------------- the game: 10 × 20 bricks, seven tetrominoes, lines, speed ---------------- */
const SHAPES = [
  [[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]],
];
// the attract screen as on the photo: game letter and number drawn in bricks (4 × 8 font)
const FONT = { G: '11111000100010111001100110011111', 0: '11111001100110011001100110011111', 1: '00100110001000100010001000100111',
  A: '11111001100111111001100110011001', V: '10011001100110011001100101100110' };
class Bricks {
  constructor() { this.hi = 0; this.speed = 0; this.level = 0; this.mode = 'off'; }
  power(on) { this.mode = on ? 'attract' : 'off'; this.t = 0; }
  start() {
    this.grid = Array.from({ length: 20 }, () => new Array(10).fill(0));
    this.score = 0; this.lines = 0; this.mode = 'play'; this.next = this.rand(); this.spawn(); this.fall = 0; this.flash = null;
  }
  rand() { return Math.floor(Math.random() * 7); }
  spawn() {
    this.cur = { s: SHAPES[this.next].map(c => [...c]), x: 3, y: 0, o: this.next === 1 }; this.next = this.rand();
    if (!this.fits(this.cur.s, 3, 0)) { this.mode = 'over'; this.t = 0; this.hi = Math.max(this.hi, this.score); }
  }
  fits(s, x, y) { return s.every(([cx, cy]) => { const gx = x + cx, gy = y + cy; return gx >= 0 && gx < 10 && gy < 20 && (gy < 0 || !this.grid[gy][gx]); }); }
  move(dx) { if (this.fits(this.cur.s, this.cur.x + dx, this.cur.y)) { this.cur.x += dx; return true; } }
  rotate() {
    if (this.cur.o) return;
    const s = this.cur.s.map(([x, y]) => [2 - y, x]);   // around the 3 × 3 box (I: 4 × 4 is close enough)
    for (const k of [0, -1, 1, -2, 2]) if (this.fits(s, this.cur.x + k, this.cur.y)) { this.cur.s = s; this.cur.x += k; return true; }
  }
  drop() {
    if (this.fits(this.cur.s, this.cur.x, this.cur.y + 1)) { this.cur.y++; return; }
    for (const [cx, cy] of this.cur.s) if (this.cur.y + cy >= 0) this.grid[this.cur.y + cy][this.cur.x + cx] = 1;
    const full = this.grid.map((r, i) => (r.every(Boolean) ? i : -1)).filter(i => i >= 0);
    if (full.length) { this.flash = { rows: full, t: 0 }; return; }
    this.spawn();
  }
  button(b) { // true when something changed on the LCD
    if (this.mode === 'attract') { if (b === 'START' || b === 'ROTATE') this.start(); else if (b === 'RIGHT') this.speed = (this.speed + 1) % 10; else if (b === 'LEFT') this.level = (this.level + 1) % 10; return true; }
    if (this.mode === 'over') { if (b === 'START' || b === 'RESET') this.power(true); return true; }
    if (this.mode === 'pause') { if (b === 'START') this.mode = 'play'; return true; }
    if (this.mode !== 'play' || this.flash) return false;
    if (b === 'RESET') { this.power(true); return true; }
    if (b === 'START') { this.mode = 'pause'; return true; }
    if (b === 'LEFT') return !!this.move(-1);
    if (b === 'RIGHT') return !!this.move(1);
    if (b === 'ROTATE') return !!this.rotate();
    if (b === 'DOWN') { this.drop(); this.fall = 0; return true; }
    return false;
  }
  update(dt, held) { // true when the LCD changed
    this.t += dt;
    if (this.mode === 'attract' || this.mode === 'over') { const k = Math.floor(this.t * 2); if (k !== this.blink) { this.blink = k; return true; } return false; }
    if (this.mode !== 'play') return false;
    if (this.flash) {
      this.flash.t += dt;
      if (this.flash.t < 0.45) { const k = Math.floor(this.flash.t * 10); if (k !== this.flash.k) { this.flash.k = k; return true; } return false; }
      const n = this.flash.rows.length;
      this.grid = this.grid.filter((_, i) => !this.flash.rows.includes(i));
      while (this.grid.length < 20) this.grid.unshift(new Array(10).fill(0));
      this.lines += n; this.score = Math.min(999999, this.score + [0, 100, 300, 600, 1000][n] * (this.speed + 1));
      if (this.lines >= (this.speed + 1) * 10 && this.speed < 9) this.speed++;
      this.flash = null; this.spawn(); return true;
    }
    const step = held ? 0.05 : Math.max(0.08, 0.8 - this.speed * 0.08);
    this.fall += dt;
    if (this.fall < step) return false;
    this.fall = 0; this.drop(); return true;
  }
}

// LCD: grey-green, every brick cell faintly visible (unlit segments), score on top, SPEED / LEVEL and the next piece right
function drawLCD(g, w, h, game) {
  g.fillStyle = '#a9b3a6'; g.fillRect(0, 0, w, h);
  const ink = '#1f2620', ghost = 'rgba(31,38,32,0.07)';
  const CW = 10.6, CH = 9.6, gx = 6, gy = 40;
  const brick = (x, y, on, cw = CW, ch = CH) => { // a brick: outline + inner square
    g.fillStyle = on ? ink : ghost;
    g.fillRect(x + 0.6, y + 0.6, cw - 1.2, ch - 1.2);
    g.fillStyle = '#a9b3a6'; g.fillRect(x + 1.8, y + 1.8, cw - 3.6, ch - 3.6);
    g.fillStyle = on ? ink : ghost; g.fillRect(x + 3, y + 3, cw - 6, ch - 6);
  };
  g.strokeStyle = ink; g.lineWidth = 1; g.strokeRect(gx - 2.5, gy - 2.5, CW * 10 + 5, CH * 20 + 5);
  const on = Array.from({ length: 20 }, () => new Array(10).fill(0));
  if (game.mode === 'attract' || game.mode === 'over') { // letter + number in bricks (blinks), like the photo
    const put = (ch, ox, oy) => [...FONT[ch]].forEach((b, i) => { if (b === '1') on[oy + (i >> 2)][ox + (i & 3)] = 1; });
    if (game.mode === 'attract') { put('G', 3, 1); if (game.blink % 2 === 0) { put('0', 0, 11); put('1', 5, 11); } }
    else if (game.blink % 2 === 0) { put('G', 0, 1); put('A', 5, 1); put('0', 0, 11); put('V', 5, 11); }
  } else if (game.grid) {
    game.grid.forEach((r, y) => r.forEach((v, x) => { on[y][x] = v; }));
    if (game.mode === 'play' && !game.flash) for (const [cx, cy] of game.cur.s) if (game.cur.y + cy >= 0) on[game.cur.y + cy][game.cur.x + cx] = 1;
    if (game.flash && game.flash.k % 2) for (const r of game.flash.rows) on[r].fill(0);
  }
  for (let y = 0; y < 20; y++) for (let x = 0; x < 10; x++) brick(gx + x * CW, gy + y * CH, on[y][x]);
  // top: note and the score (six seven-segment digits)
  g.fillStyle = ink; g.font = '700 15px Arial'; g.textBaseline = 'top'; g.fillText('♫', 6, 6);
  const sc = String(game.mode === 'play' || game.mode === 'pause' ? game.score : game.hi).padStart(4, '0').slice(-6);
  [...sc.padStart(6, ' ')].forEach((c, i) => seg7(g, c === ' ' ? ' ' : c, 30 + i * 13, 7, 10, 20, { t: 2.4 }));
  // right: next piece, SPEED, LEVEL, pause
  g.font = '700 9px Arial'; g.textBaseline = 'alphabetic';
  if (game.mode === 'play' || game.mode === 'pause') for (const [cx, cy] of SHAPES[game.next]) brick(126 + cx * 9, 50 + cy * 8.5, 1, 9, 8.5);
  g.fillText('SPEED', 124, 112); seg7(g, String(game.speed), 140, 118, 11, 22, { t: 2.4 });
  seg7(g, String(game.level), 140, 172, 11, 22, { t: 2.4 }); g.fillText('LEVEL', 124, 210);
  if (game.mode === 'pause' && Math.floor(game.t * 2) % 2 === 0) g.fillText('PAUSE', 124, 232);
}

function makeTetrisApollo() {
  const root = new THREE.Group();
  // photo (background #dfe1e4): housing #151e21 (black with a teal cast), ridge #44464c in the light, button panel
  // #43424e … #535362 (blue-grey), frame teal-green #128d60 → yellow-green #92a032, domes #baaa25, logo #8b492d
  const housing = plastic(0x10161a, 0.5, { envMapIntensity: 0.5 }), panelMat = plastic(0x272839, 0.75, { envMapIntensity: 0.4 });
  const bezel = plastic(0x0b0f14, 0.4);

  const TOPY = pedestal(root, { w: 4.2, d: 3.6 });
  const W = m(65), L = m(152);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 0.95, fz: 1.0 });

  // body: thin lower part with the buttons, thick screen housing, a rounded ridge between them
  const zr = Z(482), HL = m(13), HU = m(19);
  const parts = [
    slab(W, Z(978) - zr + m(6), HL, m(6), { bev: m(1.5), cz: (Z(978) + zr) / 2 }),
    slab(W, zr - Z(88) + m(2), HU, m(6), { bev: m(2), cz: (Z(88) + zr) / 2 - m(1) }),
  ];
  const ridge = new THREE.CylinderGeometry(m(9), m(9), W - m(1), seg(28, 12)).rotateZ(Math.PI / 2);
  ridge.translate(0, HL + m(2.5), zr + m(4)); parts.push(ridge.toNonIndexed());
  for (const p of parts) p.deleteAttribute('uv');
  dev.add(shadowed(new THREE.Mesh(mergeGeometries(parts), housing)));
  // the blue-grey panel the buttons sit on
  const pz0 = Z(532), pz1 = Z(965);
  dev.add(shadowed(new THREE.Mesh(slab(m(60), pz1 - pz0, m(0.8), m(4), { bev: m(0.4), y0: HL - m(0.3), cz: (pz0 + pz1) / 2 }), panelMat)));
  const ptop = HL + m(0.5);

  // screen: green → yellow frame (gradient texture), black chamfered bezel, LCD
  const frameTex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#08603f'); gr.addColorStop(0.55, '#2a6e2c'); gr.addColorStop(1, '#868e1e'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); return c; })());
  frameTex.colorSpace = THREE.SRGBColorSpace;
  const frameMat = new THREE.MeshStandardMaterial({ map: frameTex, roughness: 0.4 });
  const fz0 = Z(104), fz1 = Z(388), fx0 = X(437), fx1 = X(686);
  const frame = slab(fx1 - fx0, fz1 - fz0, m(1), m(1), { bev: m(0.3), y0: HU - m(0.5), cx: (fx0 + fx1) / 2, cz: (fz0 + fz1) / 2 });
  { const p = frame.attributes.position, uv = frame.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5, (p.getZ(i) - fz1) / (fz0 - fz1)); }
  dev.add(new THREE.Mesh(frame, frameMat));
  const bz0 = Z(117), bz1 = Z(377), bx0 = X(452), bx1 = X(671);
  dev.add(shadowed(new THREE.Mesh(slab(bx1 - bx0, bz1 - bz0, m(1.6), m(0.6), { bev: m(0.9), y0: HU, cx: (bx0 + bx1) / 2, cz: (bz0 + bz1) / 2 }), bezel)));
  const game = new Bricks();
  const lw = m((646 - 475) * K), lh = m((366 - 132) * K);
  const scr = new Screen(lw, lh, { res: [180, 246], pixel: true, fps: 1, offColor: 0x5d6862, draw: (g, w, h) => drawLCD(g, w, h, game) });
  reflectiveLCD(scr);
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, X(560.5), HU + m(1.65), Z(249), dev);

  // buttons: yellow domes, one mesh (keyPad) — [name, x, y, radius px]
  const BTN = [['LEFT', 440, 619, 21], ['RIGHT', 530, 619, 21], ['DOWN', 485, 662, 21], ['ROTATE', 692, 618, 31],
    ['POWER', 605, 620, 10], ['MUTE', 605, 678, 10], ['START', 555, 702, 10], ['RESET', 655, 702, 10]];
  const keys = BTN.map(([name, x, y, r]) => {
    const R = m(r * K), dome = new THREE.SphereGeometry(R, seg(20, 10), seg(8, 4), 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(X(x), 0, Z(y));
    return { name, x: X(x), z: Z(y), w: 2 * R, d: 2 * R, color: '#cdbb24', geo: dome.toNonIndexed(), paint: (g, w, h) => {
      const gr = g.createRadialGradient(w * 0.4, h * 0.35, 0, w / 2, h / 2, w * 0.55); gr.addColorStop(0, 'rgba(255,255,220,0.35)'); gr.addColorStop(1, 'rgba(90,70,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } };
  });
  for (const k of keys) k.geo.attributes.uv ||= new THREE.BufferAttribute(new Float32Array(k.geo.attributes.position.count * 2), 2);
  const pad = keyPad(keys, { cols: 4, cw: 64, ch: 64, depth: m(1.4), roughness: 0.35 });
  pad.mesh.position.y = ptop; dev.add(pad.mesh);

  // print on the panel: labels, the Apollo script, the bottom line (atlas in photo pixels ×1.6)
  const PX = 1.6, ax = 380, ay = 530, aw = 365, ah = 440;
  const A = decalAtlas(Math.round(aw * PX), Math.round(ah * PX), (g) => {
    g.scale(PX, PX); g.translate(-ax, -ay);
    g.fillStyle = '#e4e4ea'; g.strokeStyle = '#e4e4ea'; g.lineWidth = 1.1; g.textAlign = 'center'; g.font = '600 10px Arial, sans-serif'; g.textBaseline = 'middle';
    const two = (x, y, a, b, wid) => { g.fillText(a, x, y); g.fillText(b, x, y + 15); g.beginPath(); g.moveTo(x - wid / 2, y + 7.5); g.lineTo(x + wid / 2, y + 7.5); g.stroke(); };
    two(437, 661, 'LEFT', 'HEIGHT', 42); two(531, 661, 'RIGHT', 'SPEED', 36); two(485, 705, 'DOWN', 'MODE', 34); two(692, 676, 'ROTATE', 'DIRECTION', 58);
    g.fillText('ON/OFF', 605, 653); g.fillText('MUTE', 605, 713); g.fillText('START/P', 555, 737); g.fillText('RESET', 656, 737);
    g.fillRect(398, 941, 210, 1.6); g.fillRect(676, 941, 58, 1.6);
    g.font = 'italic 700 13px "Brush Script MT", "Segoe Script", cursive'; g.fillText('Apollo', 642, 942);
    g.save(); g.translate(562, 845); g.rotate(-0.28); g.fillStyle = '#a3361c'; g.font = 'italic 700 58px "Brush Script MT", "Segoe Script", "Snell Roundhand", cursive';
    g.fillText('Apollo', 0, 0); g.restore();
  });
  dev.add(new THREE.Mesh(A.geo([0, 0, aw * PX, ah * PX], m(aw * K), m(ah * K), X(ax + aw / 2), ptop + m(0.03), Z(ay + ah / 2), true), A.mat));

  root.add(contactShadows([[0, 0.004, 0.1, 4.7, 4.1], [0, TOPY + 0.003, (1.0 + back.z) / 2, W * 1.1, 1.0 - back.z + 0.4]]));

  // ---- interaction ----
  let powered = false, gest = null, muted = false;
  const held = {};
  const beep = (f) => { if (muted) return; try { const ac = beep.ac ||= new AudioContext(), o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime;
    o.type = 'square'; o.frequency.value = f; gn.gain.setValueAtTime(0.03, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + 0.06); } catch { /* no audio */ } };
  const press = (name, down) => {
    const i = pad.byName.get(name); if (i === undefined) return;
    pad.press(i, down); held[name] = down;
    if (!down || !powered) return;
    if (name === 'MUTE') { muted = !muted; return; }
    if (game.button(name)) { scr.lastDraw = -1; beep(name === 'ROTATE' ? 880 : 660); }
  };
  const KEYMAP = { ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowDown: 'DOWN', ArrowUp: 'ROTATE', Space: 'ROTATE', Enter: 'START', KeyP: 'START', KeyR: 'RESET', KeyM: 'MUTE' };
  return {
    group: root, screens: [scr],
    view: { y: 2.4, dist: 10.2 },
    hint: 'ON/OFF or a click on the LCD powers it on · START or ROTATE starts a game',
    keys: [['← →', 'move'], ['↑ · Space', 'rotate'], ['↓', 'drop faster'], ['Enter · P', 'start / pause'], ['R', 'reset'], ['M', 'mute']],
    onPower(on) { powered = on; game.power(on); for (const k in held) held[k] = false; },
    tick(now, dt) {
      if (powered && game.update(dt, held.DOWN)) scr.lastDraw = -1;
      return pad.tick(dt);
    },
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit || hit.object !== pad.mesh) return false;
        const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
        if (i < 0) return false;
        gest = keys[i].name;
        if (gest === 'POWER') { pad.press(i, true); return 'power'; }
        press(gest, true); return true;
      }
      if (type === 'up' && gest) { press(gest, false); gest = null; }
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = KEYMAP[e.code];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/tetris-apollo.js'] = { default: makeTetrisApollo };
})();
