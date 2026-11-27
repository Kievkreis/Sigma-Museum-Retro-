// lib/phones/htc-desire.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// HTC Desire, as in the museum photo (exhibit 26 "Mobile phones", bottom row #1): silver bezel, black chin.
// Lite spec: device-specs/htc-desire/spec.md — plan and colours from the museum photo + the reference set
// (front, back, side views of the same model). Real size 119 × 60 × 11.9 mm [S].
// Built in millimetres inside a group scaled by S: origin = middle of the bottom edge, face up (+y), top toward −z,
// so a point t mm down from the top edge is at z = t − 119.
// Body: a silver front frame (t 0 … 101.2) and a dark chin (101.2 … 119) with a seam between them, both extruded from
// the plan outline with a 1 mm edge round, on a dark matte back shell. Black glass with the 480 × 800 screen, three
// pill buttons + optical trackball on the chin. The screen is a touch "Sense" home: tap the dock, the app drawer,
// the dial pad; HOME / MENU / BACK / SEARCH and the trackball work too.
const THREE = MUSEUM.mod['three'];
const { plastic, GROOVE, shadowed, roundRect, merged } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { keyPad } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { clock, date, pad2 } = MUSEUM.mod['lib/kit/phone.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const W = 60, L = 119, H = 11.9;
const T = (t) => t - L;                       // mm down from the top edge → z
const CUT = L - 101.2;                        // shape y of the bezel / chin seam
const RT = 8, RB = 9;                         // plan corner radii: top / bottom

// rounded rectangle in the plan (shape y = −z, up = toward the earpiece); r = [tl, tr, br, bl]
function rr(x0, y0, x1, y1, [tl, tr, br, bl]) {
  const s = new THREE.Shape(), P = Math.PI, f = (r) => Math.max(r, 0.01);
  [tl, tr, br, bl] = [f(tl), f(tr), f(br), f(bl)];
  s.moveTo(x0 + bl, y0); s.lineTo(x1 - br, y0); s.absarc(x1 - br, y0 + br, br, -P / 2, 0);
  s.lineTo(x1, y1 - tr); s.absarc(x1 - tr, y1 - tr, tr, 0, P / 2);
  s.lineTo(x0 + tl, y1); s.absarc(x0 + tl, y1 - tl, tl, P / 2, P);
  s.lineTo(x0, y0 + bl); s.absarc(x0 + bl, y0 + bl, bl, P, P * 1.5);
  return s;
}
// extruded piece y = y0 … y1, edge round b all round; plan(b) is the outline inset by b
function piece(plan, y0, y1, b) {
  return new THREE.ExtrudeGeometry(plan(b), { depth: y1 - y0 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b,
    bevelSegments: seg(4, 2), curveSegments: seg(10, 4) }).translate(0, 0, y0 + b).rotateX(-Math.PI / 2);
}

/* ---- the screen: 480 × 800 AMOLED, drawn 240 × 390 ---- */
const APPS = [['Messages', '#f0a020'], ['Gallery', '#9b59b6'], ['Camera', '#34495e'], ['Music', '#e84a6f'],
  ['Maps', '#3bb273'], ['Browser', '#2e86ab'], ['Calendar', '#e8743b'], ['Clock', '#5d6d7e'],
  ['Weather', '#4a90d9'], ['Contacts', '#3a7bd5'], ['Phone', '#2fae5c'], ['Settings', '#7f8c8d'],
  ['Notes', '#d9c441'], ['Mail', '#c0392b'], ['Market', '#16a085'], ['Calc', '#8e44ad']];
const DOCK = [['Phone', '#2fae5c', 'phone'], ['Contacts', '#3a7bd5', 'people'], ['Messages', '#f0a020', 'msg'], ['Apps', '#2b3340', 'apps']];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
const DIAL = { x0: 12, y0: 92, w: 72, h: 46 };           // dial pad grid: 3 × 4 cells

function glyph(g, kind, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = s * 0.07;
  if (kind === 'phone') { // a handset: a thick arc with a blob at each end, turned 45°
    g.rotate(Math.PI / 4); g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.arc(0, -s * 0.06, s * 0.27, Math.PI * 0.14, Math.PI * 0.86); g.stroke();
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * s * 0.25, s * 0.1, s * 0.1, 0, Math.PI * 2); g.fill(); } }
  else if (kind === 'people') { g.beginPath(); g.arc(0, -s * 0.12, s * 0.12, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(0, s * 0.2, s * 0.22, s * 0.16, 0, Math.PI, 0); g.fill(); }
  else if (kind === 'msg') { g.beginPath(); g.roundRect(-s * 0.26, -s * 0.18, s * 0.52, s * 0.3, s * 0.06); g.fill();
    g.beginPath(); g.moveTo(-s * 0.1, s * 0.1); g.lineTo(-s * 0.16, s * 0.24); g.lineTo(s * 0.04, s * 0.1); g.fill(); }
  else if (kind === 'apps') { for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(((i % 3) - 1) * s * 0.17, (Math.floor(i / 3) - 1) * s * 0.17, s * 0.055, 0, Math.PI * 2); g.fill(); } }
  g.restore();
}
function tile(g, cx, cy, s, color, kind, label, hot = false) {
  if (hot) { g.fillStyle = '#f0a020'; g.beginPath(); g.roundRect(cx - s * 0.62, cy - s * 0.62, s * 1.24, s * 1.24, s * 0.22); g.fill(); }
  g.fillStyle = color; g.beginPath(); g.roundRect(cx - s / 2, cy - s / 2, s, s, s * 0.2); g.fill();
  const gr = g.createLinearGradient(0, cy - s / 2, 0, cy + s / 2); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.roundRect(cx - s / 2, cy - s / 2, s, s, s * 0.2); g.fill();
  if (kind) glyph(g, kind, cx, cy, s);
  else { g.fillStyle = '#fff'; g.font = `800 ${s * 0.5}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label[0], cx, cy + 1); }
}
function drawScreen(g, w, h, os) {
  const text = (t, x, y, s, al = 'center', col = '#fff', wt = 600) => { g.font = `${wt} ${s}px Arial, sans-serif`; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const bar = () => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, 16);
    text(clock(), w - 4, 8.5, 10, 'right', '#fff', 700);
    g.fillStyle = '#fff'; g.fillRect(w - 38, 5, 14, 7); g.fillRect(w - 24, 7, 2, 3); g.fillStyle = '#3bb273'; g.fillRect(w - 37, 6, 10, 5);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#fff'; g.fillRect(w - 62 + i * 4, 12 - (i + 1) * 2, 2.4, (i + 1) * 2); }
    text('3G', w - 70, 8.5, 8, 'right', '#9fd0ff', 700);
  };
  const wall = () => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1c3a'); gr.addColorStop(0.55, '#143a63'); gr.addColorStop(1, '#08111f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (const [a, c] of [[0.1, 0], [0.07, 40]]) { g.fillStyle = `rgba(110,190,255,${a})`; g.beginPath(); g.moveTo(0, 230 + c); g.bezierCurveTo(70, 170 + c, 150, 300 + c, w, 210 + c); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }
  };
  if (os.mode === 'boot') {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    text('htc', w / 2, h / 2 - 8, 64, 'center', '#4ba319', 800); text('quietly brilliant', w / 2, h / 2 + 34, 12, 'center', '#6a6a6a', 500); return;
  }
  if (os.mode === 'home') {
    wall(); bar();
    text(clock(), w / 2, 76, 62, 'center', '#fff', 300); text(date(), w / 2, 118, 13, 'center', '#cfe6ff', 500);
    text('MUSEUM', w / 2, 138, 11, 'center', '#9fd0ff', 700);
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, h - 68, w, 68);
    DOCK.forEach(([n, c, k], i) => { tile(g, 30 + i * 60, h - 40, 38, c, k, n, os.sel === i); text(n, 30 + i * 60, h - 12, 9, 'center', '#e8eef5', 500); });
    for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? '#fff' : 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(w / 2 - 8 + i * 8, h - 76, 2, 0, Math.PI * 2); g.fill(); }
    if (os.menuOpen) { // MENU: the bottom bar of the Sense home
      g.fillStyle = '#1b1f25'; g.fillRect(0, h - 134, w, 66);
      ['Add', 'Wallpaper', 'Edit', 'Settings'].forEach((n, i) => { g.fillStyle = '#3a414b'; g.beginPath(); g.arc(30 + i * 60, h - 112, 12, 0, Math.PI * 2); g.fill(); text(n, 30 + i * 60, h - 86, 9, 'center', '#e8eef5', 500); });
    }
    return;
  }
  if (os.mode === 'drawer') {
    g.fillStyle = '#10161f'; g.fillRect(0, 0, w, h); bar();
    g.fillStyle = '#1e2733'; g.fillRect(0, 16, w, 22); text('All apps', 8, 27, 11, 'left', '#fff', 700);
    APPS.forEach(([n, c], i) => { const cx = 30 + (i % 4) * 60, cy = 68 + Math.floor(i / 4) * 78; tile(g, cx, cy, 38, c, null, n, os.sel === i); text(n, cx, cy + 30, 9, 'center', '#e8eef5', 500); });
    return;
  }
  if (os.mode === 'dial') {
    g.fillStyle = '#0f1318'; g.fillRect(0, 0, w, h); bar();
    const n = os.num, s = n.length > 11 ? 20 : 30;
    g.fillStyle = '#1b2129'; g.fillRect(0, 20, w, 56);
    text(n.length > 14 ? '…' + n.slice(-13) : n || 'Dial a number', 10, 48, n ? s : 15, 'left', n ? '#fff' : '#6c7683', 400);
    if (n) { g.strokeStyle = '#9aa5b1'; g.lineWidth = 2; g.beginPath(); g.moveTo(w - 36, 48); g.lineTo(w - 22, 40); g.lineTo(w - 12, 40); g.lineTo(w - 12, 56); g.lineTo(w - 22, 56); g.closePath(); g.stroke(); }
    KEYS.forEach((k, i) => {
      const x = DIAL.x0 + (i % 3) * DIAL.w + 2, y = DIAL.y0 + Math.floor(i / 3) * DIAL.h + 2;
      g.fillStyle = '#242c36'; g.beginPath(); g.roundRect(x, y, DIAL.w - 4, DIAL.h - 4, 5); g.fill(); text(k, x + (DIAL.w - 4) / 2, y + (DIAL.h - 4) / 2, 22, 'center', '#fff', 500);
    });
    g.fillStyle = '#2fae5c'; g.beginPath(); g.roundRect(12, h - 72, w - 24, 46, 6); g.fill(); glyph(g, 'phone', w / 2, h - 49, 44); return;
  }
  if (os.mode === 'call') {
    wall(); bar(); text('Calling…', w / 2, 70, 14, 'center', '#cfe6ff', 500); text(os.num, w / 2, 106, 24, 'center', '#fff', 500);
    const s = Math.max(0, os.sec); text(`${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`, w / 2, 140, 15, 'center', '#9fd0ff', 500);
    g.fillStyle = '#d6342a'; g.beginPath(); g.roundRect(24, h - 72, w - 48, 46, 6); g.fill(); text('End call', w / 2, h - 49, 15, 'center', '#fff', 700); return;
  }
  // app: a placeholder page
  g.fillStyle = '#f3f4f6'; g.fillRect(0, 0, w, h); bar();
  g.fillStyle = '#4ba319'; g.fillRect(0, 16, w, 26); text(os.app, 10, 29, 13, 'left', '#fff', 700);
  text('A museum piece:', w / 2, 150, 13, 'center', '#333', 500); text('look, don’t touch :)', w / 2, 172, 13, 'center', '#333', 500);
  text('BACK returns', w / 2, h - 30, 10, 'center', '#888', 500);
}

// the phone "OS": touch targets mirror drawScreen's layout (pixels of the 240 × 390 canvas)
class Droid {
  constructor() { Object.assign(this, { mode: 'off', t: 0, num: '', sel: -1, app: '', from: 'home', menuOpen: false, sec: -1 }); }
  power(on) { this.mode = on ? 'boot' : 'off'; this.t = 0; this.num = ''; this.sel = -1; this.menuOpen = false; }
  go(mode, app = '') { if (mode === 'app') this.from = this.mode === 'drawer' ? 'drawer' : 'home'; Object.assign(this, { mode, app, sel: -1, menuOpen: false }); if (mode === 'call') { this.t = 0; this.sec = -1; } return true; }
  open(name) { return name === 'Phone' ? this.go('dial') : name === 'Apps' ? this.go('drawer') : this.go('app', name); }
  tap(x, y) { // true → redraw
    const m = this.mode, h = 390;
    if (m === 'home') {
      if (y > h - 68) { const i = Math.floor(x / 60); return i < 4 && this.open(DOCK[i][0]); }
      if (this.menuOpen) { this.menuOpen = false; return true; }
    } else if (m === 'drawer') {
      const c = Math.floor(x / 60), r = Math.floor((y - 38) / 78), i = r * 4 + c;
      return y > 38 && i >= 0 && i < APPS.length && this.open(APPS[i][0]);
    } else if (m === 'dial') {
      if (y > h - 72) return this.num ? this.go('call') : false;
      if (y < 76 && x > 190) return this.digit(null);
      const c = Math.floor((x - DIAL.x0) / DIAL.w), r = Math.floor((y - DIAL.y0) / DIAL.h);
      return c >= 0 && c < 3 && r >= 0 && r < 4 && y < h - 72 && this.digit(KEYS[r * 3 + c]);
    } else if (m === 'call') return y > h - 72 && this.go('dial');
    return false;
  }
  digit(k) { this.num = k === null ? this.num.slice(0, -1) : (this.num + k).slice(-15); return true; }
  key(k) {
    const m = this.mode;
    if (m === 'off' || m === 'boot') return false;
    if (k === 'HOME') return m === 'home' && !this.menuOpen && this.sel < 0 ? false : this.go('home');
    if (k === 'MENU') { if (m !== 'home') return false; this.menuOpen = !this.menuOpen; return true; }
    if (k === 'SEARCH') return this.go('app', 'Search');
    if (k === 'BACK') {
      if (m === 'home') { if (!this.menuOpen) return false; this.menuOpen = false; return true; }
      return this.go(m === 'app' ? this.from : m === 'call' ? 'dial' : 'home');
    }
    if (m === 'dial') {
      if (/^[0-9*#]$/.test(k)) return this.digit(k);
      if (k === 'DEL') return this.digit(null);
      if (k === 'OK' || k === 'CALL') return this.num ? this.go('call') : false;
      return false;
    }
    if (m === 'call') return k === 'END' ? this.go('dial') : false;
    const list = m === 'home' ? DOCK : m === 'drawer' ? APPS : null, cols = m === 'home' ? 4 : 4;
    if (!list) return false;
    if (k === 'OK') return this.sel < 0 ? (m === 'home' ? this.go('drawer') : false) : this.open(list[this.sel][0]);
    const n = list.length, s = this.sel < 0 ? 0 : this.sel;
    if (k === 'LEFT') this.sel = this.sel < 0 ? 0 : (s + n - 1) % n;
    else if (k === 'RIGHT') this.sel = this.sel < 0 ? 0 : (s + 1) % n;
    else if (k === 'UP' && m === 'drawer') this.sel = this.sel < 0 ? 0 : (s - cols + n) % n;
    else if (k === 'DOWN' && m === 'drawer') this.sel = this.sel < 0 ? 0 : (s + cols) % n;
    else return false;
    return true;
  }
  update(dt) { // true → redraw
    this.t += dt;
    if (this.mode === 'boot') { if (this.t > 2.4) { this.mode = 'home'; return true; } return false; }
    if (this.mode === 'call') { const s = Math.floor(this.t); if (s !== this.sec) { this.sec = s; return true; } return false; }
    if (this.mode === 'home') { const mm = new Date().getMinutes(); if (mm !== this.min) { this.min = mm; return true; } }
    return false;
  }
}
const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'OK', NumpadEnter: 'OK', Space: 'OK',
  Backspace: 'DEL', Escape: 'BACK', KeyB: 'BACK', KeyH: 'HOME', KeyM: 'MENU', KeyS: 'SEARCH', KeyE: 'END' };

/* ---- the phone ---- */
// dev: the easel frame (origin = the bottom edge, face up); S: mm → scene units; root: pick target
function buildDesire(dev, S, root) {
  const ph = new THREE.Group(); ph.scale.setScalar(S); dev.add(ph);
  // photo medians → albedo, kept low (the hall's bright environment greys dark dielectrics); all plastic() → no new programs
  const silver = plastic(0x5f6a72, 0.4, { metalness: 0.6, envMapIntensity: 0.5 });
  const chinM = plastic(0x070b0c, 0.45, { envMapIntensity: 0.18 });
  const backM = plastic(0x1e1d1c, 0.62, { envMapIntensity: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x040506, roughness: 0.06 }); // GROOVE's kind

  // plan outlines, inset by b
  const full = (b) => rr(-W / 2 + b, b, W / 2 - b, L - b, [RT - b, RT - b, RB - b, RB - b]);
  const top = (b) => rr(-W / 2 + b, CUT + 0.15 + b, W / 2 - b, L - b, [RT - b, RT - b, 0, 0]);
  const chin = (b) => rr(-W / 2 + b, b, W / 2 - b, CUT - 0.15 - b, [0, 0, RB - b, RB - b]);
  ph.add(shadowed(new THREE.Mesh(piece(full, 0, 9, 3), backM)));
  ph.add(shadowed(new THREE.Mesh(piece(top, 4.5, H, 1), silver)));
  ph.add(new THREE.Mesh(piece(chin, 4.5, H, 1), chinM));

  const darks = [];
  // earpiece: two slots in the silver above the glass; 3.5 mm jack and the power button on the top edge
  for (const sx of [-2.6, 2.4]) darks.push(new THREE.BoxGeometry(4.6, 0.1, 0.9).translate(sx, H + 0.01, T(3.4)));
  darks.push(new THREE.BoxGeometry(9, 1.6, 0.5).translate(-13, 8.4, T(0.1)));     // power button (top edge, left)
  darks.push(new THREE.BoxGeometry(2.4, 1.4, 0.4).translate(14.5, 8.4, T(0.1)));  // headphone jack
  darks.push(new THREE.BoxGeometry(0.45, 2.6, 17).translate(-W / 2, 8.4, T(48))); // volume rocker (left side)
  darks.push(new THREE.BoxGeometry(14, 0.5, 3.2).translate(0, 1.2, T(117.4)));    // micro-USB tab on the back chin

  // black glass panel (55.8 × 91.9, r 5) and the LCD under it
  const gy = L - 51.85;
  const glassG = [new THREE.ExtrudeGeometry(roundRect(55.8, 91.9, 5, 0, gy), { depth: 0.14, bevelEnabled: false, curveSegments: seg(8, 3) })
    .rotateX(-Math.PI / 2).translate(0, H - 0.04, 0)];   // + the camera lens below: one mesh, one material
  const os = new Droid();
  const scr = new Screen(50, 81.1, { res: [240, 390], pixel: true, fps: 1, offColor: 0x050607, draw: (g, w, h) => drawScreen(g, w, h, os) });
  scr.mesh.rotation.x = -Math.PI / 2; scr.mesh.position.set(0, H + 0.12, T(52.95)); ph.add(scr.mesh);

  // chin: HOME, MENU, optical trackball, BACK / SEARCH (one pill): one keyPad. Spec x −20.7, −11.3, 0, +17.7 at t 107.2
  const PC = '#7e8c93', INK = '#2a3338', Y = H - 0.25;
  const stroke = (fn) => (g, w, h) => { g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = h * 0.085; g.lineCap = g.lineJoin = 'round'; fn(g, w, h); };
  const keys = [
    { name: 'HOME', x: -20.7, z: T(107.2), y: Y, w: 7, d: 4.4, h: 0.85, r: 2.2, color: PC, paint: stroke((g, w, h) => {
      g.beginPath(); g.moveTo(w * 0.28, h * 0.52); g.lineTo(w * 0.5, h * 0.28); g.lineTo(w * 0.72, h * 0.52); g.moveTo(w * 0.34, h * 0.48); g.lineTo(w * 0.34, h * 0.76); g.lineTo(w * 0.66, h * 0.76); g.lineTo(w * 0.66, h * 0.48); g.stroke(); }) },
    { name: 'MENU', x: -11.3, z: T(107.2), y: Y, w: 7, d: 4.4, h: 0.85, r: 2.2, color: PC, paint: (g, w, h) => {
      g.fillStyle = INK; g.font = `800 ${h * 0.4}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('menu', w / 2, h * 0.54); } },
    { name: 'OK', x: 0.3, z: T(107.2), y: Y - 0.1, w: 6.4, d: 6.4, h: 0.95, r: 3.2, color: '#8e9ba1', paint: (g, w, h) => {
      g.fillStyle = '#12191b'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.2, h * 0.2, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c9d2d6'; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.28, h * 0.28, 0, 0, Math.PI * 2); g.stroke(); } },
    { name: 'BS', x: 17.7, z: T(107.2), y: Y, w: 14.6, d: 4.4, h: 0.85, r: 2.2, color: PC, paint: stroke((g, w, h) => {
      g.save(); g.translate(w * 0.5, h * 0.5); g.scale(0.5, 1);
      g.beginPath(); g.moveTo(-w * 0.34, h * 0.0); g.lineTo(-w * 0.16, -h * 0.22); g.moveTo(-w * 0.34, 0); g.lineTo(-w * 0.16, h * 0.22); g.moveTo(-w * 0.34, 0); g.quadraticCurveTo(-w * 0.12, 0, -w * 0.1, h * 0.2); g.stroke();
      g.beginPath(); g.arc(w * 0.2, -h * 0.05, h * 0.2, 0, Math.PI * 2); g.moveTo(w * 0.2 + h * 0.15, h * 0.1); g.lineTo(w * 0.2 + h * 0.3, h * 0.25); g.stroke();
      g.fillStyle = 'rgba(30,38,42,0.5)'; g.fillRect(-1.5, -h * 0.34, 3, h * 0.68); g.restore(); }) },
  ];
  const pad = keyPad(keys, { cols: 4, cw: 128, ch: 76, bev: 0.2, depth: 0.35, roughness: 0.34, envMapIntensity: 0.45, shade: 0.14 });
  ph.add(pad.mesh);

  // print: htc on the glass, the embossed htc, WITH HTC SENSE, the speaker grille on the back; camera ring and flash
  const A = decalAtlas(512, 256, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#c4c8cc'; g.font = '700 80px "Trebuchet MS", Arial, sans-serif'; g.fillText('htc', 128, 48);
    g.fillStyle = '#8c8d8c'; g.strokeStyle = '#141414'; g.lineWidth = 3; g.font = '700 80px "Trebuchet MS", Arial, sans-serif'; g.strokeText('htc', 128, 148); g.fillText('htc', 128, 148);
    g.fillStyle = '#8a8680'; g.font = '600 24px Arial, sans-serif'; g.fillText('WITH HTC SENSE', 384, 16);
    g.fillStyle = '#0a0a0a'; for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc(280 + c * 14 + (r % 2) * 7, 60 + r * 14, 3.4, 0, Math.PI * 2); g.fill(); }
  }, { opacity: 0.95 });
  const back = (rect, w, h, x, t) => A.geo(rect, w, h, 0, 0, 0, true).rotateZ(Math.PI).translate(x, -0.02, T(t)); // seen from behind: x mirrored
  ph.add(merged([A.geo([0, 0, 256, 96], 8.4, 3.15, 0, H + 0.2, T(9), true), back([0, 100, 256, 96], 17.6, 6.6, 0, 36.2),
    back([256, 0, 256, 32], 19, 2.4, 0, 97), back([270, 50, 120, 50], 12, 5, -18.4, 10.7)], A.mat));
  // camera: a satin-silver oval ring round the black lens, the flash LED
  const ringM = plastic(0x8b9399, 0.3, { metalness: 0.8, envMapIntensity: 0.7 });
  const ringG = new THREE.CylinderGeometry(1, 1, 0.3, seg(24, 10)); ringG.scale(6.4, 1, 8.4);
  const cam = new THREE.Mesh(ringG, ringM); cam.position.set(3.3, -0.05, T(12.4)); ph.add(cam);
  glassG.push(new THREE.CylinderGeometry(4.4, 4.4, 0.2, seg(20, 8)).translate(3.3, -0.17, T(11.6)));
  ph.add(merged(glassG, glass));
  const led = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.2, 12), new THREE.MeshStandardMaterial({ color: 0xc9c27a, roughness: 0.3 })); led.position.set(-7, -0.1, T(10.4)); ph.add(led);
  ph.add(merged(darks, GROOVE));

  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(name === 'BACK' || name === 'SEARCH' ? 'BS' : name);
    if (i !== undefined) pad.press(i, down);
    if (down && powered && os.key(name)) scr.lastDraw = -1;
  };
  const uvPx = (uv) => [uv.x * 240, (1 - uv.y) * 390];
  return {
    screens: [scr], touchMesh: scr.mesh, W: W * S, L: L * S,
    onPower(on) { powered = on; os.power(on); scr.lastDraw = -1; },
    tick(dt) { if (powered && os.update(dt)) scr.lastDraw = -1; return pad.tick(dt); },
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit) return false;
        if (hit.object === pad.mesh) {
          const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
          if (i < 0) return false;
          let name = pad.keys[i].name;
          if (name === 'BS') name = p.x < 17.7 ? 'BACK' : 'SEARCH';
          gest = name; press(name, true); return true;
        }
        if (hit.object === scr.mesh && powered) { gest = 'touch'; if (os.tap(...uvPx(hit.uv))) scr.lastDraw = -1; return true; }
        return false;
      }
      if (type === 'up' && gest) { if (gest !== 'touch') press(gest, false); gest = null; }
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = /^[0-9*#]$/.test(e.key) ? e.key : KEYMAP[e.code];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/phones/htc-desire.js'] = { buildDesire };
})();
