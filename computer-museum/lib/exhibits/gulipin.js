// lib/exhibits/gulipin.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'gulipin' (catalog id = file name): export default builder → { group, screens, view, onPower }.
// Gulipin (Soft-tronik, Germany) AT desktop as the museum shows it: horizontal case with two 5.25" floppy drives,
// ADI 14" CRT on a tilt/swivel plinth, a Model M-style 101-key keyboard and a boxy three-button mouse; Norton Commander
// on the screen. Matched to docs/exhibits/13-…/photo.webp; desktop kit (lib/kit/desktop.js).
const THREE = MUSEUM.mod['three'];
const { makeCanvas, agedPlastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, cable, shadowed, bakeAO, smooth01, aoFloor } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { crtFx } = MUSEUM.mod['lib/kit/screen.js'];
const { crtMonitor, pcKeyboard } = MUSEUM.mod['lib/kit/desktop.js'];
const { layoutFull } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Q, seg } = MUSEUM.mod['lib/quality.js'];

const m = (mm) => mm / 100;

/* ---------------- MS-DOS and Norton Commander, 80 × 25 text mode ---------------- */
const COLS = 80, ROWS = 25;
const FILES = [['GAMES', '►SUB-DIR◄', '12-26-04', '6:33p'], ['ME', '►SUB-DIR◄', '4-25-95', '3:32p'], ['MOUSE', '►SUB-DIR◄', '11-03-98', '4:43p'],
  ['NC', '►SUB-DIR◄', '4-25-95', '1:24p'], ['NU', '►SUB-DIR◄', '4-25-95', '2:45p'], ['PRINTFX', '►SUB-DIR◄', '5-24-96', '1:18p'],
  ['UTIL', '►SUB-DIR◄', '4-25-95', '2:13p'], ['VC', '►SUB-DIR◄', '4-25-95', '2:07p'], ['VOLONA', '►SUB-DIR◄', '12-26-04', '6:47p'],
  ['VV', '►SUB-DIR◄', '2-07-97', '3:14p'], ['YE-IAL', '►SUB-DIR◄', '1-04-00', '6:51p'], ['ndosswap 000', '98744', '12-17-00', '7:11a'],
  ['drvspace bin', '66294', '5-31-94', '6:22a'], ['io       sys', '40774', '5-31-94', '6:22a'], ['msdos    sys', '38138', '5-31-94', '6:22a'],
  ['bbagalea', '337904', '10-18-00', '5:06p'], ['ddd', '33', '4-19-00', '5:20p'], ['game fan', '214822', '7-24-98', '11:30a']];
