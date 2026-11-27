// lib/exhibits/siemens-a55.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'siemens-a55' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Siemens A55 (2003), matched to the curator's photos (straight-on photo: 478 × 874 px, body 105 × 45 mm, 0.15 mm/px):
// a soap-bar body (no flat sides: a superellipse section all round), widest in the upper third and narrowing to the
// bottom. Materials and colours follow siemens_a55_threejs_spec.md (§7–8, the navy / speckled-grey unit): satin navy
// front (rough 0.48) and a more matte navy battery cover (0.68), both with a fine moulding grain and no sparkle; a
// non-metallic speckle-grey frame (P02 + ~5 % dark flecks, bumped) whose side panels widen down to the keypad; a mirror
// chrome egg-shaped ring from the earpiece down under the joystick; pearl plastic oval keys with a light clearcoat and
// black legends; the display under a clear lens; parting seam, raised back boss with the wordmark, top slot, bottom
// connector with two flanking recesses. Stands on the handheld easel. It works: a monochrome 101 × 64 LCD with an
// amber backlight, idle screen, menu, dialling.
const THREE = MUSEUM.mod['three'];
const { plastic, contactShadows, at, shadowed, merged, makeCanvas, GROOVE, rgeo, roundRect } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pedestal, easel, slab, keyPad, reflectiveLCD } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const S = 3.6 / 100, m = (mm) => mm * S;            // shown 3.6× life size
// photo pixels → device-local units: body x 99…397 (centre 247), y 108 (top) … 808 (bottom edge = z 0)
const K = 0.15, X = (px) => m((px - 247) * K), Z = (py) => m((py - 808) * K);
const H = m(21), R = m(8), NE = 2.4;                // thickness, how far the rounding reaches in from the edge, section exponent
// half-width of the body along its length [photo y, px]
const BODY = [[108, 0], [110, 22], [114, 42], [120, 64], [130, 88], [140, 103], [150, 114], [165, 123], [180, 129], [200, 136],
  [230, 143], [260, 147], [300, 149], [350, 149], [400, 148], [450, 146], [500, 143], [550, 141], [600, 140], [650, 139],
  [700, 137], [730, 134], [750, 130], [770, 122], [785, 110], [795, 96], [803, 72], [807, 40], [808, 0]];
// the silver ring: outer and inner edges; wide at the top (above the earpiece) and, below the display, a broad crescent
// (spec 08: X ±17 mm, down to 18.5 mm below the centre) under the soft keys. The joystick (centre py 512, 7.4 × 12.4 mm)
// sits in it: the inner edge follows the key's lower half 0.35 mm out (rx 27 px, rz 43.6 px), as on the reference.
const RX = 1;    // ring half-widths below are from the exhibit photo (mobile-review photos agree: nearly full width)
const RING_OUT = [[126, 0], [128, 30], [134, 62], [145, 86], [160, 100], [190, 113], [230, 122], [280, 128], [330, 129], [380, 127],
  [430, 121], [470, 111], [490, 104], [510, 93], [530, 77], [550, 56], [565, 35], [575, 17], [579, 0]];
const RING_IN = [[150, 0], [152, 30], [157, 58], [166, 78], [190, 97], [230, 111], [280, 119], [330, 121], [380, 119],
  [430, 113], [460, 103], [478, 90], [490, 74], [500, 54], [507, 36], [512, 27], [520, 26.5], [530, 24.6], [540, 20.7],
  [548, 15], [553, 8], [555.6, 0]];

