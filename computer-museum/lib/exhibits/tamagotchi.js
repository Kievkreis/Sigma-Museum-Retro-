// lib/exhibits/tamagotchi.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'tamagotchi' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// A 90s virtual pet in the shape of a sitting dog, matched to docs/exhibits/20-tamagotchi/photo.webp: an off-white
// figure (floppy white left ear, black right ear, black nose, red tongue), the LCD in its chest, a cream bone with
// three grey buttons and a slot, black front paws. The exact model is not identified (not a Bandai egg): the scale
// assumes ~0.1 mm per photo pixel (54 × 87 mm), the size of the 90s pocket pets.
// Organic form without sculpting: every part is an outline from the photo extruded with a deep rounded bevel
// ("puff"), all parts merged into ONE mesh with planar UVs from the front and ONE painted skin texture (eyes, black
// ear and paws, tongue, bone, creases are paint) → one draw call, no new shader program (same kind as plastic()).
// It plays: A picks a menu icon, B does it (feed, play, clean, status), C goes back; the pup gets hungry and messy.
const THREE = MUSEUM.mod['three'];
const { mergeGeometries, mergeVertices } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { canvasTex, contactShadows, at, shadowed } = MUSEUM.mod['lib/kit/core.js'];
const { pedestal, easel, planRect, keyPad, reflectiveLCD } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const S = 4.5 / 100, m = (mm) => mm * S;            // shown 4.5× life size
// photo pixels → device-local units (device lies face up, top toward −z, front edge = bottom of the photo at z = 0)
const K = 0.1, X = (px) => m((px - 552) * K), Z = (py) => m((py - 950) * K), SY = (py) => -Z(py);
const PX = (px) => m(px * K);                       // a length in photo pixels

/* ---------------- shapes: photo outlines, extruded with a soft bevel ---------------- */
const EPS = 1e-4;
// extrude a shape (shape x = device x, shape y = −z) between y0 and y0 + h; bt: bevel depth, bs: how far the bevel
// grows the outline (outlines below are already shrunk by bs) — a quarter-ellipse profile, smooth normals
function puff(shape, h, bt, bs, y0, cx = 0, cz = 0) {
  bt = Math.min(bt, h / 2 - EPS);
  // the outline as points without (near-)duplicates: a repeated point (the closing point of an ellipse or arc
  // path) gives the bevel a zero-length edge and its offset shoots out as a thin fin
  const pts = [], tol = m(0.02);
  for (const p of shape.extractPoints(seg(28, 8)).shape) if (!pts.length || p.distanceTo(pts.at(-1)) > tol) pts.push(p);
  while (pts.length > 3 && pts[0].distanceTo(pts.at(-1)) <= tol) pts.pop();
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: Math.max(EPS, h - 2 * bt), bevelEnabled: true, bevelThickness: bt,
    bevelSize: bs, bevelSegments: seg(5, 2) });
  g.translate(0, 0, y0 + bt).rotateX(-Math.PI / 2).translate(cx, 0, cz);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const s = mergeVertices(g, 1e-5); g.dispose();
  s.computeVertexNormals();
  return s;
}
// ellipse (photo px centre and radii), rot: tilt in the photo (rad, clockwise); depth in mm
function ell(cx, cy, rx, ry, { h, bt, bs, y0, rot = 0 }) {
  const sh = new THREE.Shape(), b = m(bs);
  sh.absellipse(0, 0, Math.max(EPS, PX(rx) - b), Math.max(EPS, PX(ry) - b), 0, Math.PI * 2, false, -rot);
  return puff(sh, m(h), m(bt), b, m(y0), X(cx), Z(cy));
}
// rounded rectangle x0…x1 × y0…y1 (photo px), corner radius r px (one or [tl, tr, br, bl])
function rr(x0, y0, x1, y1, r, { h, bt, bs, y0: d0 }) {
  const b = m(bs), rs = [r].flat().map(v => Math.max(EPS * 2, PX(v) - b));
  const sh = planRect(PX(x1 - x0) - 2 * b, PX(y1 - y0) - 2 * b, rs.length === 4 ? rs : [rs[0], rs[0], rs[0], rs[0]]);
  return puff(sh, m(h), m(bt), b, m(d0), X((x0 + x1) / 2), Z((y0 + y1) / 2));
}
// smooth closed outline through photo points (already drawn inside the final outline by ~bs)
function blob(pts, { h, bt, bs, y0 }) {
  const sh = new THREE.Shape(); sh.moveTo(X(pts[0][0]), SY(pts[0][1]));
  sh.splineThru([...pts.slice(1), pts[0]].map(([x, y]) => new THREE.Vector2(X(x), SY(y))));
  return puff(sh, m(h), m(bt), m(bs), m(y0));
}

