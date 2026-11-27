// lib/exhibits/razr-v3.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'razr-v3' (catalog id = file name): export default builder → { group, screens, lid, view, onPower, … }.
// Motorola RAZR V3 (2004), matched to docs/exhibits/24-…/photo.webp (the site's own image is broken; the photo is the
// WP media original): a black clamshell 53 mm wide, open. Lid: an arched top, a round silver earpiece, a champagne
// bezel with MOTOROLA around the colour display; the outside carries the small external display and the camera.
// Base: the flat etched nickel keypad (soft keys, the menu key, the round navigation ring, call / end, 12 dial keys
// with amber legends) and the raised chin with the microphone slots. The lid opens when the room is entered (ex.lid).
// It works: a 176 × 220 colour screen with the idle screen, a 3 × 3 icon menu, dialling and a call timer.
const THREE = MUSEUM.mod['three'];
const { plastic, contactShadows, at, shadowed, merged, bgeo, place } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pedestal, easel, slab, keyPad } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const S = 3 / 100, m = (mm) => mm * S;              // shown 3× life size
// photo pixels → device-local units (0.37 mm/px): base front edge at py 492, hinge axis at py 232
const K = 0.37, X = (px) => m((px - 278) * K), Z = (py) => m((py - 492) * K);
const PIV = 232, LZ = (py) => -m((PIV - py) * K);   // along the opened lid, from the hinge axis

/* ---------------- the phone: idle, icon menu, dialling ---------------- */
const MENU = [['Messages', '#3a7bd5'], ['Contacts', '#e0a030'], ['Recent calls', '#4caf50'], ['Web', '#2bb3c0'], ['Games', '#c0392b'],
  ['Multimedia', '#8e44ad'], ['Settings', '#7f8c8d'], ['Tools', '#d35400'], ['Camera', '#34495e']];