function textGrid(W, H) { // cell size and a text writer for a canvas of W × H
  const cw = W / COLS, ch = H / ROWS;
  return { cw, ch, put: (g, col, row, s, fg, bg) => {
    if (bg) { g.fillStyle = bg; g.fillRect(col * cw, row * ch, s.length * cw, ch); }
    g.fillStyle = fg; g.font = `bold ${ch * 0.86}px "Courier New", monospace`; g.textBaseline = 'middle';
    for (let i = 0; i < s.length; i++) if (s[i] !== ' ') g.fillText(s[i], (col + i) * cw + cw * 0.04, (row + 0.55) * ch);
  } };
}
function ncPanel(T, g, x0) { // one panel of 40 columns: double frame, four columns, file list
  const C = '#55ffff', B = '#0000aa', Y = '#ffff55', w = 40;
  T.put(g, x0, 0, '╔' + '═'.repeat(w - 2) + '╗', C, B);
  for (let r = 1; r < 21; r++) T.put(g, x0, r, '║' + ' '.repeat(w - 2) + '║', C, B);
  T.put(g, x0, 18, '╟' + '─'.repeat(w - 2) + '╢', C, B);
  T.put(g, x0, 21, '╚' + '═'.repeat(w - 2) + '╝', C, B);
  T.put(g, x0 + 18, 0, ' C:\\ ', '#000', C);
  const cols = [[1, 12, 'Name'], [14, 10, 'Size'], [25, 9, 'Date'], [35, 5, 'Time']];
  for (const [c, cw] of cols.slice(1)) for (let r = 1; r < 18; r++) T.put(g, x0 + c - 1, r, '│', C, B);
  for (const [c, cw, n] of cols) T.put(g, x0 + c + Math.floor((cw - n.length) / 2), 1, n, Y, B);
  FILES.slice(0, 16).forEach(([n, s, d, t], i) => {
    const col = n === n.toUpperCase() ? '#55ffff' : '#aaaaaa';
    T.put(g, x0 + 1, 2 + i, n.padEnd(12), col, B); T.put(g, x0 + 14, 2 + i, s.padStart(10), col, B);
    T.put(g, x0 + 25, 2 + i, d.padStart(9), col, B); T.put(g, x0 + 35, 2 + i, t.padStart(5), col, B);
  });
  T.put(g, x0 + 1, 19, 'GAMES       ►SUB-DIR◄  12-26-04  6:33p', C, B);
}
function ncBack(W, H) {
  const c = makeCanvas(Math.round(W * Q.tex), Math.round(H * Q.tex)), g = c.getContext('2d');
  g.scale(Q.tex, Q.tex); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const T = textGrid(W, H);
  ncPanel(T, g, 0); ncPanel(T, g, 40);
  T.put(g, 0, 22, 'C:\\>', '#aaaaaa');
  ['Help', 'Menu', 'View', 'Edit', 'Copy', 'RenMov', 'Mkdir', 'Delete', 'PullDn', 'Quit'].forEach((s, i) => {
    const x = i * 8; T.put(g, x, 24, String(i + 1), '#aaaaaa'); T.put(g, x + String(i + 1).length, 24, s.padEnd(6), '#000', '#00aaaa');
  });
  return c;
}
function dosScreen() {
  let back = null;
  return (g, W, H, t) => {
    const T = textGrid(W, H);
    if (t < 4.6) { // AMI POST, then DOS and "nc" typed at the prompt
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (t < 0.3) return;
      const L = (r, s) => T.put(g, 1, r, s, '#aaaaaa');
      L(1, 'AMI BIOS (C)1988 American Megatrends Inc.'); L(2, 'GULIPIN 286 / 12 MHz');
      L(4, `${String(Math.min(640, Math.floor((t - 0.4) * 500))).padStart(5)} KB OK`);
      if (t > 1.8) { L(6, 'Starting MS-DOS...'); }
      if (t > 2.6) { L(8, 'C:\\>' + 'nc'.slice(0, Math.max(0, Math.floor((t - 3.2) * 4)))); if ((t * 2.5) % 1 < 0.6) T.put(g, 5 + Math.min(2, Math.max(0, Math.floor((t - 3.2) * 4))), 8, '_', '#aaaaaa'); }
      crtFx(g, W, H, { scan: 0.14, vign: 0.4 });
      return;
    }
    back ||= ncBack(W, H);
    g.drawImage(back, 0, 0, W, H);
    // the selection bar walks down the left panel
    const i = Math.floor((t - 4.6) / 1.4) % 16, [n, s, d, tm] = FILES[i];
    T.put(g, 1, 2 + i, n.padEnd(12) + '│' + s.padStart(10) + '│' + d.padStart(9) + '│' + tm.padStart(5), '#000', '#00aaaa');
    if ((t * 2) % 1 < 0.55) T.put(g, 4, 22, '_', '#aaaaaa');
    crtFx(g, W, H, { scan: 0.14, vign: 0.4 });
  };
}