/* ---------------- the skin: painted in photo pixels, also a roughness map ---------------- */
const U0 = 260, V0 = 60, UW = 590, VH = 910;        // canvas window over the photo
const EAR_R = [[611, 168], [640, 118], [672, 86], [692, 104], [690, 160], [676, 205], [656, 236], [630, 222]];
const EAR_L = [[440, 160], [470, 175], [468, 222], [440, 282], [412, 300], [395, 270], [398, 208], [412, 172]];
function boneOutline(g) {
  g.beginPath();
  g.roundRect(352, 788, 400, 98, 12);
  for (const [x, y, r] of [[350, 805, 30], [350, 867, 30], [742, 805, 28], [742, 867, 28]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
}
function drawSkin(g, rough) {
  // colour (photo #b9b89c on #dedfe2 paper, lifted for the darker hall) or roughness (grey = roughness)
  const C = rough
    ? { base: '#b4b4b4', black: '#c0c0c0', red: '#909090', bone: '#a6a6a6', line: '#b0b0b0', dark: '#808080', frame: '#909090' }
    : { base: '#c8c6a9', black: '#151715', red: '#b80f12', bone: '#d8d5ab', line: 'rgba(30,32,26,0.92)', dark: '#0d0f0d', frame: '#a9a894' };
  g.translate(-U0, -V0);
  g.fillStyle = C.base; g.fillRect(U0, V0, UW, VH);
  if (!rough) { // moulded speckle + soft shade in the creases
    for (let i = 0; i < 9000; i++) {
      const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(70,66,50,${0.05 + v * 0.06})` : `rgba(255,255,240,${0.04 + (v - 0.5) * 0.08})`;
      g.fillRect(U0 + Math.random() * UW, V0 + Math.random() * VH, 1.6, 1.6);
    }
    g.strokeStyle = 'rgba(80,76,58,0.35)'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(425, 508); g.bezierCurveTo(500, 525, 610, 525, 690, 505); g.stroke();   // chin over the chest
    g.beginPath(); g.moveTo(400, 600); g.lineTo(396, 930); g.moveTo(724, 585); g.lineTo(728, 925); g.stroke(); // haunches
    g.lineWidth = 4; g.beginPath(); g.moveTo(470, 222); g.bezierCurveTo(462, 250, 446, 280, 420, 298); g.stroke(); // under the ear
  }
  // black right ear with paint wear
  g.fillStyle = C.black; g.beginPath(); EAR_R.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.lineWidth = 26; g.lineJoin = 'round'; g.strokeStyle = C.black; g.fill(); g.stroke();
  if (!rough) { g.strokeStyle = 'rgba(220,220,205,0.35)'; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const x = 625 + Math.random() * 55, y = 110 + Math.random() * 120; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 + Math.random() * 6, y + 2 + Math.random() * 8); g.stroke(); } }
  // face: brows, eye mask lines, pupils
  g.strokeStyle = C.line; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(495, 197); g.quadraticCurveTo(512, 182, 532, 192); g.stroke();
  g.beginPath(); g.moveTo(568, 190); g.quadraticCurveTo(588, 184, 600, 200); g.stroke();
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(520, 214); g.bezierCurveTo(500, 225, 498, 280, 516, 300); g.stroke();
  g.beginPath(); g.moveTo(548, 226); g.bezierCurveTo(552, 214, 560, 212, 566, 214); g.stroke();
  g.beginPath(); g.moveTo(586, 214); g.bezierCurveTo(604, 228, 604, 280, 590, 300); g.stroke();
  g.fillStyle = C.dark;
  g.beginPath(); g.ellipse(534, 255, 10, 15, 0, 0, Math.PI * 2); g.ellipse(565, 255, 10, 15, 0, 0, Math.PI * 2); g.fill();
  if (!rough) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(531, 248, 2.6, 0, 7); g.arc(562, 248, 2.6, 0, 7); g.fill(); }
  // nose, whisker dots, mouth
  g.fillStyle = C.black; g.beginPath(); g.ellipse(546, 343, 52, 24, 0, 0, Math.PI * 2); g.fill();
  if (!rough) { g.fillStyle = 'rgba(210,210,200,0.6)'; g.beginPath(); g.ellipse(565, 334, 12, 4, -0.2, 0, 7); g.fill(); }
  g.fillStyle = rough ? C.base : 'rgba(60,58,44,0.55)';
  for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.beginPath(); g.arc(548 + sx * (48 + c * 15 + r * 4), 372 + r * 13 - c * 2, 2.4, 0, 7); g.fill(); }
  g.strokeStyle = C.line; g.lineWidth = 5;
  g.beginPath(); g.moveTo(452, 398); g.bezierCurveTo(480, 428, 520, 430, 548, 418); g.bezierCurveTo(580, 430, 625, 425, 648, 396); g.stroke();
  // tongue
  g.fillStyle = C.red; g.beginPath(); g.ellipse(531, 462, 37, 35, 0.15, 0, Math.PI * 2); g.fill();
  if (!rough) { g.strokeStyle = 'rgba(90,0,0,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(533, 432); g.lineTo(531, 470); g.stroke();
    g.fillStyle = 'rgba(255,190,180,0.5)'; g.beginPath(); g.ellipse(515, 448, 9, 5, -0.4, 0, 7); g.fill(); }
  // LCD frame
  g.fillStyle = C.frame; g.beginPath(); g.roundRect(398, 543, 302, 230, 10); g.fill();
  g.fillStyle = C.dark; g.fillRect(408, 553, 282, 212);
  // bone, its slot, button wells
  g.fillStyle = C.bone; boneOutline(g); g.fill();
  g.fillStyle = C.dark;
  for (const x of [398, 500, 600]) { g.beginPath(); g.roundRect(x - 34, 822, 68, 38, 19); g.fill(); }
  g.beginPath(); g.roundRect(668, 820, 64, 38, 19); g.fill();
  if (!rough) { g.strokeStyle = 'rgba(150,140,60,0.8)'; g.lineWidth = 3; g.beginPath(); g.roundRect(678, 826, 44, 26, 13); g.stroke(); }
  // paws: two black, the white middle one with toe grooves
  g.fillStyle = C.black; g.beginPath(); g.roundRect(412, 872, 146, 82, 24); g.roundRect(686, 880, 86, 70, 22); g.fill();
  if (!rough) { g.fillStyle = 'rgba(230,230,220,0.75)'; for (const [x, y] of [[425, 935], [470, 942], [515, 930], [740, 935], [700, 940]]) g.fillRect(x, y, 6, 4); }
  g.strokeStyle = C.line; g.lineWidth = 4;
  for (const x of [452, 498, 715, 742]) { g.beginPath(); g.moveTo(x, 905); g.lineTo(x, 950); g.stroke(); }
  g.strokeStyle = rough ? C.line : 'rgba(80,76,58,0.7)';
  for (const x of [590, 622, 654]) { g.beginPath(); g.moveTo(x, 908); g.lineTo(x, 948); g.stroke(); }
  g.beginPath(); g.moveTo(560, 905); g.lineTo(590, 925); g.moveTo(680, 905); g.lineTo(654, 925); g.stroke();
}

/* ---------------- the pet: 40 × 30 dot LCD ---------------- */
const SPR = {
  dog0: ['..##......##', '.#..#....#..#', '.#...####...#', '..#........#', '..#.#....#.#', '..#........#', '...#..##..#', '....#....#', '...#.####.#', '..#.......#', '..#.##.##.#', '..##..#..##'],
  dog1: ['..##......##', '.#..#....#..#', '.#...####...#', '..#........#', '..#.#....#.#', '..#........#', '...#..##..#', '....#....#', '...#.####.#', '..#.......#', '..#.##.##.#', '...##..##..'],
  happy: ['..##......##', '.#..#....#..#', '.#...####...#', '..#........#', '..#.#....#.#', '..#.######.#', '...#.#..#.#', '....#....#', '...#.####.#', '..#.......#', '..#.##.##.#', '..##..#..##'],
  sad: ['..##......##', '.##.#....#.##', '##...####...##', '..#........#', '..#.##..##.#', '..#........#', '...#..##..#', '....#.##.#', '...#.####.#', '..#.......#', '..#.##.##.#', '..##..#..##'],
  bone: ['##....##', '########', '.######.', '########', '##....##'],
  bone2: ['##..', '####', '.###', '####', '##..'],
  ball: ['.##.', '####', '####', '.##.'],
  poop: ['...#...', '..###..', '.#####.', '#######'],
  heart: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  hollow: ['.#.#.', '#.#.#', '#...#', '.#.#.', '..#..'],
  food: ['.##..', '####.', '#####', '.###.', '..#..'], play: ['.###.', '#.#.#', '#####', '#.#.#', '.###.'],
  clean: ['....#', '...#.', '..#..', '###..', '###..'], stat: ['#....', '#..#.', '#.##.', '####.', '#####'],
  bang: ['.#.', '.#.', '.#.', '...', '.#.'],
};
const ICONS = ['food', 'play', 'clean', 'stat'];
class Pet {
  constructor() { this.on = false; }
  power(on) {
    this.on = on; this.t = 0; this.x = 14; this.dir = 1; this.sel = -1; this.act = null;
    if (on && this.hunger === undefined) { this.hunger = 2; this.joy = 2; this.poop = 1; this.age = 0; }
  }
  button(b) { // true when the LCD changed
    if (this.act) { if (b === 'C') this.act = null; return true; }
    if (b === 'A') { this.sel = (this.sel + 1) % ICONS.length; return true; }
    if (b === 'C') { this.sel = -1; return true; }
    if (b === 'B' && this.sel >= 0) {
      const k = ICONS[this.sel];
      if (k === 'food') this.hunger = Math.min(4, this.hunger + 1);
      if (k === 'play') this.joy = Math.min(4, this.joy + 1);
      this.act = { k, t: 0 }; return true;
    }
    return false;
  }
  update(dt) {
    this.t += dt; this.age += dt;
    if (this.age > 25) { this.age = 0; this.hunger = Math.max(0, this.hunger - 1); if (Math.random() < 0.6) this.poop = Math.min(2, this.poop + 1); else this.joy = Math.max(0, this.joy - 1); }
    if (this.act) {
      this.act.t += dt;
      if (this.act.k === 'clean' && this.act.t > 1.6) this.poop = 0;
      if (this.act.t > (this.act.k === 'stat' ? 3 : 2.4)) this.act = null;
      return;
    }
    if (Math.floor(this.t * 2) !== this.step) { // one step every half second
      this.step = Math.floor(this.t * 2);
      if (Math.random() < 0.25) this.dir = -this.dir;
      this.x = Math.max(2, Math.min(26 - this.poop * 6, this.x + this.dir * 2));
    }
  }
  dots() { // 40 × 30 on/off
    const d = Array.from({ length: 30 }, () => new Uint8Array(40)), t = this.t;
    const put = (name, ox, oy, flip = false) => SPR[name].forEach((row, y) => [...row].forEach((c, x) => {
      const xx = ox + (flip ? row.length - 1 - x : x), yy = oy + y;
      if (c === '#' && xx >= 0 && xx < 40 && yy >= 0 && yy < 30) d[yy][xx] = 1;
    }));
    ICONS.forEach((k, i) => { if (this.sel !== i || Math.floor(t * 4) % 2) put(k, 2 + i * 10, 0); });
    if (this.sel >= 0) for (let x = 1 + this.sel * 10; x < 8 + this.sel * 10; x++) d[6][x] = 1;
    for (let x = 0; x < 40; x++) d[29][x] = 1;            // floor
    const a = this.act;
    if (a?.k === 'stat') {
      for (let i = 0; i < 4; i++) { put(i < this.hunger ? 'heart' : 'hollow', 4 + i * 8, 10); put(i < this.joy ? 'heart' : 'hollow', 4 + i * 8, 19); }
      return d;
    }
    if (a?.k === 'food') {
      const n = Math.floor(a.t / 0.6); put('dog' + (Math.floor(a.t * 4) % 2), 6, 16);
      if (n === 0) put('bone', 22, 23); else if (n < 3) put('bone2', 22, 23);
      if (n >= 3) put('heart', 22, 10);
      return d;
    }
    if (a?.k === 'play') {
      const ph = (a.t * 2.5) % 1, hgt = Math.round(Math.sin(ph * Math.PI) * 7);
      put('happy', 8, 16 - hgt); put('ball', 28, 4 + Math.round(Math.abs(Math.cos(a.t * 5)) * 20));
      return d;
    }
    const mood = this.hunger === 0 || this.poop > 1 ? 'sad' : 'dog' + (Math.floor(t * 2) % 2);
    put(mood, this.x, 16, this.dir < 0);
    for (let i = 0; i < this.poop; i++) put('poop', 39 - 7 - i * 7, 25);
    if (this.hunger === 0 && Math.floor(t * 2) % 2) put('bang', 36, 9);
    if (a?.k === 'clean') { const wx = Math.round(40 - a.t * 25); for (let y = 8; y < 29; y++) for (let x = Math.max(0, wx); x < Math.min(40, wx + 2); x++) d[y][x] = 1; }
    return d;
  }
}
function drawLCD(g, w, h, pet) {
  g.fillStyle = '#9aa48c'; g.fillRect(0, 0, w, h);
  const d = pet.dots(), cw = w / 40, ch = h / 30;
  for (let y = 0; y < 30; y++) for (let x = 0; x < 40; x++) {
    g.fillStyle = d[y][x] ? '#1c231c' : 'rgba(28,35,28,0.06)';
    g.fillRect(x * cw + 0.4, y * ch + 0.4, cw - 0.8, ch - 0.8);
  }
}

function makeTamagotchi() {
  const root = new THREE.Group();
  const TOPY = pedestal(root, { w: 3.6, d: 3.0 });
  const W = PX(552), L = PX(870);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 1.22, fz: 0.75, lip: 0.1 });

  // ---- the figure: one merged mesh of puffs (depths in mm from the back, y = out of the face) ----
  const parts = [
    rr(282, 585, 422, 948, [62, 62, 20, 20], { h: 15, bt: 6, bs: 4, y0: 0 }),        // left haunch
    rr(716, 570, 824, 935, [52, 52, 20, 20], { h: 15, bt: 6, bs: 4, y0: 0 }),        // right haunch
    rr(362, 500, 742, 915, [58, 58, 24, 24], { h: 18, bt: 4, bs: 2, y0: 0 }),        // chest with the LCD
    ell(552, 503, 142, 36, { h: 21, bt: 6, bs: 2.5, y0: 2 }),                         // neck under the chin
    ell(546, 252, 108, 112, { h: 24, bt: 9, bs: 6, y0: 2 }),                           // skull
    ell(552, 428, 142, 92, { h: 27, bt: 10, bs: 7, y0: 3 }),                           // jowls
    ell(551, 378, 110, 50, { h: 18, bt: 6, bs: 3.5, y0: 20 }),                         // snout pad
    ell(546, 343, 50, 23, { h: 8, bt: 3.5, bs: 1.8, y0: 31 }),                         // nose
    ell(531, 462, 39, 37, { h: 11, bt: 5, bs: 3.4, y0: 19, rot: 0.15 }),                 // tongue
    blob(EAR_L.map(([x, y]) => [x + (552 - x) * 0.04, y + 6]), { h: 11, bt: 4, bs: 1.2, y0: 12 }),
    blob(EAR_R, { h: 9, bt: 3.5, bs: 1.2, y0: 7 }),
    rr(352, 788, 752, 886, 12, { h: 6, bt: 2.2, bs: 1, y0: 16 }),                    // bone: shaft …
    ...[[350, 805, 30], [350, 867, 30], [742, 805, 28], [742, 867, 28]].map(([x, y, r]) => ell(x, y, r, r, { h: 6, bt: 2.2, bs: 1, y0: 16 })),
    rr(412, 872, 558, 954, 24, { h: 11, bt: 4, bs: 2, y0: 9 }),                       // paws
    rr(552, 882, 690, 954, 24, { h: 10, bt: 4, bs: 2, y0: 9 }),
    rr(686, 880, 772, 950, 22, { h: 11, bt: 4, bs: 2, y0: 9 }),
  ];
  const geo = mergeGeometries(parts); parts.forEach(p => p.dispose());
  { // planar UVs from the front: photo pixels of the skin canvas
    const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i) / PX(1) + 552, py = p.getZ(i) / PX(1) + 950;
      uv[i * 2] = (px - U0) / UW; uv[i * 2 + 1] = 1 - (py - V0) / VH;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  const tw = 590, th = 910;
  const skin = new THREE.MeshStandardMaterial({ map: canvasTex(tw, th, (g) => drawSkin(g, false)),
    roughnessMap: canvasTex(tw, th, (g) => drawSkin(g, true)), roughness: 1, envMapIntensity: 0.55 });
  dev.add(shadowed(new THREE.Mesh(geo, skin)));

  // ---- LCD in the chest (off: the dark teal of the photo) ----
  const pet = new Pet();
  const scr = new Screen(PX(278), PX(208), { res: [160, 120], pixel: true, fps: 8, offColor: 0x0b211c, draw: (g, w, h) => drawLCD(g, w, h, pet) });
  reflectiveLCD(scr);
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, X(549), m(18.05), Z(659), dev);

  // ---- buttons A B C: grey pills in wells on the bone ----
  const keys = [['A', 398], ['B', 500], ['C', 600]].map(([name, x]) => ({ name, x: X(x), z: Z(840), w: PX(60), d: PX(32), h: m(2.6), r: PX(16), bev: m(0.7),
    color: '#6b6f6c', paint: (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }));
  const pad = keyPad(keys, { cols: 3, cw: 64, ch: 40, depth: m(1.2), roughness: 0.4, envMapIntensity: 0.6, shade: 0.1 });
  pad.mesh.position.y = m(21.2); dev.add(pad.mesh);

  root.add(contactShadows([[0, 0.004, 0.1, 4.1, 3.5], [0, TOPY + 0.003, (0.75 + back.z) / 2, W * 1.15, 0.75 - back.z + 0.5]]));

  // ---- interaction ----
  let powered = false, gest = null;
  const beep = (f, d = 0.06) => { try { const ac = beep.ac ||= new AudioContext(), o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime;
    o.type = 'square'; o.frequency.value = f; gn.gain.setValueAtTime(0.03, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + d + 0.01); } catch { /* no audio */ } };
  const press = (name, down) => {
    const i = pad.byName.get(name); if (i === undefined) return;
    pad.press(i, down);
    if (down && powered && pet.button(name)) beep(name === 'B' ? 1320 : 1760);
  };
  const KEYMAP = { ArrowLeft: 'A', KeyA: 'A', ArrowDown: 'B', Enter: 'B', Space: 'B', KeyB: 'B', ArrowRight: 'C', KeyC: 'C', Escape: 'C' };
  return {
    group: root, screens: [scr],
    view: { y: 2.5, dist: 10.8 },
    hint: 'Any button powers it on · A picks an icon, B does it, C goes back',
    keys: [['A · ←', 'next icon'], ['B · Enter', 'feed / play / clean / status'], ['C · →', 'back']],
    onPower(on) { powered = on; pet.power(on); if (on) beep(2093, 0.15); },
    tick(now, dt) {
      if (powered) pet.update(Math.min(dt, 0.1));
      return pad.tick(dt);
    },
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit || hit.object !== pad.mesh) return false;
        const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
        if (i < 0) return false;
        gest = keys[i].name; pad.press(i, true);
        if (!powered) return 'power';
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

MUSEUM.mod['lib/exhibits/tamagotchi.js'] = { default: makeTamagotchi };
})();