class Phone {
  constructor() { this.mode = 'off'; }
  power(on) { this.mode = on ? 'boot' : 'off'; this.t = 0; this.num = ''; this.sel = 4; }
  key(k) { // true when the screen changed
    const d = /^[0-9*#]$/.test(k), m = this.mode;
    if (m === 'boot' || m === 'off') return false;
    if (m === 'idle') {
      if (d) { this.mode = 'dial'; this.num = k; return true; }
      if (k === 'MENU' || k === 'OK') { this.mode = 'menu'; return true; }
      if (k === 'SOFTR') { this.mode = 'item'; this.sel = 1; return true; }
      if (k === 'SOFTL') { this.mode = 'item'; this.sel = 2; return true; }
      return false;
    }
    if (m === 'dial') {
      if (d) { this.num = (this.num + k).slice(-16); return true; }
      if (k === 'SOFTR') { this.num = this.num.slice(0, -1); if (!this.num) this.mode = 'idle'; return true; }
      if (k === 'SEND' || k === 'OK') { this.mode = 'call'; this.t = 0; this.sec = -1; return true; }
      if (k === 'END') { this.mode = 'idle'; return true; }
      return false;
    }
    if (m === 'call') { if (k === 'END') { this.mode = 'idle'; return true; } return false; }
    if (m === 'menu') {
      const mv = { UP: -3, DOWN: 3, LEFT: -1, RIGHT: 1 }[k];
      if (mv) { this.sel = (this.sel + mv + 9) % 9; return true; }
      if (k === 'OK' || k === 'SOFTL') { this.mode = 'item'; return true; }
      if (k === 'SOFTR' || k === 'END') { this.mode = 'idle'; return true; }
      return false;
    }
    if (m === 'item') { this.mode = k === 'END' ? 'idle' : 'menu'; return true; }
    return false;
  }
  update(dt) { // true when the screen should be redrawn
    this.t += dt;
    if (this.mode === 'boot') { if (this.t > 2.4) { this.mode = 'idle'; this.min = -1; } return true; }
    if (this.mode === 'call') { const k = Math.floor(this.t); if (k !== this.sec) { this.sec = k; return true; } return false; }
    if (this.mode === 'idle') { const mm = new Date().getMinutes(); if (mm !== this.min) { this.min = mm; return true; } return false; }
    return false;
  }
}
// 176 × 220 colour TFT
function drawScreen(g, w, h, ph) {
  const font = (s, wt = 600) => { g.font = `${wt} ${s}px Arial, sans-serif`; };
  const text = (t, x, y, s, col = '#fff', al = 'center', wt = 600) => { font(s, wt); g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  if (ph.mode === 'boot') { // white batwing on black, then "hello moto"
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const k = Math.min(1, ph.t / 0.8);
    g.globalAlpha = k; batwing(g, w / 2, h * 0.42, 34, '#e8e8f0');
    if (ph.t > 1.1) text('hello moto', w / 2, h * 0.7, 16, '#9fc6ff', 'center', 500);
    g.globalAlpha = 1; return;
  }
  // wallpaper: deep blue gradient with soft rings
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0b2a6e'); bg.addColorStop(1, '#02081f');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,170,255,0.18)'; g.lineWidth = 6;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * 0.85, h * 0.95, 60 + i * 38, Math.PI, Math.PI * 1.6); g.stroke(); }
  // status bar
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, w, 18);
  g.fillStyle = '#fff';
  for (let i = 0; i < 5; i++) g.fillRect(4 + i * 4, 13 - i * 2, 3, 3 + i * 2);
  g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeRect(w - 26, 5, 18, 9); g.fillRect(w - 8, 8, 2, 3); g.fillRect(w - 24, 7, 12, 5);
  const soft = (l, r, c = '') => {
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, h - 22, w, 22);
    text(l, 6, h - 11, 13, '#fff', 'left'); text(r, w - 6, h - 11, 13, '#fff', 'right');
    if (c) text(c, w / 2, h - 11, 11, '#ffd75e');
  };
  const d = new Date(), two = (v) => String(v).padStart(2, '0');
  if (ph.mode === 'idle') {
    text('MUSEUM', w / 2, 34, 13, '#cfe0ff');
    text(`${two(d.getHours())}:${two(d.getMinutes())}`, w / 2, 86, 40, '#fff', 'center', 500);
    text(d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }), w / 2, 120, 13, '#cfe0ff', 'center', 500);
    soft('Recent', 'Contacts', '▬ Menu');
  } else if (ph.mode === 'dial') {
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(8, 60, w - 16, 60);
    text(ph.num, w - 14, 92, ph.num.length > 9 ? 17 : 26, '#111', 'right', 500);
    soft('Store', 'Delete');
  } else if (ph.mode === 'call') {
    text('Calling…', w / 2, 52, 15, '#cfe0ff');
    text(ph.num, w / 2, 84, 18, '#fff', 'center', 500);
    const s = Math.max(0, ph.sec); text(`${two(Math.floor(s / 60))}:${two(s % 60)}`, w / 2, 116, 14, '#9fc6ff', 'center', 500);
    soft('', 'End');
  } else if (ph.mode === 'menu') {
    text('Main Menu', w / 2, 30, 13, '#fff');
    for (let i = 0; i < 9; i++) {
      const cx = 32 + (i % 3) * 56, cy = 60 + Math.floor(i / 3) * 47, [, col] = MENU[i];
      if (i === ph.sel) { g.fillStyle = 'rgba(255,215,94,0.9)'; g.beginPath(); g.roundRect(cx - 25, cy - 23, 50, 46, 6); g.fill(); }
      g.fillStyle = col; g.beginPath(); g.roundRect(cx - 16, cy - 16, 32, 32, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    }
    text(MENU[ph.sel][0], w / 2, h - 33, 12, '#ffd75e');
    soft('Select', 'Back');
  } else if (ph.mode === 'item') {
    text(MENU[ph.sel][0], w / 2, 40, 16, '#ffd75e');
    text('A museum piece:', w / 2, 90, 13, '#fff', 'center', 500);
    text('look, don’t touch :)', w / 2, 110, 13, '#fff', 'center', 500);
    soft('', 'Back');
  }
}
// the Motorola "batwing" M in a circle
function batwing(g, cx, cy, r, col) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = r * 0.12;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.beginPath();
  g.moveTo(cx - r * 0.62, cy + r * 0.5); g.lineTo(cx - r * 0.3, cy - r * 0.55); g.lineTo(cx, cy + r * 0.15);
  g.lineTo(cx + r * 0.3, cy - r * 0.55); g.lineTo(cx + r * 0.62, cy + r * 0.5);
  g.lineTo(cx + r * 0.42, cy + r * 0.5); g.lineTo(cx + r * 0.28, cy - r * 0.08); g.lineTo(cx, cy + r * 0.55);
  g.lineTo(cx - r * 0.28, cy - r * 0.08); g.lineTo(cx - r * 0.42, cy + r * 0.5); g.closePath(); g.fill();
}

