// lib/exhibits/nokia-3310.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'nokia-3310' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// The site calls it a Nokia 3310, but the exhibit photo (docs/exhibits/23-…/photo.webp) shows a Nokia 5110: dark navy
// body with the stub antenna top right, a round earpiece and the power button, a black glossy display window with the
// NOKIA logo, khaki keys (C, the wide Navi key with a blue line, the ▲/▼ rocker, 12 oval dial keys). Modelled after
// the photo. Stands on the handheld easel. It works: a green-backlit 84 × 48 LCD with the idle screen, dialling and Snake.
// Geometry, positions and colours: device-specs/nokia-5110-dark-blue/spec.md (D04) — station table (§05), master
// component table (§06), curves K01/K02/K03, materials M01–M16. Spec frame (mm): X right, Y up (antenna end), Z out of
// the keypad face, origin = centre of the overall box incl. the antenna (body Y −71.35…60.65, Z −15.5…15.5).
const THREE = MUSEUM.mod['three'];
const { plastic, contactShadows, at, shadowed, GROOVE, merged } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pedestal, easel, keyPad, reflectiveLCD } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const S = 3.2 / 100, m = (mm) => mm * S;            // shown 3.2× life size
// spec frame → easel-local frame (face up +y, bottom edge at z = 0, top toward −z, back on y = 0)
const BOT = -71.35, BACK = -15.5, SEAM = -3.0;
const dx = (X) => m(X), dy = (Z) => m(Z - BACK), dz = (Y) => -m(Y - BOT);
// spec §05 station table: [Y, X left, X right, Z front, Z rear]. Above Y 53 the right edge follows the front cover
// (curve K01) instead of the rear shoulder under the antenna, so the cover's top-right corner reads as in the photo.
const ST = [[-71.35, -19.7, 19.34, 7, -11], [-70.01, -20.93, 20.56, 9.5, -13], [-68.25, -22.09, 21.86, 10.6, -13.9],
  [-65.75, -22.79, 22.41, 11.5, -14.5], [-60.74, -23.06, 22.73, 12.1, -14.8], [-51.97, -23.23, 22.97, 12.7, -15],
  [-39.45, -23.32, 23.25, 13.4, -15.3], [-26.93, -23.4, 23.46, 13.8, -15.5], [-14.4, -23.53, 23.46, 14.1, -15.5],
  [-1.88, -23.59, 23.47, 14.4, -15.5], [3.65, -23.62, 23.48, 14.5, -15.5], [10.64, -23.66, 23.48, 14.5, -15.5],
  [21.92, -23.7, 23.8, 14.3, -15.4], [31.93, -23.02, 23.55, 13.8, -15], [40.7, -22.04, 22.56, 11.9, -14.2],
  [48.22, -20.26, 22.53, 8.6, -13.1], [53.22, -17.99, 21.6, 6, -11.9], [56.23, -15.74, 18.8, 4, -10.8],
  [58.23, -12.99, 15.0, 2.4, -9.6], [59.74, -9.55, 10.5, 0.6, -8.2], [60.65, -3.88, 3.0, -2, -6]];
// uniform Catmull-Rom through the stations (per channel; same t → same Y on every channel)
const crv = (i, j) => new THREE.CatmullRomCurve3(ST.map(s => new THREE.Vector3(s[i], s[0], s[j])), false, 'catmullrom', 0.5);
const C_L = crv(1, 3), C_R = crv(2, 4);
const PROF = []; // dense [Y, xl, xr, zf, zr]
for (let i = 0, n = (ST.length - 1) * 8; i <= n; i++) { const a = C_L.getPoint(i / n), b = C_R.getPoint(i / n); PROF.push([a.y, a.x, b.x, a.z, b.z]); }
const zf = (Y) => { // front surface Z at height Y (flat across X)
  for (let i = 1; i < PROF.length; i++) if (Y <= PROF[i][0]) { const p = PROF[i - 1], q = PROF[i], t = (Y - p[0]) / (q[0] - p[0]); return p[3] + t * (q[3] - p[3]); }
  return PROF[PROF.length - 1][3];
};
// a geometry built in spec mm (x = X, y = Y, z = height above the front surface) → draped onto the face, easel frame
function drape(geo, lift = 0) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), h = p.getZ(i); p.setXYZ(i, dx(X), dy(zf(Y) + lift + h), dz(Y)); }
  geo.computeVertexNormals(); return geo;
}
const DEG = Math.PI / 180;

