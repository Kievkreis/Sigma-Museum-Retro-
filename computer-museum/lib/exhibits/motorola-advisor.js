// lib/exhibits/motorola-advisor.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'motorola-advisor' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Motorola Advisor pager (1994), matched to docs/exhibits/25-…/photo.webp — the Advisor Linguist variant: a near-black
// body in dark translucent burgundy plastic (the red shows on the edges), a stepped top edge, a wide 4 × 20 character
// LCD in a glossy frame, two pill keys with green and red marks, the arrow cluster (◄ ▲ ▼ ►), the logo plate with the
// batwing, MOTOROLA and ADVISOR LINGUIST on a lower-left lip. Stands on the handheld easel.
// It works: a new page arrives with a beep after power-on; read it, scroll the mailbox, the backlight lights on a key.
const THREE = MUSEUM.mod['three'];
const { plastic, contactShadows, at, merged } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pedestal, easel, slab, keyPad, reflectiveLCD } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];

const S = 4 / 100, m = (mm) => mm * S;              // shown 4× life size
// photo pixels → device-local units: body x 56…503, y 96 (top) … 434 (bottom of the lower-left lip); 72 mm → 0.16 mm/px
const K = 0.16, X = (px) => m((px - 280) * K), Z = (py) => m((py - 434) * K);
const rect = (x0, y0, x1, y1) => ({ w: m((x1 - x0) * K), d: m((y1 - y0) * K), cx: X((x0 + x1) / 2), cz: Z((y0 + y1) / 2) });