/* ---------------- AT desktop case: 420 × 137 × 420 mm (photo front: 605 px → 0.694 mm/px) ---------------- */
// Left: GULIPIN badge, TURBO/RESET on a rounded step, black strip with the LEDs and their icons; middle: two 5.25"
// floppy drives in a recessed bay; right: vertical blank cover, black panel with the green power button, key lock.
function makeCase({ mat, drive, dark, metal, power, leds }) {
  const g = new THREE.Group(), CW = m(420), CH = m(137), CD = m(420);
  const body = rgeo(CW, CH, CD, m(6), 3);
  bakeAO(body, aoFloor(CH, 0.12, 0.65));
  at(shadowed(new THREE.Mesh(body, mat)), 0, CH / 2, 0, g);
  const fz = CD / 2;
  const P = (geo, l, t, w, h, z) => place(geo, m(l + w / 2 - 210), m(137 - t - h / 2), fz + z);
  const darks = [], blacks = [], beige = [], drives = [];
  // TURBO / RESET step: a slab with a rounded upper-left corner
  const step = new THREE.Shape(); { const w = m(76), h = m(23), r = m(14);
    step.moveTo(0, 0); step.lineTo(w, 0); step.lineTo(w, h); step.lineTo(r, h); step.absarc(r, h - r, r, Math.PI / 2, Math.PI); step.lineTo(0, 0); }
  const stepGeo = new THREE.ExtrudeGeometry(step, { depth: m(5), bevelEnabled: true, bevelThickness: m(1), bevelSize: m(1), bevelSegments: 2, curveSegments: seg(10, 4) });
  beige.push(stepGeo.translate(m(94 - 210), m(137 - 63), fz - m(2)).toNonIndexed());
  for (const l of [108, 139]) {
    darks.push(P(rgeo(m(17), m(9), m(2), m(1)), l - 1, 46, 17, 9, m(4.2)));
    beige.push(P(rgeo(m(15), m(7), m(4), m(1.5)), l, 47, 15, 7, m(5.6)));
  }
  // black strip (left), black panel (right)
  blacks.push(P(rgeo(m(172), m(49), m(4), m(1.5)), -1, 62, 172, 49, m(0.6)));
  blacks.push(P(rgeo(m(34), m(50), m(4), m(1.5)), 387, 64, 34, 50, m(0.6)));
  // drive bay: dark gap around two drives; drives are flat slabs with a lever each
  darks.push(P(bgeo(m(167), m(96), m(2)), 174, 17, 167, 96, -m(0.4)));
  for (const t of [19, 66]) {
    drives.push(P(rgeo(m(163), m(45), m(5), m(1)), 176, t, 163, 45, -m(1.4)));
    beige.push(P(rgeo(m(38), m(9), m(5), m(2.5)), 190, t + 0.5, 38, 9, m(2.6)));            // latch lever
    darks.push(P(bgeo(m(147), m(3.2), m(1)), 180, t + 15.5, 147, 3.2, m(1.2)));               // disk slot
    darks.push(P(bgeo(m(41), m(1.2), m(1)), 214, t + 22, 41, 1.2, m(1.2)),                    // door notch outline
      P(bgeo(m(1.2), m(17), m(1)), 214, t + 22, 1.2, 17, m(1.2)), P(bgeo(m(1.2), m(17), m(1)), 254, t + 22, 1.2, 17, m(1.2)),
      P(bgeo(m(41), m(1.2), m(1)), 214, t + 38, 41, 1.2, m(1.2)));
  }
  // vertical blank cover with its gap
  darks.push(P(bgeo(m(36), m(119), m(2)), 350, 16, 36, 119, -m(0.4)));
  beige.push(P(rgeo(m(33), m(116), m(4), m(1.2)), 351.5, 17.5, 33, 116, -m(1)));
  // power button, key lock
  const btn = new THREE.CylinderGeometry(m(7.6), m(7.6), m(6), seg(20, 10)).rotateX(Math.PI / 2);
  const lock = new THREE.CylinderGeometry(m(6), m(6.4), m(3), seg(20, 10)).rotateX(Math.PI / 2);
  g.add(merged([P(btn, 395.4, 85.4, 15.2, 15.2, m(3))], power));
  g.add(merged([P(lock, 396, 120, 12, 12, m(1.6)), P(bgeo(m(1.4), m(6), m(1)), 401.3, 123, 1.4, 6, m(3.2))], metal));
  g.add(merged(darks, GROOVE));
  g.add(merged(blacks, dark));
  g.add(merged(beige, mat));
  g.add(merged(drives, drive));
  // LEDs: power (green) and turbo (orange) over the strip, one on each drive
  const ledGeo = (l, t) => P(new THREE.CylinderGeometry(m(1.6), m(1.6), m(2), seg(10, 6)).rotateX(Math.PI / 2), l - 1.6, t - 1.6, 3.2, 3.2, m(1.4));
  g.add(merged([ledGeo(89.5, 63.5)], leds[0]), merged([ledGeo(118.7, 63.5)], leds[1]), merged([ledGeo(314, 26), ledGeo(314, 73)], leds[2]));
  // badge, labels and icons
  const A = decalAtlas(512, 256, (c) => {
    c.textBaseline = 'middle';
    c.fillStyle = '#c9bc98'; c.fillRect(0, 0, 256, 88); c.strokeStyle = '#8c8068'; c.lineWidth = 5; c.strokeRect(3, 3, 250, 82);
    c.font = '900 50px Arial Black, Arial'; c.lineWidth = 3; c.strokeStyle = '#6a604c'; c.fillStyle = '#e4dcc4';
    c.fillText('GULIPIN', 16, 44); c.strokeText('GULIPIN', 16, 44);
    c.fillStyle = '#7a705c'; c.font = '600 22px Arial'; c.fillText('TURBO', 270, 30); c.fillText('RESET', 380, 30);
    c.fillStyle = '#e8e8e8'; c.strokeStyle = '#e8e8e8'; c.lineWidth = 3; // white icons on the black strip
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(30 + Math.cos(a) * 4, 150 + Math.sin(a) * 4); c.lineTo(30 + Math.cos(a) * 13, 150 + Math.sin(a) * 13); c.stroke(); }
    c.beginPath(); c.moveTo(90, 162); c.lineTo(104, 148); c.lineTo(108, 152); c.lineTo(118, 138); c.stroke();
    c.beginPath(); c.ellipse(170, 142, 8, 4, 0, 0, Math.PI * 2); c.stroke(); c.strokeRect(162, 142, 16, 18);
    c.beginPath(); c.arc(300, 150, 11, -Math.PI * 0.3, Math.PI * 1.3); c.stroke(); c.fillRect(298, 134, 4, 14); // power symbol
  });
  g.add(merged([
    A.geo([0, 0, 256, 88], m(62), m(21), m(49 - 210), m(137 - 27.5), fz + m(3.1)),
    A.geo([256, 12, 220, 36], m(48), m(7.8), m(131 - 210), m(137 - 59), fz + m(3.2)),
    A.geo([0, 125, 200, 50], m(72), m(18), m(119 - 210), m(137 - 73), fz + m(2.7)),
    A.geo([280, 130, 40, 40], m(7), m(7), m(403 - 210), m(137 - 78), fz + m(2.7)),
  ], A.mat));
  return { group: g, W: CW, H: CH, D: CD };
}