// closed plan outline from half-widths: right side top → bottom, left side back up; n points evenly along it
function outline(rows, n, sx = 1) {
  const pts = rows.map(([py, hw]) => new THREE.Vector3(X(247 + hw * sx), 0, Z(py)));
  for (let i = rows.length - 2; i > 0; i--) pts.push(new THREE.Vector3(X(247 - rows[i][1] * sx), 0, Z(rows[i][0])));
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal').getSpacedPoints(n).slice(0, n);
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// superellipse section of the body edge, θ = 0 (top) … π (bottom): [out from the inset outline, height]; and its normal
const sec = (th) => { const s = Math.max(0, Math.sin(th)), c = Math.cos(th); return [R * s ** (2 / NE), H / 2 + H / 2 * Math.sign(c) * Math.abs(c) ** (2 / NE)]; };
const secN = (th) => {
  const [x, y] = sec(th), yy = y - H / 2;
  const a = (x / R) ** (NE - 1) / R, b = Math.sign(yy) * (Math.abs(yy) / (H / 2)) ** (NE - 1) / (H / 2), l = Math.hypot(a, b) || 1;
  return [a / l, b / l];
};
// flip the winding of an indexed geometry if its first triangle faces against its stored normals
function orient(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, ix = geo.index.array, v = (i) => new THREE.Vector3().fromBufferAttribute(p, i);
  for (let t = 0; t < ix.length; t += 3) {
    const a = v(ix[t]), f = v(ix[t + 1]).sub(a).cross(v(ix[t + 2]).sub(a));
    if (f.lengthSq() < 1e-14) continue;
    if (f.dot(new THREE.Vector3().fromBufferAttribute(n, ix[t])) < 0) for (let k = 0; k < ix.length; k += 3) [ix[k + 1], ix[k + 2]] = [ix[k + 2], ix[k + 1]];
    return geo;
  }
  return geo;
}
const planarUV = (geo, s = m(24)) => { const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / s + p.getY(i) / s * 0.5; uv[i * 2 + 1] = p.getZ(i) / s; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; };

// speckle-grey frame (spec T01/T02): near-white base × P02, dark flecks P05D/P02 ≈ 0.5 in value, 0.15–0.3 mm, ~5 %
// coverage. One UV unit = 24 mm on the body (band / planarUV) → 512 px ≈ 21 px/mm → flecks 3–6 px across.
// Built lazily on the first build.
let speckleTex = null;
function speckleMap() {
  if (speckleTex) return speckleTex;
  const N = 512, c = makeCanvas(N, N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = 244 + Math.random() * 11; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  const fleck = (n, r0, r1, v0, v1) => { for (let i = 0; i < n; i++) {
    const v = v0 + Math.random() * (v1 - v0), x = Math.random() * N, y = Math.random() * N, r = r0 + Math.random() * (r1 - r0);
    g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + Math.random() * 0.4), Math.random() * Math.PI, 0, Math.PI * 2); g.fill();
  } };
  fleck(5200, 0.4, 0.9, 222, 242);  // fine grey dust between the flecks
  fleck(850, 1.2, 2.6, 140, 175);   // the dark flecks, P03 #5E5D58 over P02 #B8B8B2 ≈ 0.51
  speckleTex = new THREE.CanvasTexture(c); speckleTex.colorSpace = THREE.SRGBColorSpace;
  speckleTex.wrapS = speckleTex.wrapT = THREE.RepeatWrapping; speckleTex.anisotropy = 8;
  return speckleTex;
}

// brushed metal: fine horizontal streaks of varying brightness, a few longer scratches; lazily, once
let brushedTex = null;
function brushedMap() {
  if (brushedTex) return brushedTex;
  const N = 256, c = makeCanvas(N, N), g = c.getContext('2d');
  for (let y = 0; y < N; y++) { const v = 215 + Math.random() * 30; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, N, 1); }
  for (let i = 0; i < 500; i++) {
    const v = Math.random() < 0.5 ? 170 : 255, l = 20 + Math.random() * 160, x = Math.random() * N, y = Math.floor(Math.random() * N);
    g.fillStyle = `rgba(${v},${v},${v},${0.15 + Math.random() * 0.25})`; g.fillRect(x, y, l, 1); g.fillRect(x - N, y, l, 1);
  }
  brushedTex = new THREE.CanvasTexture(c); brushedTex.colorSpace = THREE.SRGBColorSpace;
  brushedTex.wrapS = brushedTex.wrapT = THREE.RepeatWrapping; brushedTex.anisotropy = 8;
  return brushedTex;
}