/* ---------------- the pager: mailbox of four pages, 4 × 20 characters ---------------- */
const PAGES = [
  ['18:02', 'WELCOME TO THE SIGMA SOFTWARE MUSEUM! ENJOY THE TOUR.'],
  ['17:45', 'MEET AT THE BAR 8PM. FIRST BEER IS ON ME :)'],
  ['12:10', 'CALL OFFICE 555-0199 RE: NEW PAGER CONTRACT'],
  ['09:31', 'DID YOU KNOW? THE FIRST PAGERS WERE INVENTED IN 1949.'],
];
const wrap = (s, n = 20) => { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; };
class Pager {
  constructor() { this.mode = 'off'; }
  power(on) { this.mode = on ? 'boot' : 'off'; this.t = 0; this.sel = 0; this.unread = 1; this.light = 0; this.scroll = 0; this.beeps = 0; }
  key(k) { // true when the screen changed
    this.light = 4;
    const m = this.mode;
    if (m === 'boot' || m === 'off') return false;
    if (m === 'alert') { this.mode = 'read'; this.sel = 0; this.scroll = 0; this.unread = 0; return true; }
    if (m === 'idle') { if (k === 'READ' || k === 'DOWN' || k === 'UP') { this.mode = 'list'; return true; } return true; }
    if (m === 'list') {
      if (k === 'UP' || k === 'LEFT') this.sel = (this.sel + PAGES.length - 1) % PAGES.length;
      else if (k === 'DOWN' || k === 'RIGHT') this.sel = (this.sel + 1) % PAGES.length;
      else if (k === 'READ') { this.mode = 'read'; this.scroll = 0; if (this.sel === 0) this.unread = 0; }
      else if (k === 'MENU') this.mode = 'idle';
      return true;
    }
    if (m === 'read') {
      const n = wrap(PAGES[this.sel][1]).length;
      if (k === 'DOWN') this.scroll = Math.min(Math.max(0, n - 3), this.scroll + 1);
      else if (k === 'UP') this.scroll = Math.max(0, this.scroll - 1);
      else if (k === 'RIGHT') { this.sel = (this.sel + 1) % PAGES.length; this.scroll = 0; }
      else if (k === 'LEFT') { this.sel = (this.sel + PAGES.length - 1) % PAGES.length; this.scroll = 0; }
      else if (k === 'READ' || k === 'MENU') this.mode = k === 'MENU' ? 'idle' : 'list';
      return true;
    }
    return false;
  }
  update(dt) { // true when the screen should be redrawn
    this.t += dt;
    let ch = false;
    if (this.light > 0) { this.light -= dt; if (this.light <= 0) ch = true; }
    if (this.mode === 'boot' && this.t > 1.6) { this.mode = 'idle'; this.t = 0; return true; }
    if (this.mode === 'idle' && this.unread && this.t > 2.5) { this.mode = 'alert'; this.t = 0; this.beeps = 6; return true; }
    if (this.mode === 'alert') { const b = Math.floor(this.t * 3); if (b !== this.blink) { this.blink = b; return true; } }
    if (this.mode === 'idle') { const mm = new Date().getMinutes(); if (mm !== this.min) { this.min = mm; return true; } }
    return ch;
  }
}
// 4 lines × 20 characters of 5 × 7 dots (6 × 9 pitch), drawn 2×: 240 × 72 + margins
function drawLCD(g, w, h, pg) {
  const lit = pg.light > 0;
  g.fillStyle = lit ? '#9fd08a' : '#8e9a72'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(40,52,30,0.07)'; // faint unlit dot grid
  for (let y = 4; y < h - 4; y += 2) for (let x = 4; x < w - 4; x += 2) if ((x + y) % 4 === 0) g.fillRect(x, y, 1, 1);
  const ink = lit ? '#123016' : '#1d2716';
  g.fillStyle = ink; g.font = '700 16px "Courier New", monospace'; g.textBaseline = 'top'; g.textAlign = 'left';
  const line = (i, s, x = 6) => g.fillText(s.slice(0, 20), x, 4 + i * 18);
  const right = (i, s) => { g.textAlign = 'right'; g.fillText(s, w - 6, 4 + i * 18); g.textAlign = 'left'; };
  const d = new Date(), hh = d.getHours(), clock = `${((hh + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')}${hh < 12 ? 'a' : 'p'}`;
  if (pg.mode === 'boot') { line(1, '      MOTOROLA'); line(2, '  ADVISOR LINGUIST'); return; }
  if (pg.mode === 'idle') {
    line(0, `▮▮▮`); right(0, clock);
    line(1, d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase());
    line(3, pg.unread ? '1 NEW   ✉' : `${PAGES.length} PAGES IN MEMORY`);
    return;
  }
  if (pg.mode === 'alert') {
    if (pg.blink % 2 === 0) { g.fillRect(2, 3, w - 4, 18); g.fillStyle = lit ? '#9fd08a' : '#8e9a72'; line(0, '  ** NEW PAGE **'); g.fillStyle = ink; }
    line(2, ' PRESS ANY KEY'); line(3, ` TO READ   ${PAGES[0][0]}`);
    return;
  }
  if (pg.mode === 'list') {
    PAGES.forEach(([t, s], i) => {
      const sel = i === pg.sel, y = 4 + i * 18;
      if (sel) { g.fillRect(2, y - 1, w - 4, 18); g.fillStyle = lit ? '#9fd08a' : '#8e9a72'; }
      line(i, `${i + 1}${i === 0 && pg.unread ? '*' : ' '}${t} ${s}`.slice(0, 20));
      g.fillStyle = ink;
    });
    return;
  }
  if (pg.mode === 'read') {
    const [t, s] = PAGES[pg.sel], L = wrap(s);
    line(0, `${pg.sel + 1}/${PAGES.length}`); right(0, t);
    for (let i = 0; i < 3; i++) if (L[pg.scroll + i]) line(i + 1, L[pg.scroll + i]);
    if (pg.scroll + 3 < L.length) right(3, '▼');
  }
}

// short beeps of a new page (WebAudio; the context is made on the first power-on click)
let audio = null;
function beep(f = 2900, d = 0.09) {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
    o.type = 'square'; o.frequency.value = f; v.gain.setValueAtTime(0.03, t); v.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch { /* no audio: the page still shows */ }
}