/* ---------------- the phone: 84 × 48 pixels, idle screen, dialling, Snake ---------------- */
class Phone {
  constructor() { this.mode = 'off'; this.hi = 0; }
  power(on, now) { this.mode = on ? 'boot' : 'off'; this.t = 0; this.num = ''; }
  key(k) { // true when the screen changed
    const d = /^[0-9*#]$/.test(k);
    if (this.mode === 'boot') return false;
    if (this.mode === 'idle') {
      if (d) { this.mode = 'dial'; this.num = k; return true; }
      if (k === 'NAVI') { this.mode = 'menu'; this.t = 0; return true; }
      return false;
    }
    if (this.mode === 'dial') {
      if (d) { this.num = (this.num + k).slice(-16); return true; }
      if (k === 'C') { this.num = this.num.slice(0, -1); if (!this.num) this.mode = 'idle'; return true; }
      if (k === 'NAVI') { this.mode = 'call'; this.t = 0; return true; }
      return false;
    }
    if (this.mode === 'call' || this.mode === 'menu') { if (k === 'C') { this.mode = 'idle'; return true; } if (this.mode === 'menu' && k === 'NAVI') { this.snake(); return true; } return false; }
    if (this.mode === 'snake') {
      const dir = { 2: [0, -1], UP: [0, -1], 8: [0, 1], DOWN: [0, 1], 4: [-1, 0], LEFT: [-1, 0], 6: [1, 0], RIGHT: [1, 0] }[k];
      if (dir && (dir[0] !== -this.dir[0] || dir[1] !== -this.dir[1])) { this.want = dir; return false; }
      if (k === 'C') { this.mode = 'idle'; return true; }
      return false;
    }
    if (this.mode === 'over') { if (k === 'NAVI' || k === '5') { this.snake(); return true; } if (k === 'C') { this.mode = 'idle'; return true; } }
    return false;
  }
  snake() {
    this.mode = 'snake'; this.body = [[6, 5], [5, 5], [4, 5], [3, 5]]; this.dir = [1, 0]; this.want = null; this.score = 0; this.acc = 0; this.food();
  }
  food() { do { this.fd = [Math.floor(Math.random() * 20), Math.floor(Math.random() * 10)]; } while (this.body.some(([x, y]) => x === this.fd[0] && y === this.fd[1])); }
  update(dt) {
    this.t += dt;
    if (this.mode === 'boot') { if (this.t > 2) { this.mode = 'idle'; return true; } return false; }
    if (this.mode === 'call') { const k = Math.floor(this.t * 2); if (k !== this.blink) { this.blink = k; return true; } return false; }
    if (this.mode === 'idle') { const mm = new Date().getMinutes(); if (mm !== this.min) { this.min = mm; return true; } return false; }
    if (this.mode !== 'snake') return false;
    this.acc += dt; if (this.acc < 0.16) return false; this.acc = 0;
    if (this.want) { this.dir = this.want; this.want = null; }
    const [hx, hy] = this.body[0], nx = (hx + this.dir[0] + 20) % 20, ny = (hy + this.dir[1] + 10) % 10;
    if (this.body.some(([x, y]) => x === nx && y === ny)) { this.mode = 'over'; this.hi = Math.max(this.hi, this.score); return true; }
    this.body.unshift([nx, ny]);
    if (nx === this.fd[0] && ny === this.fd[1]) { this.score += 7; this.food(); } else this.body.pop();
    return true;
  }
}
// 84 × 48 logical pixels drawn 2× (168 × 96 canvas + margins), dark pixels on the green backlight
function drawLCD(g, w, h, ph) {
  g.fillStyle = '#a3c25e'; g.fillRect(0, 0, w, h);
  const ink = '#1d2a12', P = 2, ox = 0, oy = Math.round((h - 96) / 2);
  g.fillStyle = ink;
  const px = (x, y, ww = 1, hh = 1) => g.fillRect(ox + x * P, oy + y * P, ww * P, hh * P);
  const text = (t, x, y, size = 7, align = 'left', bold = true) => { g.font = `${bold ? 700 : 500} ${size * P}px Arial, sans-serif`; g.textAlign = align; g.textBaseline = 'top'; g.fillText(t, ox + x * P, oy + y * P); };
  const mode = ph.mode;
  if (mode === 'boot') { text('NOKIA', 42, 14, 12, 'center'); text('CONNECTING PEOPLE', 42, 30, 5, 'center', false); return; }
  if (mode === 'snake' || mode === 'over') {
    text(String(ph.score).padStart(4, '0'), 0, 0, 6);
    px(0, 7, 84, 1); px(0, 47, 84, 1); px(0, 7, 1, 41); px(83, 7, 1, 41);
    if (mode === 'over') { text('Game over!', 42, 14, 8, 'center'); text(`Score: ${ph.score}`, 42, 26, 6, 'center', false); text(`Top: ${ph.hi}`, 42, 35, 6, 'center', false); return; }
    for (const [x, y] of ph.body) px(2 + x * 4, 9 + y * 4, 3, 3);
    const [fx, fy] = ph.fd; px(3 + fx * 4, 9 + fy * 4, 1, 1); px(2 + fx * 4, 10 + fy * 4, 3, 1); px(3 + fx * 4, 11 + fy * 4, 1, 1);
    return;
  }
  // status: signal bars left, battery bars right
  for (let i = 0; i < 4; i++) { px(0, 30 - i * 6, 3 + i, 4); px(81 - i, 30 - i * 6, 3 + i, 4); }
  px(1, 38, 1, 6); px(0, 38, 3, 1); px(80, 38, 3, 6); px(81, 37, 1, 1); // antenna and battery icons
  if (mode === 'idle') {
    text('MUSEUM', 42, 6, 8, 'center');
    const d = new Date(); text(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, 42, 18, 7, 'center', false);
    text('Menu', 42, 38, 7, 'center');
  } else if (mode === 'dial') {
    const n = ph.num, size = n.length > 9 ? 8 : 11;
    text(n, 76, 14, size, 'right'); text('Call', 42, 38, 7, 'center');
  } else if (mode === 'call') {
    text('Calling', 42, 6, 8, 'center'); if (ph.blink % 2 === 0) text(ph.num, 42, 20, 7, 'center', false); text('End', 42, 38, 7, 'center');
  } else if (mode === 'menu') {
    text('Games', 42, 4, 8, 'center'); px(14, 16, 56, 12); g.fillStyle = '#a3c25e'; text('1 Snake', 42, 17, 8, 'center'); g.fillStyle = ink;
    text('2 Logic', 42, 29, 7, 'center', false); text('Select', 42, 38, 7, 'center');
  }
}

// body shell between the stations: one part per side of the A/B seam (Z = −3, spec §05.3). Section = rounded rectangle,
// front edge radius 3, rear 6 (spec X1/X2). Built in spec mm, then moved into the easel frame. Ends closed by fans.
function shell(front) {
  const NW = seg(3, 2), NA = seg(6, 3), NL = seg(8, 4);
  const ring = ([, xl, xr, f, zr]) => {
    const w2 = (xr - xl) / 2, pts = [];
    const line = (a, b, n) => { for (let k = 0; k < n; k++) { const t = k / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } };
    const arc = (cx, cz, r, a0, a1, n) => { for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
    if (front) {
      const r = Math.max(0.05, Math.min(3, (f - SEAM) * 0.9, w2 * 0.9));
      line([xr, SEAM], [xr, f - r], NW); arc(xr - r, f - r, r, 0, Math.PI / 2, NA);
      line([xr - r, f], [xl + r, f], NL); arc(xl + r, f - r, r, Math.PI / 2, Math.PI, NA); line([xl, f - r], [xl, SEAM], NW);
      pts.push([xl, SEAM]);
    } else {
      const r = Math.max(0.05, Math.min(6, (SEAM - zr) * 0.9, w2 * 0.9));
      line([xl, SEAM], [xl, zr + r], NW); arc(xl + r, zr + r, r, Math.PI, Math.PI * 1.5, NA);
      line([xl + r, zr], [xr - r, zr], NL); arc(xr - r, zr + r, r, Math.PI * 1.5, Math.PI * 2, NA); line([xr, zr + r], [xr, SEAM], NW);
      pts.push([xr, SEAM]);
    }
    return pts;
  };
  const rings = PROF.map(ring), P = rings[0].length, pos = [], idx = [], ctr = [];
  PROF.forEach((r, i) => rings[i].forEach(([X, Z]) => pos.push(X, r[0], Z)));
  const tri = (a, b, c, o) => { // keep the triangle facing away from o (spec-frame point inside the body)
    const v = (k) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
    const A = v(a), n = v(b).sub(A).cross(v(c).sub(A)), g = A.add(v(b)).add(v(c)).divideScalar(3).sub(o);
    idx.push(...(n.dot(g) >= 0 ? [a, b, c] : [a, c, b]));
  };
  for (let i = 0; i < PROF.length - 1; i++) {
    const r = PROF[i], o = new THREE.Vector3((r[1] + r[2]) / 2, r[0], (r[3] + r[4]) / 2);
    for (let j = 0; j < P - 1; j++) { const a = i * P + j, b = a + P; tri(a, b, a + 1, o); tri(b, b + 1, a + 1, o); }
  }
  const mid = new THREE.Vector3(0, -5.35, 0);
  for (const i of [0, PROF.length - 1]) { // end caps: own vertices (flat shading), fan from the ring's centroid
    const base = pos.length / 3, c = rings[i].reduce((s, [X, Z]) => [s[0] + X / P, s[1] + Z / P], [0, 0]);
    rings[i].forEach(([X, Z]) => pos.push(X, PROF[i][0], Z)); pos.push(c[0], PROF[i][0], c[1]);
    for (let j = 0; j < P; j++) tri(base + j, base + (j + 1) % P, base + P, mid);
  }
  const uv = [];
  for (let k = 0; k < pos.length; k += 3) { uv.push(pos[k] / 24, pos[k + 1] / 24); const X = pos[k], Y = pos[k + 1], Z = pos[k + 2]; pos[k] = dx(X); pos[k + 1] = dy(Z); pos[k + 2] = dz(Y); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// a cap/inlay shape (spec mm, y = toward the device top) extruded h mm with a bev mm rounded edge → easel frame, base at y 0
const capGeo = (shape, h, bev = 0.4) => new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: seg(14, 6) })
  .translate(0, 0, bev).rotateX(-Math.PI / 2).scale(S, S, S);
const ellipse = (rx, ry) => new THREE.Shape().absellipse(0, 0, rx, ry, 0, Math.PI * 2, false);
function roundPoly(pts, r) { // closed polygon with rounded corners (quadratic)
  const s = new THREE.Shape(), n = pts.length, P = (i) => pts[(i + n) % n];
  const towards = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
  for (let i = 0; i < n; i++) {
    const a = towards(P(i), P(i - 1), r), b = towards(P(i), P(i + 1), r);
    i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]); s.quadraticCurveTo(P(i)[0], P(i)[1], b[0], b[1]);
  }
  s.closePath(); return s;
}
// a lathe (profile [r, y] in mm, axis = y) tilted back with the earpiece slope (spec: rot X −25°), base on the face at (X, Y)
const onSlope = (geo, X, Y, tilt = -25) => geo.scale(S, S, S).rotateX(tilt * DEG).translate(dx(X), dy(zf(Y)), dz(Y));
const lathe = (prof, n = 28) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg(n, 12));