// flat plan shape → slab y0 … y0 + h with bevelled edges (shape x = x, shape y = −z)
function planSlab(shape, h, bev, y0 = 0) {
  return new THREE.ExtrudeGeometry(shape, { depth: Math.max(1e-4, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: seg(12, 4) })
    .translate(0, 0, y0 + bev).rotateX(-Math.PI / 2);
}
// the lid outline: straight bottom (hinge side) with small corners, sides, an arched top (shape y = −z, y0 < y1)
function lidShape(w, y0, y1, rb, arch) {
  const s = new THREE.Shape(), x1 = w / 2, ys = y1 - arch;
  s.moveTo(-x1 + rb, y0); s.lineTo(x1 - rb, y0); s.absarc(x1 - rb, y0 + rb, rb, -Math.PI / 2, 0);
  s.lineTo(x1, ys); s.bezierCurveTo(x1, ys + arch * 0.75, x1 * 0.55, y1, 0, y1);
  s.bezierCurveTo(-x1 * 0.55, y1, -x1, ys + arch * 0.75, -x1, ys);
  s.lineTo(-x1, y0 + rb); s.absarc(-x1 + rb, y0 + rb, rb, Math.PI, Math.PI * 1.5);
  return s;
}

function makeRazrV3() {
  const root = new THREE.Group();
  // photo (white background, daylight): lid and body black #111…#3a3e42 at the edges, bezel champagne #938676,
  // keypad plate nickel #55534b…#5c5750 (mirror-like), amber legends; in the room the warm light lifts metals, so darker
  const black = plastic(0x101113, 0.4, { envMapIntensity: 0.18 }), blackM = plastic(0x18191c, 0.45, { metalness: 0.4, envMapIntensity: 0.22 });
  const champagne = plastic(0x6d6253, 0.38, { metalness: 0.6, envMapIntensity: 0.35 }), glass = plastic(0x07080a, 0.15, { envMapIntensity: 0.6 });
  const nickel = plastic(0x4f4c47, 0.32, { metalness: 0.7, envMapIntensity: 0.32 }), dark = plastic(0x040405, 0.7, { envMapIntensity: 0.2 });

  const TOPY = pedestal(root, { w: 3.6, d: 3.6 });
  const W = m(53), LB = -Z(243), HB = m(7.6), HL = m(6), R = m(4.3);
  const { dev, back } = easel(root, { W, L: LB, top: TOPY, tilt: 1.0, fz: 1.05 });

  /* ---- base: body, raised chin, keypad plate, hinge knuckles ---- */
  dev.add(shadowed(new THREE.Mesh(slab(W, LB, HB, [m(4), m(4), m(7), m(7)], { bev: m(1.6), cz: -LB / 2 }), blackM)));
  // the chin is a thicker, rounded lip across the bottom (py 420 … 492): one more slab on top of the body
  const chinD = m(72 * K);
  dev.add(shadowed(new THREE.Mesh(slab(W - m(1), chinD, m(1.2), [m(3), m(3), m(6.5), m(6.5)], { bev: m(0.55), y0: HB - m(0.2), cz: -chinD / 2 - m(0.4) }), black)));
  const plateY = HB;
  dev.add(new THREE.Mesh(slab(m(124 * K), m(165 * K), m(0.35), m(4), { bev: m(0.12), y0: plateY - m(0.05), cx: X(278), cz: Z(335.5) }), nickel));
  // hinge: the base's two outer knuckles; the lid carries the middle one
  const knW = m(7.5), pivY = HB + m(0.6), pivZ = Z(PIV);
  const knuckle = (w, x) => new THREE.CylinderGeometry(R, R, w, seg(24, 10)).rotateZ(Math.PI / 2).translate(x, pivY, pivZ);
  dev.add(shadowed(new THREE.Mesh(knuckle(knW, -W / 2 + knW / 2), black)));
  dev.add(shadowed(new THREE.Mesh(knuckle(knW, W / 2 - knW / 2), black)));
  // microphone: seven slots in the chin; seam lines at the chin's top edge
  const darks = [];
  for (let i = 0; i < 7; i++) darks.push(place(bgeo(m(1.1), m(0.2), m(3.4)), X(260 + i * 6.3), HB + m(1.05), Z(437)));
  dev.add(merged(darks, dark));

  /* ---- keys: the etched plate, nickel caps with amber legends ---- */
  const KC = '#6a6760', amber = '#d7a648', ink = '#2a2824', keys = [];
  const groove = (g, w, h, r = 14) => { g.strokeStyle = 'rgba(25,22,18,0.75)'; g.lineWidth = 5; g.beginPath(); g.roundRect(2.5, 2.5, w - 5, h - 5, r); g.stroke(); };
  const dial = (big, small) => (g, w, h) => {
    groove(g, w, h);
    g.fillStyle = amber; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.font = `500 ${h * 0.6}px Arial, sans-serif`; g.fillText(big, w * 0.5, h * 0.54);
    if (small) { g.font = `600 ${h * 0.24}px Arial, sans-serif`; g.fillStyle = '#b7aa8e'; g.fillText(small, big === '*' ? w * 0.76 : w * 0.22, h * 0.52); }
  };
  const DIAL = [['1', '.,?!', 242, 343], ['2', 'abc', 278, 345], ['3', 'def', 315, 343], ['4', 'ghi', 242, 364], ['5', 'jkl', 278, 366], ['6', 'mno', 315, 364],
    ['7', 'pqrs', 242, 384], ['8', 'tuv', 278, 386], ['9', 'wxyz', 315, 384], ['*', 'shift', 242, 404], ['0', '+', 278, 406], ['#', '␣', 315, 404]];
  for (const [d, sub, x, y] of DIAL) keys.push({ name: d, x: X(x), z: Z(y), w: m((x === 278 ? 34 : 38) * K), d: m(19 * K), h: m(0.5), r: m(1.6), color: KC, rot: x < 270 ? 0.06 : x > 290 ? -0.06 : 0, paint: dial(d, sub) });
  const icon = (fn) => (g, w, h) => { groove(g, w, h); fn(g, w, h); };
  const dot = icon((g, w, h) => { g.fillStyle = amber; g.beginPath(); g.arc(w / 2, h * 0.32, h * 0.07, 0, Math.PI * 2); g.fill(); });
  keys.push({ name: 'SOFTL', x: X(242), z: Z(267), w: m(40 * K), d: m(19 * K), h: m(0.5), r: m(1.6), color: KC, paint: dot });
  keys.push({ name: 'MENU', x: X(278), z: Z(265.5), w: m(29 * K), d: m(13 * K), h: m(0.5), r: m(1.6), color: KC,
    paint: icon((g, w, h) => { g.fillStyle = '#e1b24c'; g.fillRect(w * 0.36, h * 0.44, w * 0.28, h * 0.13); }) });
  keys.push({ name: 'SOFTR', x: X(314), z: Z(267), w: m(40 * K), d: m(19 * K), h: m(0.5), r: m(1.6), color: KC, paint: dot });
  const side = (name, x, y, fn) => keys.push({ name, x: X(x), z: Z(y), w: m(27 * K), d: m(20 * K), h: m(0.5), r: m(1.6), color: KC, paint: icon(fn) });
  side('WEB', 237, 291, (g, w, h) => { g.strokeStyle = '#3b3a36'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, h * 0.24, 0, Math.PI * 2); g.ellipse(w / 2, h / 2, h * 0.1, h * 0.24, 0, 0, Math.PI * 2); g.moveTo(w / 2 - h * 0.24, h / 2); g.lineTo(w / 2 + h * 0.24, h / 2); g.stroke(); });
  side('MSG', 319, 291, (g, w, h) => { g.strokeStyle = '#3b3a36'; g.lineWidth = 3; g.strokeRect(w / 2 - h * 0.24, h * 0.33, h * 0.48, h * 0.34); g.beginPath(); g.moveTo(w / 2 - h * 0.24, h * 0.33); g.lineTo(w / 2, h * 0.52); g.lineTo(w / 2 + h * 0.24, h * 0.33); g.stroke(); });
  side('SEND', 237, 313, (g, w, h) => { g.strokeStyle = '#3fa047'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, h * 0.22, 0.5, Math.PI * 2 - 0.3); g.stroke(); });
  side('END', 319, 313, (g, w, h) => { g.strokeStyle = '#d23b33'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, h * 0.22, -Math.PI / 2 + 0.6, -Math.PI / 2 - 0.6 + Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(w / 2, h * 0.22); g.lineTo(w / 2, h * 0.5); g.stroke(); });
  // the navigation: centre button first (the ring's footprint contains it), then the ring
  keys.push({ name: 'OK', x: X(278), z: Z(303), w: m(23 * K), d: m(23 * K), h: m(0.6), r: m(11.5 * K), color: '#76726a',
    paint: (g, w, h) => { g.strokeStyle = '#6b675e'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, h * 0.33, 0, Math.PI * 2); g.stroke(); } });
  const ringR0 = m(13 * K), ringR1 = m(28 * K);
  const ringShape = new THREE.Shape(); ringShape.absarc(0, 0, ringR1, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, ringR0, 0, Math.PI * 2, true); ringShape.holes.push(hole);
  const ringGeo = planSlab(ringShape, m(0.45), m(0.12)).translate(X(278), 0, Z(303));
  keys.push({ name: 'NAV', x: X(278), z: Z(303), w: 2 * ringR1, d: 2 * ringR1, geo: ringGeo, color: '#6c6861',
    paint: (g, w, h) => { g.fillStyle = '#4c4a44'; for (const [x, y] of [[0.5, 0.17], [0.5, 0.83], [0.17, 0.5], [0.83, 0.5]]) { g.beginPath(); g.arc(w * x, h * y, h * 0.025, 0, Math.PI * 2); g.fill(); } } });
  const pad = keyPad(keys, { cols: 6, cw: 128, ch: 64, depth: m(0.35), roughness: 0.34, envMapIntensity: 0.3 });
  pad.mesh.material.metalness = 0.55;
  pad.mesh.position.y = plateY + m(0.2); dev.add(pad.mesh);

  /* ---- lid (opened flat: inner face at y = 0, the top toward −z; closed = turned by π about the hinge) ---- */
  const lid = at(new THREE.Group(), 0, pivY, pivZ, dev);
  lid.add(shadowed(new THREE.Mesh(planSlab(lidShape(W - m(1.6), m((PIV - 215) * K) + m(0.8), m((PIV - 28) * K) - m(0.8), m(1.5), m(7)), HL, m(1.4), -HL - m(0.2)), blackM)));
  lid.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(R, R, W - 2 * knW - m(0.6), seg(24, 10)).rotateZ(Math.PI / 2), black)));
  const face = m(-0.2);
  lid.add(new THREE.Mesh(slab(m(121 * K), m(162 * K), m(0.4), [m(4.5), m(4.5), m(2.5), m(2.5)], { bev: m(0.12), y0: face, cx: X(277.5), cz: LZ(131) }), champagne));
  lid.add(new THREE.Mesh(slab(m(111 * K), m(138 * K), m(0.3), m(2), { bev: m(0.1), y0: face + m(0.3), cx: X(277.5), cz: LZ(136) }), glass));
  // earpiece: a silver disc with a dark slot
  lid.add(new THREE.Mesh(new THREE.CylinderGeometry(m(2.7), m(2.8), m(0.4), seg(28, 10)).translate(X(277), face + m(0.2), LZ(40)), nickel));
  lid.add(new THREE.Mesh(bgeo(m(2.2), m(0.1), m(0.5)).translate(X(277), face + m(0.42), LZ(40)), dark));

  const ph = new Phone();
  const scr = new Screen(m(35), m(44), { res: [176, 220], fps: 1, offColor: 0x0e1012, draw: (g, w, h) => drawScreen(g, w, h, ph) });
  Object.assign(scr.mat, { clearcoat: 0.25, clearcoatRoughness: 0.3, roughness: 0.5, specularIntensity: 0.25, envMapIntensity: 0.12 });
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, X(277.5), face + m(0.62), LZ(137), lid);

  // print: MOTOROLA on the bezel; outside: the batwing, the camera, M on the base back
  const A = decalAtlas(512, 256, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#4a4a50'; g.font = '700 34px Arial, sans-serif'; g.letterSpacing = '4px'; g.fillText('MOTOROLA', 128, 24); g.letterSpacing = '0px';
    batwing(g, 64, 140, 40, '#b9bcc2');                          // outer lid logo
    g.fillStyle = '#060708'; g.beginPath(); g.roundRect(150, 70, 140, 170, 14); g.fill();    // external display window
    g.fillStyle = '#16191c'; g.fillRect(166, 92, 108, 120);
    g.fillStyle = '#9aa0a8'; g.font = '600 22px Arial'; g.fillText('12:00', 220, 150);
    g.fillStyle = '#2a2d31'; g.beginPath(); g.arc(400, 140, 50, 0, Math.PI * 2); g.fill();    // camera ring
    g.fillStyle = '#05060a'; g.beginPath(); g.arc(400, 140, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(120,140,200,0.5)'; g.beginPath(); g.arc(390, 130, 8, 0, Math.PI * 2); g.fill();
  });
  lid.add(new THREE.Mesh(A.geo([8, 4, 240, 40], m(25), m(4.2), X(277.5), face + m(0.42), LZ(58.5), true), A.mat));
  // outside of the lid faces −y while open: build lying face-up, then turn over (the top of the print toward the hinge when closed)
  const outer = [A.geo([350, 90, 100, 100], m(7.5), m(7.5), X(278), 0, -LZ(58), true), A.geo([150, 70, 140, 170], m(19), m(23), X(278), 0, -LZ(110), true),
    A.geo([14, 90, 100, 100], m(11), m(11), X(278), 0, -LZ(175), true)];
  for (const g of outer) { g.rotateX(Math.PI); g.translate(0, -HL - m(0.25), 0); }
  lid.add(merged(outer, A.mat));

  root.add(contactShadows([[0, 0.004, 0.1, 4.1, 4.1], [0, TOPY + 0.003, (1.05 + back.z) / 2, W * 1.4, 1.05 - back.z + 0.4]]));

  // ---- interaction ----
  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(name) ? 'NAV' : name);
    if (i !== undefined) pad.press(i, down);
    if (down && powered && ph.key(name)) scr.lastDraw = -1;
  };
  const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'OK', Space: 'MENU', KeyQ: 'SOFTL', KeyW: 'SOFTR', KeyS: 'SEND', KeyE: 'END', Backspace: 'SOFTR' };
  return {
    group: root, screens: [scr],
    lid: { obj: lid, open: 0.3, closed: Math.PI },
    view: { y: 2.9, dist: 10.8 },
    hint: 'click the display to power on · ▬ Menu, the ring and the centre key · dial with the keys',
    keys: [['0–9 * #', 'dial'], ['↑ ↓ ← →', 'navigation ring'], ['Enter', 'centre key'], ['Space', 'menu key'], ['Q · W', 'soft keys'], ['S · E', 'call · end']],
    onPower(on) { powered = on; ph.power(on); },
    tick(now, dt) {
      if (powered && ph.update(dt)) scr.lastDraw = -1;
      return pad.tick(dt);
    },
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit || hit.object !== pad.mesh) return false;
        const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
        if (i < 0) return false;
        let name = keys[i].name;
        if (name === 'NAV') { const dx = p.x - keys[i].x, dz = p.z - keys[i].z; name = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'RIGHT' : 'LEFT') : (dz > 0 ? 'DOWN' : 'UP'); }
        gest = name; press(name, true); return true;
      }
      if (type === 'up' && gest) { press(gest, false); gest = null; }
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = /^[0-9*#]$/.test(e.key) ? e.key : KEYMAP[e.code] ?? KEYMAP[e.key];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/razr-v3.js'] = { default: makeRazrV3 };
})();