/* ---------------- boxy three-button mouse: 64 × 108 × 32 mm ---------------- */
function boxMouse({ mat, btnMat }) {
  const g = new THREE.Group(), W = m(64), L = m(108), H = m(32);
  // side profile (z, y): flat top, a long chamfer down to the palm end (+z)
  const s = new THREE.Shape();
  s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H * 0.45); s.lineTo(L / 2 - m(30), H); s.lineTo(-L / 2, H); s.lineTo(-L / 2, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: W - m(4), bevelEnabled: true, bevelThickness: m(2), bevelSize: m(2), bevelSegments: 2 })
    .rotateY(-Math.PI / 2).translate(W / 2 - m(2), 0, 0);
  geo.computeBoundingBox();
  const c = geo.boundingBox.getCenter(new THREE.Vector3()); geo.translate(-c.x, 0, -c.z);
  bakeAO(geo, (x, y) => 0.68 + 0.32 * smooth01(0, 0.1, y));
  at(shadowed(new THREE.Mesh(geo, mat)), 0, m(2), 0, g);
  const btns = [];
  for (const x of [-20, 0, 20]) btns.push(place(rgeo(m(17), m(5), m(16), m(1.5)), m(x), H + m(3), -L / 2 + m(10)));
  g.add(merged(btns, btnMat));
  return { group: g, top: H + m(4), L };
}