/* ---------------- the phone: idle, menu, dialling ---------------- */
const MENU = ['Messages', 'Phonebook', 'Call records', 'Fun & Games', 'Settings', 'Alarm clock'];
class Phone {
  constructor() { this.mode = 'off'; }
  power(on) { this.mode = on ? 'boot' : 'off'; this.t = 0; this.num = ''; this.sel = 0; }
  key(k) {
    const d = /^[0-9*#]$/.test(k), m = this.mode;
    if (m === 'boot' || m === 'off') return false;
    if (m === 'idle') {
      if (d) { this.mode = 'dial'; this.num = k; return true; }
      if (k === 'SOFTL') { this.mode = 'menu'; this.sel = 0; return true; }
      return false;
    }
    if (m === 'dial') {
      if (d) { this.num = (this.num + k).slice(-15); return true; }
      if (k === 'SOFTR') { this.num = this.num.slice(0, -1); if (!this.num) this.mode = 'idle'; return true; }
      if (k === 'CALL') { this.mode = 'call'; this.t = 0; return true; }
      if (k === 'END') { this.mode = 'idle'; return true; }
      return false;
    }
    if (m === 'call') { if (k === 'END' || k === 'SOFTR') { this.mode = 'idle'; return true; } return false; }
    if (m === 'menu') {
      if (k === 'UP') this.sel = (this.sel + MENU.length - 1) % MENU.length;
      else if (k === 'DOWN') this.sel = (this.sel + 1) % MENU.length;
      else if (k === 'SOFTL' || k === 'NAV') { this.mode = 'item'; }
      else if (k === 'SOFTR' || k === 'END') this.mode = 'idle';
      else return false;
      return true;
    }
    if (m === 'item') { this.mode = k === 'END' ? 'idle' : 'menu'; return true; }
    return false;
  }
  update(dt) {
    this.t += dt;
    if (this.mode === 'boot') { if (this.t > 2) { this.mode = 'idle'; return true; } return false; }
    if (this.mode === 'call') { const k = Math.floor(this.t); if (k !== this.sec) { this.sec = k; return true; } return false; }
    if (this.mode === 'idle') { const mm = new Date().getMinutes(); if (mm !== this.min) { this.min = mm; return true; } return false; }
    return false;
  }
}
// 101 × 64 logical pixels drawn 2×, dark ink P10 #140f0a on the amber backlight P09 #c7994e (press image); soft-key captions on the bottom line
function drawLCD(g, w, h, ph) {
  g.fillStyle = '#c7994e'; g.fillRect(0, 0, w, h);
  const ink = '#140f0a', P = 2;
  g.fillStyle = ink;
  const px = (x, y, ww = 1, hh = 1) => g.fillRect(x * P, y * P, ww * P, hh * P);
  const text = (t, x, y, size = 8, align = 'left', weight = 700) => { g.font = `${weight} ${size * P}px Arial, sans-serif`; g.textAlign = align; g.textBaseline = 'top'; g.fillText(t, x * P, y * P); };
  const soft = (l, r) => { px(0, 53, 101, 1); text(l, 2, 55, 7); text(r, 99, 55, 7, 'right'); };
  if (ph.mode === 'boot') { text('SIEMENS', 50, 18, 13, 'center', 800); text('Be inspired', 50, 36, 7, 'center', 500); return; }
  // status line: signal and battery
  for (let i = 0; i < 5; i++) px(1 + i * 2, 8 - i, 1, 1 + i);
  px(88, 3, 10, 6); g.fillStyle = '#c7994e'; px(89, 4, 8, 4); g.fillStyle = ink; px(90, 5, 6, 2); px(98, 5, 1, 2);
  if (ph.mode === 'idle') {
    text('MUSEUM', 50, 12, 9, 'center');
    const d = new Date();
    text(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, 50, 24, 13, 'center');
    text(`${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getFullYear()).slice(2)}`, 50, 41, 7, 'center', 500);
    soft('Menu', 'Phonebook');
  } else if (ph.mode === 'dial') {
    text(ph.num, 98, 22, ph.num.length > 10 ? 9 : 12, 'right'); soft('Save', '◄ Clear');
  } else if (ph.mode === 'call') {
    text('Calling', 50, 13, 9, 'center'); text(ph.num, 50, 27, 8, 'center', 500);
    const s = ph.sec || 0; text(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, 50, 39, 7, 'center', 500); soft('', 'End');
  } else if (ph.mode === 'menu') {
    text('Menu', 50, 1, 8, 'center');
    const top = Math.min(Math.max(0, ph.sel - 1), MENU.length - 4);
    for (let i = 0; i < 4; i++) {
      const j = top + i, y = 12 + i * 10;
      if (j === ph.sel) { px(0, y - 1, 101, 10); g.fillStyle = '#c7994e'; text(MENU[j], 4, y, 8); g.fillStyle = ink; } else text(MENU[j], 4, y, 8, 'left', 500);
    }
    soft('Select', 'Back');
  } else if (ph.mode === 'item') {
    text(MENU[ph.sel], 50, 12, 9, 'center'); text('A museum piece:', 50, 26, 7, 'center', 500); text('look, don’t touch :)', 50, 36, 7, 'center', 500); soft('', 'Back');
  }
}

function makeSiemensA55() {
  const root = new THREE.Group();
  // spec §7–8. Navy P01 #1f3358 (photo medians #172a40 front … #273b5e lit end): dielectric (IOR 1.5 = Standard's F0),
  // satin front (0.48), more matte battery cover (0.68), a fine moulding grain, no sparkle. P01 with the spec's
  // envMapIntensity 0.8 renders periwinkle (~#7080b0) here: the hall's RoomEnvironment is much brighter than a
  // product-shot env and its white haze washes dark dielectrics — so a darker hex and less env. The grey frame P02
  // #b8b8b2 with dark flecks, no metallic glitter; the warm key light tans it, so the hex is a little cooler.
  // Chrome ring P04, mirror. Window: the LCD in a dark matte frame (P16) under a clear lens P12 (12 % tint).
  // Shader budget (< 30 programs, each kind ×2 for the mirror pass): all of the kind of plastic() — Standard with a
  // colour map + roughnessMap (roughMap scales roughness by ~0.82 on average, hence 0.58 / 0.83 for 0.48 / 0.68).
  const blue = plastic(0x0c1a3e, 0.58, { envMapIntensity: 0.4, metalness: 0 });
  const blueBack = plastic(0x0c1a3e, 0.83, { envMapIntensity: 0.4, metalness: 0 });
  const silver = plastic(0x969ba3, 0.75, { map: speckleMap(), envMapIntensity: 0.6, metalness: 0 });
  // the ring on the reference is brushed satin silver (horizontal streaks), not a mirror: a mirror picked up the dark
  // hall and read black / white. Same kind as plastic() (map + roughnessMap), the streaks run along x (planarUV u).
  const ring = plastic(0xc9cdd3, 0.42, { map: brushedMap(), metalness: 0.85, envMapIntensity: 1.1 });
  const lens = new THREE.MeshPhysicalMaterial({ color: 0x0a0a08, roughness: 0.04, clearcoat: 1, ior: 1.49, transparent: true, opacity: 0.1, depthWrite: false });

  const TOPY = pedestal(root, { w: 3.6, d: 3.4 });
  const W = m(298 * K), L = m(700 * K);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 1.0, fz: 0.95 });

  /* ---- body: the outline swept by the superellipse section; blue front and back, the silver band between ---- */
  const N = seg(120, 64), P = outline(BODY, N);
  const NRM = P.map((p, i) => {
    const a = P[(i + N - 1) % N], b = P[(i + 1) % N], t = new THREE.Vector2(b.x - a.x, b.z - a.z).normalize();
    const n = new THREE.Vector2(t.y, -t.x), c = new THREE.Vector2(p.x, p.z - Z(458));
    return n.dot(c) < 0 ? n.negate() : n;
  });
  const PIN = P.map((p, i) => new THREE.Vector2(p.x - NRM[i].x * R, p.z - NRM[i].y * R));
  // how far in from the edge the blue front reaches (mm): 1.5 all round, the silver crescents beside the keypad
  const front = (p, n) => { const py = p.z / S / K + 808, lune = smooth(440, 590, py) * (1 - smooth(790, 808, py));
    return m(2.2 + 4.8 * lune * Math.abs(n.x) ** 0.6); };
  const J1 = seg(6, 3), J2 = seg(6, 3), J3 = seg(8, 4), TB = Math.PI * 0.7, rows = J1 + J2 + J3 + 1;
  const TH = P.map((p, i) => {
    // the silver band runs along the long sides only: the blue wraps over the top end and most of the bottom end
    const n = NRM[i], end = n.y < 0 ? smooth(0.45, 0.8, -n.y) : smooth(0.75, 0.97, n.y);
    const w = front(p, n), tb0 = Math.asin(Math.min(1, ((R - w) / R) ** (NE / 2))), tb = tb0 + (TB - 0.02 - tb0) * end, out = [];
    for (let j = 0; j < J1; j++) out.push(tb * j / J1);
    for (let j = 0; j < J2; j++) out.push(tb + (TB - tb) * j / J2);
    for (let j = 0; j <= J3; j++) out.push(TB + (Math.PI - TB) * j / J3);
    return out;
  });
  const PER = [0]; for (let i = 1; i < N; i++) PER.push(PER[i - 1] + P[i].distanceTo(P[i - 1]));
  const band = (j0, j1) => {
    const n = j1 - j0 + 1, pos = new Float32Array(N * n * 3), nor = new Float32Array(N * n * 3), uv = new Float32Array(N * n * 2), idx = [];
    for (let i = 0; i < N; i++) for (let j = j0; j <= j1; j++) {
      const [x, y] = sec(TH[i][j]), [a, b] = secN(TH[i][j]), q = (i * n + j - j0) * 3, o = NRM[i];
      pos.set([PIN[i].x + o.x * x, y, PIN[i].y + o.y * x], q); nor.set([o.x * a, b, o.y * a], q);
      uv.set([PER[i] / m(24), (x - y) / m(24)], q / 3 * 2);
    }
    for (let i = 0; i < N; i++) { const A = i * n, B = ((i + 1) % N) * n; for (let j = 0; j < n - 1; j++) idx.push(A + j, B + j, A + j + 1, B + j, B + j + 1, A + j + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx); return orient(g);
  };
  const cap = (top) => { // flat face inside the rounding
    const s = new THREE.Shape(PIN.map(p => new THREE.Vector2(p.x, top ? -p.y : p.y)));
    const g = new THREE.ShapeGeometry(s, 1).rotateX(top ? -Math.PI / 2 : Math.PI / 2).translate(0, top ? H : 0, 0);
    return planarUV(g);
  };
  // back boss (spec 06): a raised arch on the grey top of the back, base on the battery cover edge (py 325), apex at
  // py 198, 34 mm wide, 0.5 mm relief with a rolled edge; the SIEMENS wordmark sits on it
  const boss = (() => {
    const bs = m(1.5), rx = m(17) - bs, zc = Z(325), rz = zc - Z(198) - bs, s = new THREE.Shape(), n = 24;
    for (let k = 0; k <= n; k++) { const t = Math.PI + Math.PI * k / n, x = rx * Math.cos(t), z = zc + rz * Math.sin(t); k ? s.lineTo(x, -z) : s.moveTo(x, -z); }
    s.lineTo(-rx, -zc);
    const bt = m(0.3), g = new THREE.ExtrudeGeometry(s, { depth: m(0.4), bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: seg(3, 2), curveSegments: 8 });
    return planarUV(g.rotateX(-Math.PI / 2).translate(0, -m(0.2), 0));
  })();
  dev.add(shadowed(merged([band(0, J1), cap(true)], blue)));                       // the front cover
  dev.add(shadowed(merged([band(J1, rows - 1), cap(false), boss], silver)));      // the frame: sides, ends, back
  // parting seam (spec 17): a 0.3 mm dark line all round, 42 % of the thickness behind the front face
  const seam = (() => {
    const ys = H * 0.58, hw = m(0.15), th = (y) => Math.acos(Math.min(1, ((y - H / 2) / (H / 2)) ** (NE / 2))), T = [th(ys + hw), th(ys - hw)], e = m(0.03);
    // on the faceted body, not the exact curve: between the two section rows around θ (else the strip sinks into the facets)
    const onBand = (row, t) => { let j = 0; while (j < row.length - 2 && row[j + 1] < t) j++;
      const f = (t - row[j]) / (row[j + 1] - row[j] || 1), [x0, y0] = sec(row[j]), [x1, y1] = sec(row[j + 1]); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; };
    const pos = [], nor = [], idx = [];
    for (let i = 0; i < N; i++) for (const t of T) {
      const [x, y] = onBand(TH[i], t), [a, b] = secN(t), o = NRM[i];
      pos.push(PIN[i].x + o.x * (x + a * e), y + b * e, PIN[i].y + o.y * (x + a * e)); nor.push(o.x * a, b, o.y * a);
    }
    for (let i = 0; i < N; i++) { const A = i * 2, B = ((i + 1) % N) * 2; idx.push(A, B, A + 1, B, B + 1, A + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(N * 4), 2)); g.setIndex(idx); return orient(g);
  })();
  // battery cover on the back: blue, from 31 % to ~94 % of the length (back view), its bevel tucked into the rounding
  {
    const hw = (py) => { for (let i = 1; i < BODY.length; i++) if (py <= BODY[i][0]) { const [y0, w0] = BODY[i - 1], [y1, w1] = BODY[i]; return w0 + (w1 - w0) * (py - y0) / (y1 - y0); } return 0; };
    const IN = m(8.5), sh = new THREE.Shape(), pts = [], n = 16, top = 325, bot = 752, sag = m(2.6);
    for (let k = 0; k <= n; k++) { const py = top + (bot - top) * k / n; pts.push([m(hw(py) * K) - IN, Z(py)]); }
    const bx = pts[n][0];
    sh.moveTo(-pts[0][0], -pts[0][1]);
    pts.forEach(([x, z]) => sh.lineTo(x, -z));
    for (let k = 1; k < n; k++) { const t = k / n, x = bx - 2 * bx * t; sh.lineTo(x, -(pts[n][1] + sag * Math.sin(Math.PI * t))); }
    for (let k = n; k >= 0; k--) sh.lineTo(-pts[k][0], -pts[k][1]);
    const bt = m(1.1), cover = new THREE.ExtrudeGeometry(sh, { depth: m(0.5), bevelEnabled: true, bevelThickness: bt, bevelSize: m(3.2), bevelSegments: seg(4, 2), curveSegments: 8 })
      .rotateX(-Math.PI / 2).translate(0, bt - m(0.8), 0);
    dev.add(shadowed(new THREE.Mesh(planarUV(cover), blueBack)));
  }

  // height of the front face over a plan point (device units), from its distance to the edge
  const hTop = (x, z) => {
    let d = Infinity;
    for (let i = 0; i < N; i++) {
      const a = P[i], b = P[(i + 1) % N], ex = b.x - a.x, ez = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, Math.hypot(x - a.x - ex * t, z - a.z - ez * t));
    }
    if (d >= R) return H;
    const s = ((R - d) / R) ** (NE / 2), c = Math.sqrt(Math.max(0, 1 - s * s));
    return H / 2 + H / 2 * c ** (2 / NE);
  };

  /* ---- the silver ring: an embossed band that follows the front face, rounded edges ---- */
  const LIFT = m(0.6);
  {
    const M = seg(110, 60), O = outline(RING_OUT, M, RX), I = outline(RING_IN, M, RX), pos = [], idx = [];
    for (let i = 0; i < M; i++) {
      const o = O[i], n = I[i], mx = (o.x + n.x) / 2, mz = (o.z + n.z) / 2;
      const ho = hTop(o.x, o.z), hn = hTop(n.x, n.z), hm = hTop(mx, mz);
      pos.push(o.x, ho - m(0.3), o.z, o.x, ho + LIFT, o.z, mx, hm + LIFT + m(0.12), mz, n.x, hn + LIFT, n.z, n.x, hn - m(0.3), n.z);
    }
    for (let i = 0; i < M; i++) { const A = i * 5, B = ((i + 1) % M) * 5; for (let j = 0; j < 4; j++) idx.push(A + j, B + j, A + j + 1, B + j, B + j + 1, A + j + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // computeVertexNormals follows the winding: make the top face up
    const nz = g.attributes.normal; if (nz.getY(2) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
    dev.add(new THREE.Mesh(planarUV(g), ring));
  }

  const darks = [];
  const ellipse = (rx, rz, h, bev, curve = 28) => { const s = new THREE.Shape(); s.absellipse(0, 0, rx - bev * 0.8, rz - bev * 0.8, 0, Math.PI * 2);
    return new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, h - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: seg(3, 2), curveSegments: seg(curve, 12) })
      .translate(0, 0, bev).rotateX(-Math.PI / 2); };
  const flatOval = (rx, rz, x, y, z, rot = 0) => { const s = new THREE.Shape(); s.absellipse(0, 0, rx, rz, 0, Math.PI * 2);
    return new THREE.ShapeGeometry(s, seg(24, 10)).rotateX(-Math.PI / 2).rotateY(rot).translate(x, y, z); };

  // earpiece: a raised glossy-blue pill, the slot along its top
  { const ex = X(247), ez = Z(186), h0 = hTop(ex, ez) - m(0.2);
    dev.add(new THREE.Mesh(ellipse(m(7.4), m(4), m(1.1), m(0.5), 40).translate(ex, h0, ez), blue));
    darks.push(flatOval(m(3.2), m(0.42), ex, h0 + m(1.1) + m(0.01), ez - m(2.4))); }
  // display (spec 10–11): a 32.6 × 22.2 mm window — a dark matte frame (P16 ≈ GROOVE) round the 28.6 × 18.1 mm LCD,
  // a clear lens over both
  const wx = X(247), wz = Z(338);
  darks.push(slab(m(32.6), m(22.2), m(0.8), m(1), { bev: m(0.2), y0: H - m(0.7), cx: wx, cz: wz }));
  const lensGeo = new THREE.ShapeGeometry(roundRect(m(32.6), m(22.2), m(1)), seg(4, 2)).rotateX(-Math.PI / 2).translate(wx, H + m(0.3), wz);
  dev.add(new THREE.Mesh(lensGeo, lens));
  const ph = new Phone();
  // unlit: P11 dark olive-grey (mobile-review photo)
  const scr = new Screen(m(28.6), m(18.1), { res: [202, 128], pixel: true, fps: 1, offColor: 0x3a3a2a, draw: (g, w, h) => drawLCD(g, w, h, ph) });
  reflectiveLCD(scr);
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, wx, H + m(0.12), wz, dev);
  // ends (spec 18–19): the bottom connector 19 × 4.5 mm between two 9 × 4.5 mm recesses that follow the rounded
  // bottom; the top-end slot 7.5 × 3 mm
  darks.push(rgeo(m(19), m(4.5), m(1.6), m(0.9)).translate(0, H * 0.5, m(-0.75)));
  for (const sx of [-1, 1]) {
    let i0 = 0, best = Infinity;
    P.forEach((p, i) => { const d = Math.abs(p.x - sx * m(14.8)); if (p.z > Z(700) && d < best) { best = d; i0 = i; } });
    const o = NRM[i0];
    darks.push(rgeo(m(9), m(4.5), m(1.6), m(0.9)).rotateY(Math.atan2(o.x, o.y)).translate(P[i0].x - o.x * m(0.75), H * 0.5, P[i0].z - o.y * m(0.75)));
  }
  darks.push(rgeo(m(7.5), m(3), m(1.6), m(0.9)).translate(0, H * 0.5, Z(108) + m(0.75)));
  darks.push(seam);

  /* ---- keys: pearl-silver ovals, orange legends; each sits in a dark gap in the cover ---- */
  // spec P05 pearl #c9c8c2, the scroll key P06 #c2c0b8; legends P07, call / end glyphs P08
  const KC = '#c9c8c2', ink = '#1a1a1a', keys = [];
  const cap2 = (big, small = '') => (g, w, h) => {
    g.fillStyle = ink; g.textBaseline = 'middle';
    g.font = `600 ${h * 0.52}px Arial, sans-serif`; const bw = g.measureText(big).width;
    g.font = `500 ${h * 0.34}px Arial, sans-serif`; const sw = small ? g.measureText(small).width + 5 : 0;
    const x0 = (w - bw - sw) / 2; g.font = `600 ${h * 0.52}px Arial, sans-serif`; g.textAlign = 'left'; g.fillText(big, x0, h * 0.54);
    if (small) { g.font = `500 ${h * 0.34}px Arial, sans-serif`; g.fillText(small, x0 + bw + 5, h * 0.5); }
  };
  const key = (name, px, py, w, d, h, rot, paint, lift = 0) => {
    const x = X(px), z = Z(py), y = hTop(x, z) + lift - m(0.35);
    keys.push({ name, x, z, y, w: m(w), d: m(d), h: m(h), rot, color: KC, paint, make: (k) => ellipse(k.w / 2, k.d / 2, k.h, Math.min(m(0.3), k.h * 0.3)) }); // flat top, soft 0.3 mm edge
    darks.push(flatOval(m(w) / 2 + m(0.35), m(d) / 2 + m(0.35), x, hTop(x, z) + lift + m(0.015), z, rot));
  };
  // centre column on the body / ring axis (px 247), outer columns mirror-symmetric about it
  const DIAL = [['1', 'oo', 163, 585, -0.2], ['2', 'abc', 247, 601, 0], ['3', 'def', 331, 586, 0.2],
    ['4', 'ghi', 164, 633, -0.15], ['5', '•jkl', 247, 650, 0], ['6', 'mno', 330, 635, 0.15],
    ['7', 'pqrs', 165, 681, -0.1], ['8', 'tuv', 247, 697, 0], ['9', 'wxyz', 329, 682, 0.12],
    ['*', '△', 169, 728, -0.08], ['0', '+', 247, 745, 0], ['#', '⊸', 325, 728, 0.08]];
  for (const [dg, sub, px, py, rot] of DIAL) {
    const small = dg === '*' || dg === '#';
    key(dg, px, py, small ? 9 : px === 247 ? 10.8 : 10.2, small ? 3.8 : 4.3, 1.3, rot, cap2(dg, sub));
  }
  const dot = (g, w, h) => { g.fillStyle = ink; g.beginPath(); g.arc(w * 0.42, h * 0.45, h * 0.09, 0, Math.PI * 2); g.fill(); };
  const handset = (col, ring = false) => (g, w, h) => { g.strokeStyle = col; g.lineWidth = h * 0.08; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h * 0.68, h * 0.24, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    if (ring) { g.lineWidth = h * 0.05; g.beginPath(); g.arc(w / 2, h * 0.62, h * 0.09, 0, Math.PI * 2); g.stroke(); } };
  // soft keys straddle the crescent's upper edge: they sit at the ring's level
  key('SOFTL', 178, 485, 8.6, 3.9, 1.3, -0.8, dot, LIFT);
  key('SOFTR', 316, 485, 8.6, 3.9, 1.3, 0.8, dot, LIFT);
  key('CALL', 143, 528, 8.4, 3.7, 1.3, -1.0, handset('#3c9a6a'));
  key('END', 351, 528, 8.4, 3.7, 1.3, 1.0, handset('#c0392b', true));
  // the joystick: one tall oval, its upper and lower halves act as ▲ / ▼, the middle selects
  const navPaint = (g, w, h) => { g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.12}px Arial`;
    g.fillText('▲', w / 2, h * 0.24); g.fillText('▼', w / 2, h * 0.84);
    g.strokeStyle = ink; g.lineWidth = 2.5; g.strokeRect(w * 0.36, h * 0.56, w * 0.28, h * 0.16); g.beginPath(); g.moveTo(w / 2, h * 0.56); g.lineTo(w / 2, h * 0.72); g.stroke(); };
  key('NAV', 247, 512, 7.4, 12.4, 1.7, 0, navPaint, LIFT);
  keys[keys.length - 1].color = '#c2c0b8';
  // M_Keycap: pearl plastic, not metal, satin (0.34). The spec's thin clearcoat is left out: Physical would be a new
  // shader kind, and its sheen washed the black legends grey under the hall's env — low env keeps them black.
  const pad = keyPad(keys, { cols: 4, cw: 128, ch: 64, depth: m(0.6), roughness: 0.34, envMapIntensity: 0.35, shade: 0.07 });
  dev.add(pad.mesh);
  dev.add(merged(darks, GROOVE));

  // print: SIEMENS P14 (press-image white), A55 P15, the back wordmark a lighter grey on the grey boss; a little worn
  const A = decalAtlas(256, 136, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#e8eef2'; g.font = '800 32px Arial, sans-serif'; g.fillText('SIEMENS', 128, 22);
    g.fillStyle = '#9aa3b0'; g.font = '400 36px Arial, sans-serif'; g.fillText('A55', 128, 70);
    g.fillStyle = '#d2d2cc'; g.font = '700 30px Arial, sans-serif'; g.fillText('SIEMENS', 128, 114);
  }, { opacity: 0.85 });
  dev.add(new THREE.Mesh(A.geo([20, 4, 216, 36], m(14.5), m(2.4), X(247), H + m(0.02), Z(240), true), A.mat));
  dev.add(new THREE.Mesh(A.geo([88, 50, 80, 40], m(6.2), m(3.1), X(247), H + m(0.02), Z(448), true), A.mat));
  dev.add(new THREE.Mesh(A.geo([20, 96, 216, 36], m(15), m(2.5), 0, 0, 0, true).rotateZ(Math.PI).translate(0, -m(0.52), Z(283)), A.mat)); // on the back boss, tone-on-tone

  root.add(contactShadows([[0, 0.004, 0.1, 4.1, 3.9], [0, TOPY + 0.003, (0.95 + back.z) / 2, W * 1.3, 0.95 - back.z + 0.4]]));

  // ---- interaction ----
  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(name === 'UP' || name === 'DOWN' ? 'NAV' : name);
    if (i !== undefined) pad.press(i, down);
    if (down && powered && ph.key(name)) scr.lastDraw = -1;
  };
  const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', Enter: 'CALL', Backspace: 'SOFTR', KeyQ: 'SOFTL', KeyW: 'SOFTR', KeyE: 'END', Space: 'NAV' };
  return {
    group: root, screens: [scr],
    view: { y: 2.3, dist: 9.4 },
    hint: 'click the display to power on · left soft key → Menu · dial with the keys',
    keys: [['0–9 * #', 'dial'], ['Q · W', 'soft keys'], ['↑ ↓', 'joystick'], ['Enter', 'call'], ['E', 'end'], ['Backspace', 'clear']],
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
        if (name === 'NAV') { const dz = p.z - keys[i].z, q = keys[i].d / 2; name = dz < -q * 0.35 ? 'UP' : dz > q * 0.35 ? 'DOWN' : 'NAV'; }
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

MUSEUM.mod['lib/exhibits/siemens-a55.js'] = { default: makeSiemensA55 };
})();