function makeMotorolaAdvisor() {
  const root = new THREE.Group();
  // photo (paper background, warm light): body #131c1b … #0e100e, burgundy edges #330d0a … #613d2d, LCD off #334525,
  // keys #1c1d1b, green mark #54884c, khaki-gold print
  const shell = plastic(0x2a0a09, 0.45, { envMapIntensity: 0.14 }), face = plastic(0x0b0c0b, 0.6, { envMapIntensity: 0.12 });
  const gloss = plastic(0x060707, 0.22, { envMapIntensity: 0.25 }), plate = plastic(0x090a09, 0.8, { envMapIntensity: 0.08 });
  const red = plastic(0x5a1612, 0.35, { envMapIntensity: 0.3 });

  const TOPY = pedestal(root, { w: 4.2, d: 3.4 });
  const W = m(447 * K), L = m(338 * K), H = m(17);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 0.95, fz: 0.95 });
  // slabs collected per material and merged at the end: one draw call each
  const parts = new Map(), part = (r, h, rad, mat, y0 = 0, bev = m(1.2)) => {
    if (!parts.has(mat)) parts.set(mat, []);
    parts.get(mat).push(slab(r.w, r.d, h, rad, { bev, y0, cx: r.cx, cz: r.cz }));
  };

  // body: the burgundy shell, the black face plate on it, the stepped top edge, the lower-left lip
  part(rect(56, 112, 505, 420), H, m(4), shell);
  part(rect(52, 97, 292, 140), H + m(1.2), [m(3), m(2), m(1), m(3)], shell);
  part(rect(290, 95, 462, 116), H + m(1.4), [m(1), m(2.5), m(1), m(1)], shell);
  part(rect(290, 110, 505, 140), H + m(1), [m(1), m(3), m(1), m(1)], shell);
  part(rect(55, 330, 292, 434), H + m(0.6), [m(2), m(1), m(3), m(5)], shell);
  part(rect(62, 140, 500, 418), m(0.8), m(2.5), face, H - m(0.4), m(0.3));
  part(rect(56, 334, 290, 430), m(0.8), [m(2), m(1), m(3), m(4.5)], face, H + m(0.2), m(0.3));
  // side keys on the right edge: two burgundy ribs
  for (const [y0, y1] of [[155, 228], [238, 300]]) {
    const r = rect(503, y0, 511, y1); part(r, m(8), m(0.5), red, H / 2 - m(4), m(0.3));
  }
  // display: glossy frame, recessed LCD
  const fy = H + m(0.4);
  part(rect(87, 142, 492, 312), m(0.7), m(2), gloss, fy, m(0.25));
  const lcd = rect(110, 180, 450, 285);
  const pg = new Pager();
  const scr = new Screen(lcd.w, lcd.d, { res: [252, 78], pixel: true, fps: 1, offColor: 0x34452a, draw: (g, w, h) => drawLCD(g, w, h, pg) });
  reflectiveLCD(scr);
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, lcd.cx, fy + m(0.75), lcd.cz, dev);
  // the logo plate (a matte recess) and the dark well around the arrows
  part(rect(92, 350, 282, 406), m(0.3), m(1.5), plate, H + m(0.95), m(0.1));
  part(rect(298, 328, 474, 404), m(0.3), m(6), plate, H + m(0.35), m(0.1));

  // keys: dark rubber caps; the pills carry a coloured mark, the arrows pale triangles
  const KC = '#1b1c1a', pale = '#d9d7bd', keys = [];
  const mark = (col) => (g, w, h) => { g.fillStyle = col; g.beginPath(); g.roundRect(w * 0.32, h * 0.38, w * 0.36, h * 0.24, h * 0.1); g.fill(); };
  const tri = (dir) => (g, w, h) => {
    const s = Math.min(w, h) * 0.2, cx = w / 2, cy = h / 2; g.fillStyle = pale; g.beginPath();
    if (dir === 'U') { g.moveTo(cx, cy - s); g.lineTo(cx + s, cy + s * 0.8); g.lineTo(cx - s, cy + s * 0.8); }
    if (dir === 'D') { g.moveTo(cx, cy + s); g.lineTo(cx + s, cy - s * 0.8); g.lineTo(cx - s, cy - s * 0.8); }
    if (dir === 'L') { g.moveTo(cx - s, cy); g.lineTo(cx + s * 0.8, cy - s); g.lineTo(cx + s * 0.8, cy + s); }
    if (dir === 'R') { g.moveTo(cx + s, cy); g.lineTo(cx - s * 0.8, cy - s); g.lineTo(cx - s * 0.8, cy + s); }
    g.fill();
  };
  const key = (name, x0, y0, x1, y1, r, paint) => { const q = rect(x0, y0, x1, y1); keys.push({ name, x: q.cx, z: q.cz, w: q.w, d: q.d, h: m(2), r, color: KC, paint }); };
  key('READ', 115, 323, 177, 342, m(1.4), mark('#6fb85f'));
  key('MENU', 195, 323, 257, 342, m(1.4), mark('#e0574c'));
  key('LEFT', 298, 336, 341, 396, m(3.3), tri('L'));
  key('RIGHT', 431, 336, 474, 396, m(3.3), tri('R'));
  key('UP', 345, 336, 428, 362, m(1.2), tri('U'));
  key('DOWN', 345, 371, 428, 397, m(1.2), tri('D'));
  const pad = keyPad(keys, { cols: 3, cw: 128, ch: 64, depth: m(0.8), roughness: 0.6, envMapIntensity: 0.15 });
  pad.mesh.position.y = H + m(0.3); dev.add(pad.mesh);
  for (const [mat, geos] of parts) dev.add(merged(geos, mat, mat === shell));

  // print on the logo plate
  const A = decalAtlas(512, 128, (g) => {
    const gold = '#77713f'; g.strokeStyle = gold; g.fillStyle = gold; g.lineWidth = 5;
    g.beginPath(); g.arc(62, 64, 44, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(32, 92); g.lineTo(48, 34); g.lineTo(62, 72); g.lineTo(76, 34); g.lineTo(92, 92); g.lineWidth = 8; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'italic 900 50px "Arial Black", Arial, sans-serif'; g.fillText('MOTOROLA', 310, 40);
    g.font = 'italic 700 34px Arial, sans-serif'; g.fillText('ADVISOR  LINGUIST', 310, 98);
  });
  dev.add(new THREE.Mesh(A.geo([0, 0, 512, 128], m(178 * K), m(46 * K), X(187), H + m(1.3), Z(378), true), A.mat));

  root.add(contactShadows([[0, 0.004, 0.1, 4.7, 3.9], [0, TOPY + 0.003, (0.95 + back.z) / 2, W * 1.1, 0.95 - back.z + 0.4]]));

  // ---- interaction ----
  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(name);
    if (i !== undefined) pad.press(i, down);
    if (down && powered && pg.key(name)) scr.lastDraw = -1;
  };
  const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'READ', Space: 'READ', Backspace: 'MENU' };
  return {
    group: root, screens: [scr],
    view: { y: 1.8, dist: 8 },
    hint: 'click the display to power on · a page arrives · green key reads, arrows scroll, red key goes back',
    keys: [['Enter', 'read (green key)'], ['Backspace', 'back (red key)'], ['↑ ↓', 'scroll'], ['← →', 'previous · next page']],
    onPower(on) { powered = on; pg.power(on); },
    tick(now, dt) {
      if (powered) {
        if (pg.update(dt)) scr.lastDraw = -1;
        if (pg.beeps > 0 && pg.mode === 'alert' && pg.t * 6 > 7 - pg.beeps) { beep(pg.beeps % 2 ? 2900 : 2400); pg.beeps--; }
      }
      return pad.tick(dt);
    },
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit || hit.object !== pad.mesh) return false;
        const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
        if (i < 0) return false;
        gest = keys[i].name; press(gest, true); return true;
      }
      if (type === 'up' && gest) { press(gest, false); gest = null; }
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = KEYMAP[e.code] ?? KEYMAP[e.key];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/motorola-advisor.js'] = { default: makeMotorolaAdvisor };
})();