function makeGulipin() {
  const top = new THREE.Group(), root = at(new THREE.Group(), -0.35, 0, 0, top); // the mouse sits far right: centre the set
  // photo (background #dfe1e4, neutral and well exposed): monitor bezel #ab9b73, case front #a08c56, light keys #e0cfa0,
  // grey keys #948660, keyboard case ≈ light keys in shade, plinth #68583d (in shadow), mouse #b8a888. A strongly
  // yellowed beige; hexes lose ~25 % saturation (the warm room light brings it back)
  const mon = agedPlastic(0xab9f82, 0.6), monD = agedPlastic(0x7c735e, 0.7), plinthMat = agedPlastic(0x9a8f72, 0.6);
  const caseMat = agedPlastic(0xb0a37e, 0.6), drive = agedPlastic(0xa69a78, 0.62);
  const kbMat = agedPlastic(0xbcb090, 0.58), mouseMat = agedPlastic(0xb4a888, 0.55), mouseBtn = agedPlastic(0x8a867c, 0.55);
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.3 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb8b8b4, metalness: 0.8, roughness: 0.3 });
  const power = new THREE.MeshStandardMaterial({ color: 0x0e6a4a, roughness: 0.35 });
  const cord = new THREE.MeshStandardMaterial({ color: 0x9aaab4, roughness: 0.55 });
  const ledMat = (c) => new THREE.MeshStandardMaterial({ color: 0x3a3f36, emissive: c, emissiveIntensity: 0, roughness: 0.3 });
  const leds = [ledMat(0x6cff4a), ledMat(0xff8a1a), ledMat(0x6cff4a)];

  // ---------------- case ----------------
  const C = makeCase({ mat: caseMat, drive, dark, metal, power, leds });
  const cz = -0.9;
  at(C.group, 0, 0, cz, root);

  // ---------------- ADI 14" monitor on a tilt/swivel plinth: 375 × 320 × 390 mm (photo: 543 px → 0.69 mm/px) ----------------
  const PH = m(42), plinth = rgeo(m(215), PH, m(200), m(8), 3);
  bakeAO(plinth, aoFloor(PH, 0.08, 0.6));
  at(shadowed(new THREE.Mesh(plinth, plinthMat)), 0, C.H + PH / 2, cz - m(10), root);
  const M = crtMonitor({
    mat: mon, footMat: monD, W: m(375), H: m(320), D: m(390), arch: 0, r: m(16), y0: m(40), fz: m(150), bezelD: m(36),
    hole: [m(297), m(226), m(8)], holeR: m(12), bev: m(6), foot: { r: m(88), h: m(14) }, neck: [m(120), m(100)],
    screen: { bulge: 0.06, res: [640, 400], offColor: 0x2a2f2c, glow: 0xb0c0ff, fps: 10, draw: dosScreen() },
  });
  const mg = at(M.group, 0, C.H + PH, cz - m(10), root);
  const fz = M.fz, yb = m(40);
  // chin: ADI badge with the power LED in the middle, contrast and brightness marks at the sides
  const A = decalAtlas(512, 128, (g) => {
    g.textBaseline = 'middle';
    g.fillStyle = '#8a8478'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#c8c2b2'; g.fillRect(3, 3, 250, 58);
    g.fillStyle = '#4a463e'; g.font = 'italic 900 40px Arial'; g.fillText('ADI', 80, 34);
    g.font = '600 13px Arial'; g.fillText('MICROSCAN', 160, 26); g.fillText('3E+', 160, 44);
    g.fillStyle = '#3a372f'; g.beginPath(); g.arc(320, 32, 14, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = '#3a372f'; g.stroke();
    g.beginPath(); g.arc(320, 32, 14, Math.PI / 2, Math.PI * 1.5); g.fill();
    g.beginPath(); g.arc(420, 32, 8, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(420 + Math.cos(a) * 11, 32 + Math.sin(a) * 11); g.lineTo(420 + Math.cos(a) * 17, 32 + Math.sin(a) * 17); g.stroke(); }
  });
  mg.add(merged([
    A.geo([0, 0, 256, 64], m(60), m(15), m(0), yb + m(30), fz + 0.002),
    A.geo([296, 8, 48, 48], m(7), m(7), m(-212 * 0.69), yb + m(26), fz + 0.002),
    A.geo([396, 8, 48, 48], m(7), m(7), m(213 * 0.69), yb + m(26), fz + 0.002),
  ], A.mat));
  const monLed = new THREE.MeshStandardMaterial({ color: 0x3a3f36, emissive: 0x9cff3a, emissiveIntensity: 0, roughness: 0.3 });
  at(new THREE.Mesh(new THREE.SphereGeometry(m(1.8), seg(8, 6), seg(6, 4)), monLed), m(-24), yb + m(30), fz + m(0.4), mg);

  // ---------------- Model M-style 101-key keyboard: 492 × 210 mm ----------------
  // grey: Esc, F5–F8, modifiers, the navigation block and the keypad operators; cream: letters, digits, F1–F4, F9–F12
  const keys = layoutFull().map(k => (/^F([1-4]|9|1[0-2])$/.test(k.label) ? { ...k, kind: 0 } : k));
  const K = pcKeyboard({
    caseMat: kbMat, keys, u: m(19.5), side: m(21), backM: m(26), frontM: m(40), front: m(30), back: m(48), rimH: m(4),
    leds: { labels: ['Caps\nLock', 'Num\nLock', 'Scroll\nLock'], panel: '#d6cdb0', ink: '#5a5444', lamp: '#4a5040' },
    sculpt: {
      keyH: m(12.5), taper: [0.78, 0.74],
      row: (k) => (k.z === 0 ? 0 : Math.floor(k.z - 1.5 + 1e-6) + 1),
      profile: [{ h: 1, tilt: 0.06 }, { h: 1.1, tilt: 0.16 }, { h: 1.02, tilt: 0.08 }, { h: 0.98, tilt: 0 }, { h: 1, tilt: -0.08 }, { h: 1.06, tilt: -0.12 }],
      colors: { 0: '#d6caa4', 1: '#9e9580' }, legendColor: '#5a5444', plateColor: '#8a7f62',
    },
  });
  const kz = cz + C.D / 2 + 0.25 + K.D / 2; // in front of the case, as in the photo
  at(K.group, 0, 0, kz, root);
  // GULIPIN print at the back left and the front groove line
  const B = decalAtlas(256, 32, (g) => { g.fillStyle = '#6a604c'; g.font = 'italic 900 26px Arial'; g.textBaseline = 'middle'; g.fillText('GULIPIN', 4, 17); });
  K.deck.add(new THREE.Mesh(B.geo([0, 0, 140, 32], m(30), m(6.8), -K.W / 2 + m(40), m(4.2), -K.D / 2 + m(13), true), B.mat));
  K.deck.add(merged([place(bgeo(K.W - m(30), m(0.6), m(1.4)), 0, m(4.1), K.D / 2 - m(18))], GROOVE));

  // ---------------- mouse ----------------
  const MS = boxMouse({ mat: mouseMat, btnMat: mouseBtn });
  const mx = 3.35, mzz = kz - 0.25;
  at(MS.group, mx, 0, mzz, root).rotation.y = 0.05;
  const S = decalAtlas(128, 32, (g) => { g.fillStyle = '#4a6aa8'; g.font = 'italic 700 24px Georgia, serif'; g.textBaseline = 'middle'; g.fillText('Genius', 8, 17); });
  at(new THREE.Mesh(S.geo([0, 0, 128, 32], m(28), m(7), 0, 0, 0, true), S.mat), m(-4), m(36.2), m(-12), MS.group);

  // ---------------- cables ----------------
  root.add(cable([[mx, 0.15, mzz - MS.L / 2], [mx + 0.05, 0.04, mzz - 1.1], [2.6, 0.05, 0.9], [2.35, 0.6, 1.0], [2.15, 0.62, 0.8]], m(2), cord));
  root.add(cable([[0, 0.9, cz - 3.3], [0.4, 1.2, cz - 3.0], [0.9, 1.3, cz - 2.2], [1.2, 1.2, cz - 2.1]], m(3.5), cord));

  root.add(contactShadows([
    [0, 0.004, cz, C.W + 0.5, C.D + 0.5],
    [0, 0.004, kz, K.W + 0.4, K.D + 0.4],
    [mx, 0.004, mzz, 0.95, 1.4],
  ]));

  const onPower = (on) => {
    for (const l of leds) { l.emissiveIntensity = on ? 1.4 : 0; l.color.set(on ? l.emissive : 0x3a3f36); }
    leds[2].emissiveIntensity = 0; leds[2].color.set(0x3a3f36); // drive lights stay dark: no disk is reading
    monLed.emissiveIntensity = on ? 1.2 : 0; monLed.color.set(on ? 0x9cff3a : 0x3a3f36);
  };
  return { group: top, screens: [M.scr], view: { y: 2.5, dist: 15.5 }, onPower };
}

MUSEUM.mod['lib/exhibits/gulipin.js'] = { default: makeGulipin };
})();