function makeNokia() {
  const root = new THREE.Group();
  // spec §08/§09 albedos (M01 #1E2E42 navy cover, M02 rear #1C1C1F, M06 lens #060709, M09 antenna #25272B, M13 dome
  // #1F3046, M10 power key #2B282B). The hall's bright environment lifts dark plastic toward grey → low envMapIntensity.
  const body = plastic(0x1b2b42, 0.55, { envMapIntensity: 0.18 }), rear = plastic(0x1c1c1f, 0.65, { envMapIntensity: 0.3 });
  const glossy = plastic(0x060709, 0.22, { envMapIntensity: 0.45 }), earMat = plastic(0x1b2b42, 0.42, { envMapIntensity: 0.15 });
  const dark = plastic(0x2b282b, 0.55, { envMapIntensity: 0.3 }), antMat = plastic(0x25272b, 0.7, { envMapIntensity: 0.4 });

  const TOPY = pedestal(root, { w: 3.6, d: 3.4 });
  const W = m(47.5), L = m(132);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 1.0, fz: 0.95 });

  // body: navy front cover (A-cover) wrapping the sides down to the seam, black rear chassis + battery behind it
  dev.add(shadowed(new THREE.Mesh(shell(true), body)));
  dev.add(shadowed(new THREE.Mesh(shell(false), rear)));
  // stub antenna (C04): Ø7.8 → Ø6.6, rounded tip, on the right shoulder behind the cover; 8.6 mm of it inside the body
  const ant = lathe([[0, 0], [3.9, 0], [3.9, 8.6], [3.6, 14], [3.3, 16], [2.8, 17.6], [1.8, 18.7], [0, 19.3]], 20)
    .scale(S, S, S).rotateX(-Math.PI / 2).translate(dx(18.4), dy(-4.5), dz(52.05));
  dev.add(shadowed(new THREE.Mesh(ant, antMat)));
  // earpiece dome (C08) Ø20.5 rising 1 mm, and the power key (C10 ring Ø8.7/6.0, C11 button Ø5.6) on the 25° slope
  // no shadows on the shallow dome: the antenna's shadow and self-shadowing left a dark blotch on it
  dev.add(new THREE.Mesh(onSlope(lathe([[0, 1.0], [5, 0.95], [9, 0.6], [10.25, 0.2], [10.25, -0.4]], 36), -2.24, 46.09), earMat));
  dev.add(new THREE.Mesh(onSlope(lathe([[3.0, -0.3], [3.0, 0.6], [4.0, 0.6], [4.35, 0.3], [4.35, -0.3]]), 13.62, 47.59), dark));
  dev.add(new THREE.Mesh(onSlope(lathe([[0, 1.25], [2.5, 1.25], [2.8, 0.95], [2.8, -0.3]], 20), 13.62, 47.59), dark));
  // rocker stud between the arrows (C17): spherical cap Ø4, 0.5 high
  const stud = new THREE.SphereGeometry(4.25, seg(16, 8), seg(4, 2), 0, Math.PI * 2, 0, 0.49).translate(0, 0.5 - 4.25, 0);
  dev.add(new THREE.Mesh(stud.scale(S, S, S).translate(dx(16.37), dy(zf(-11.9)), dz(-11.9)), earMat));

  // display window lens (C05, curve K02): glossy black, nearly full width, top edge rising to the right, draped on the face
  const K02 = [[-21.73, 30.06], [-12, 32.2], [0, 33.7], [10, 34.6], [18.6, 35.07], [20.5, 34], [20.53, 0.63], [19.5, -0.3],
    [10, -1.7], [0.06, -2.38], [-10, -1.7], [-20.7, -0.3], [-21.73, 0.63], [-21.73, 28.5]];
  const lensShape = new THREE.Shape(new THREE.CatmullRomCurve3(K02.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal')
    .getSpacedPoints(seg(64, 24)).map(v => new THREE.Vector2(v.x, v.y)));
  // the lens is almost flat (≤ 3° along Y): one normal for its whole top, else the long thin cap triangles light up as facets
  const lens = drape(new THREE.ExtrudeGeometry(lensShape, { depth: 0.4, bevelEnabled: false, curveSegments: 1 }), 0.05), ln = lens.attributes.normal;
  for (let i = 0; i < ln.count; i++) if (Math.abs(ln.getY(i)) > 0.5) ln.setXYZ(i, 0, Math.sign(ln.getY(i)), 0);
  dev.add(new THREE.Mesh(lens, glossy));
  // LCD (C06): 29.7 × 21.5 mm viewing area centred (0.58, 12.9), flat just above the lens
  const ph = new Phone();
  const scr = new Screen(m(29.7), m(21.5), { res: [168, 122], pixel: true, fps: 1, offColor: 0x2f3d36, draw: (g, w, h) => drawLCD(g, w, h, ph) });
  reflectiveLCD(scr);
  scr.mesh.rotation.x = -Math.PI / 2;
  let lz = -1e9; for (let Y = 2.15; Y <= 23.65; Y += 0.5) lz = Math.max(lz, zf(Y));
  at(scr.mesh, dx(0.58), dy(lz + 0.47), dz(12.9), dev);

  // keys (spec §06 C12–C29): beige caps 2 mm thick, 1.2 mm above the cover; legends dark (digit large, letters small)
  const keys = [], ink = '#2b2416', KC = '#968c6c';
  const digit = (d, sub, subFirst) => (g, w, h) => {
    g.fillStyle = ink; g.textBaseline = 'middle';
    const big = `italic 700 ${h * 0.62}px Arial, sans-serif`, small = `italic 600 ${h * 0.32}px Arial, sans-serif`;
    g.font = big; const dw = g.measureText(d).width; g.font = small; const sw = g.measureText(sub).width;
    let x = (w - dw - sw - 2) / 2;
    if (subFirst) { g.fillText(sub, x, h * 0.58); g.font = big; g.fillText(d, x + sw + 2, h * 0.55); return; }
    g.font = big; g.fillText(d, x, h * 0.55); g.font = small; g.fillText(sub, x + dw + 2, h * 0.6);
  };
  const key = (name, X, Y, w, d, shape, paint, rot = 0) => keys.push({ name, x: dx(X), z: dz(Y), y: dy(zf(Y) + 1.2 - 2.0), w: m(w), d: m(d), rot: rot * DEG, color: KC, paint, make: () => capGeo(shape, 2.0) });
  const COLS = [-13.57, 0.22, 13.8], ROWS = [-26.02, -34.97, -44.11];
  const DIAL = [['1', 'oo'], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz']];
  DIAL.forEach(([d, sub], i) => key(d, COLS[i % 3], ROWS[Math.floor(i / 3)], 10.8, 6.8, ellipse(5.0, 3.0), digit(d, sub)));
  key('*', -13.49, -54.05, 8.4, 6.0, ellipse(3.8, 2.6), digit('*', '+'));
  key('0', 0.48, -53.32, 10.8, 6.8, ellipse(5.0, 3.0), digit('0', '⌴'));
  key('#', 13.67, -54.05, 8.4, 6.0, ellipse(3.8, 2.6), digit('#', '⇧', true));
  key('C', -12.11, -7.84, 8.6, 6.6, ellipse(3.9, 2.9), (g, w, h) => { g.fillStyle = ink; g.font = `700 ${h * 0.6}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', w / 2, h * 0.55); }, -20);
  key('NAVI', 0.24, -8.64, 12.5, 9.0, roundPoly([[-5.85, 4.1], [-4.85, -4.1], [4.85, -4.1], [5.85, 4.1]], 1.6),
    (g, w, h) => { g.fillStyle = '#2e86d0'; g.fillRect(w * 0.23, h * 0.39, w * 0.54, h * 0.07); });
  const arrow = (up) => (g, w, h) => { g.strokeStyle = ink; g.lineWidth = h * 0.08; g.beginPath(); const y0 = up ? h * 0.66 : h * 0.34, y1 = up ? h * 0.42 : h * 0.58; g.moveTo(w * 0.35, y0); g.lineTo(w / 2, y1); g.lineTo(w * 0.65, y0); g.stroke(); };
  // ▲/▼ (C15/C16): rounded wedges whose tips point at the rocker stud (traced from the exhibit photo, mm from the key centre)
  key('UP', 15.33, -6.56, 7.3, 6.0, roundPoly([[-4.3, 0.6], [2.6, 2.6], [1.1, -2.9]], 1.1), arrow(true));
  key('DOWN', 12.83, -16.71, 6.9, 6.4, roundPoly([[1.8, 2.8], [-3.9, 1.3], [2.6, -3.1]], 1.1), arrow(false));
  const pad = keyPad(keys, { cols: 4, cw: 128, ch: 80, depth: m(0.5), roughness: 0.45, envMapIntensity: 0.3, shade: 0.15 });
  dev.add(pad.mesh);

  // small dark details in one mesh: chin recess rim (C30, K03), paired side slots (C31/C32)
  const darks = [];
  const chin = ellipse(16.55, 3.9); chin.holes.push(new THREE.Path().absellipse(0, 0, 15.95, 3.3, 0, Math.PI * 2, true));
  darks.push(drape(new THREE.ShapeGeometry(chin, seg(24, 10)).translate(0, -65.65, 0), 0.02));
  const well = new THREE.Shape().absarc(0, 0, 9.4, 1.75, 4.55, false); well.absarc(0, 0, 8.9, 4.55, 1.75, true); // rocker well rim, left half
  darks.push(drape(new THREE.ShapeGeometry(well, seg(16, 8)).translate(16.37, -11.9, 0), 0.02));
  // earpiece holes (C09): centre Ø1.2 + 6 × Ø0.8 on a 7.5 mm radius (museum photo: the holes sit near the rim), on the dome
  const domeH = (r) => (r <= 5 ? 1.0 - 0.05 * (r / 5) ** 2 : 0.95 - 0.35 * (r - 5) / 4);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI / 2 + (i - 1) * Math.PI / 3, r = i ? 7.5 : 0, hx = Math.cos(a) * r, hy = Math.sin(a) * r;
    darks.push(onSlope(new THREE.CircleGeometry(i ? 0.4 : 0.6, seg(10, 6)).rotateX(-Math.PI / 2).translate(hx, domeH(r) + 0.03, -hy), -2.24, 46.09));
  }
  for (const s of [-1, 1]) for (const Y of [-28.6, -33.4]) darks.push(new THREE.BoxGeometry(m(0.4), m(2.0), m(4.2)).translate(dx(s * 23.25), dy(1.0), dz(Y)));
  dev.add(merged(darks, GROOVE));

  // print: NOKIA on the lens (C07, 15.1 × 2.25 mm, extended sans), power symbol (TX17)
  const A = decalAtlas(320, 64, (g) => {
    g.fillStyle = '#e6e8ea'; g.font = '700 30px Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    const tw = g.measureText('NOKIA').width; g.save(); g.translate(96, 34); g.scale(140 / tw, 1); g.fillText('NOKIA', 0, 0); g.restore();
    g.strokeStyle = '#b0302a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(288, 34, 16, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6); g.stroke();
    g.beginPath(); g.moveTo(288, 12); g.lineTo(288, 32); g.stroke();
  });
  const LW = m(15.1 * 160 / 140);
  dev.add(new THREE.Mesh(A.geo([16, 12, 160, 44], LW, LW * 44 / 160, dx(8.25), dy(zf(29.18) + 0.47), dz(29.18), true), A.mat));
  const up = (h) => new THREE.Vector3(0, m(h), 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -25 * DEG);
  const pp = up(1.27);
  dev.add(new THREE.Mesh(A.geo([256, 0, 64, 64], m(3.6), m(3.6), 0, 0, 0, true).rotateX(-25 * DEG).translate(dx(13.62), dy(zf(47.59)) + pp.y, dz(47.59) + pp.z), A.mat));
  root.add(contactShadows([[0, 0.004, 0.1, 4.1, 3.9], [0, TOPY + 0.003, (0.95 + back.z) / 2, W * 1.3, 0.95 - back.z + 0.4]]));

  // ---- interaction ----
  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(name);
    if (i !== undefined) pad.press(i, down); // ← → have no key of their own (Snake only)
    if (down && powered && ph.key(name)) scr.lastDraw = -1;
  };
  const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'NAVI', Backspace: 'C' };
  return {
    group: root, screens: [scr],
    view: { y: 2.5, dist: 10 },
    hint: 'click the display to power on · Navi key → Menu → Snake · dial with the keys',
    keys: [['0–9 * #', 'dial'], ['Enter', 'Navi key (Menu, Call, Select)'], ['Backspace', 'C'], ['↑ ↓ ← →', 'Snake (also 2 4 6 8)']],
    onPower(on) { powered = on; ph.power(on); },
    tick(now, dt) {
      if (powered) {
        if (ph.update(dt)) scr.lastDraw = -1;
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
      const name = /^[0-9*#]$/.test(e.key) ? e.key : KEYMAP[e.key];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/nokia-3310.js'] = { default: makeNokia };
})();
