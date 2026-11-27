// lib/kit/core.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Shared helpers and the realism kit: canvas textures, plastic materials, baked AO, geometry helpers, contact shadows, cables, logos.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { RoundedBoxGeometry } = MUSEUM.mod['three/addons/geometries/RoundedBoxGeometry.js'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { Q, seg: segs } = MUSEUM.mod['lib/quality.js'];

/* =====================================================================
   Shared helpers
   ===================================================================== */
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// drawn in w × h units; the canvas itself is Q.tex times that (lib/quality.js), so every label gets sharper or cheaper
// without touching the drawing code. ctx.filter lengths are not scaled by the transform: multiply them by Q.tex.
function canvasTex(w, h, draw) {
  const c = makeCanvas(Math.max(1, Math.round(w * Q.tex)), Math.max(1, Math.round(h * Q.tex))), g = c.getContext('2d');
  g.scale(c.width / w, c.height / h); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Q.aniso;
  return t;
}
// grain textures for moulded plastic
const grainMap = (() => {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 238 + Math.random() * 17; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t;
})();
const roughMap = (() => {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 180 + Math.random() * 60; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); return t;
})();
function plastic(color, roughness = 0.65, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, map: grainMap, roughness, roughnessMap: roughMap, ...extra });
}
const GROOVE = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.9 });
const RUBBER = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.95 });
const CHROME = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.12 });

/* ---------------------------------------------------------------------
   Realism kit (docs/ARCHITECTURE.md, «Реализм экспоната»): aged plastic and baked ambient occlusion.
   Everything is computed once at build time; nothing here costs anything per frame.
   --------------------------------------------------------------------- */
// tileable smooth value noise in [0, 1]
function tileNoise(size, cells) {
  const grid = Array.from({ length: cells * cells }, Math.random), out = new Float32Array(size * size);
  const s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * cells, fy = y / size * cells, ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = s(fx - ix), ty = s(fy - iy), x1 = (ix + 1) % cells, y1 = (iy + 1) % cells;
    const a = grid[iy * cells + ix], b = grid[iy * cells + x1], c = grid[y1 * cells + ix], d = grid[y1 * cells + x1];
    out[y * size + x] = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
  }
  return out;
}
// albedo multiplier: uneven yellowing (low frequency) + moulding grain (high frequency)
const agedMap = (() => {
  const N = 256, lo = tileNoise(N, 4), mid = tileNoise(N, 16);
  const c = makeCanvas(N, N), g = c.getContext('2d'), img = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const f = 0.6 * lo[i] + 0.4 * mid[i];                   // 0 = more aged
    const l = 0.95 + 0.05 * f + (Math.random() - 0.5) * 0.035, yel = (1 - f) * 0.035;
    img.data[i * 4] = 255 * l; img.data[i * 4 + 1] = 255 * l * (1 - yel * 0.35); img.data[i * 4 + 2] = 255 * l * (1 - yel);
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
})();
// fine "orange peel" texture of injection-moulded plastic
const microNormal = (() => {
  const N = 128, h = new Float32Array(N * N).map(Math.random), b = new Float32Array(N * N);
  const at2 = (a, x, y) => a[((y + N) % N) * N + (x + N) % N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += at2(h, x + i, y + j);
    b[y * N + x] = s / 9;
  }
  const c = makeCanvas(N, N), g = c.getContext('2d'), img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const nx = (at2(b, x - 1, y) - at2(b, x + 1, y)) * 2, ny = (at2(b, x, y - 1) - at2(b, x, y + 1)) * 2;
    const l = Math.hypot(nx, ny, 1), i = (y * N + x) * 4;
    img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
    img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); return t;
})();
// old matte plastic: warm albedo, subdued reflections. Always with vertex colours (baked AO), so all
// aged plastic shares one shader program; meshes without bakeAO() get a neutral one in buildExhibit().
function agedPlastic(color, roughness = 0.62, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color, map: agedMap, normalMap: microNormal, normalScale: new THREE.Vector2(0.25, 0.25),
    roughness, envMapIntensity: 0.55, vertexColors: true, ...extra,
  });
}
// baked AO as vertex colours: fn(x, y, z) → 0..1 in geometry space
function bakeAO(geo, fn) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.fill(fn(p.getX(i), p.getY(i), p.getZ(i)), i * 3, i * 3 + 3);
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}
// a vertex-coloured material on a mesh without colours renders black: give such meshes neutral AO
function fillAO(root) {
  root.traverse(o => { if (o.isMesh && [o.material].flat().some(m => m.vertexColors) && !o.geometry.attributes.color) bakeAO(o.geometry, () => 1); });
}
const smooth01 = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// darker toward the surface the part stands on (geometry centred, height h)
const aoFloor = (h, reach = 0.3, min = 0.62) => (x, y) => min + (1 - min) * smooth01(0, reach, y + h / 2);
// raise the top of a centred geometry toward −z (k = tan of the slope): wedge cases, sloped mouse tops
function shearTop(geo, k) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) <= 0) continue;
    p.setY(i, p.getY(i) - p.getZ(i) * k);
    const v = new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i) + k * n.getY(i)).normalize(); // inverse-transpose
    n.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return geo;
}
const rgeo = (w, h, d, r, seg = 2) => new RoundedBoxGeometry(w, h, d, segs(seg, 1), Math.max(1e-3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)));
const bgeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const place = (geo, x, y, z, rx = 0) => { if (rx) geo.rotateX(rx); return geo.translate(x, y, z); };
// many small parts with one material → one draw call; small parts don't cast shadows
function merged(geos, mat, cast = false) {
  // RoundedBoxGeometry is non-indexed in r160, Box/Cylinder are indexed: merge needs one kind
  const mixed = geos.some(g => !g.index) && geos.some(g => g.index);
  const m = new THREE.Mesh(mergeGeometries(mixed ? geos.map(g => (g.index ? g.toNonIndexed() : g)) : geos), mat);
  geos.forEach(g => g.dispose());
  m.castShadow = cast; m.receiveShadow = true; return m;
}
// soft contact shadows (ambient occlusion on the surface under a part): one mesh per exhibit.
// Same material kind as the decals (Standard + map + transparent) → no extra shader program.
const contactTex = canvasTex(128, 128, (g) => {
  g.filter = `blur(${11 * Q.tex}px)`; g.fillStyle = '#0c0804';
  g.beginPath(); g.roundRect(26, 26, 76, 76, 14); g.fill();
});
const CONTACT = new THREE.MeshStandardMaterial({ map: contactTex, color: 0x000000, roughness: 1, envMapIntensity: 0, transparent: true, opacity: 0.6, depthWrite: false });
function contactShadows(list) { // [x, y, z, w, d] per footprint (w, d: the whole soft area)
  const m = new THREE.Mesh(mergeGeometries(list.map(([x, y, z, w, d]) =>
    new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z))), CONTACT);
  m.renderOrder = 1; // after the semi-transparent floor
  return m;
}
// coiled cable: a tube wound around a centre line
function coilCable(points, { turns = 30, R = 0.032, r = 0.011, mat }) {
  const base = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const N = turns * 10, fr = base.computeFrenetFrames(N, false), pts = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * turns * Math.PI * 2;
    pts.push(base.getPointAt(i / N).addScaledVector(fr.normals[i], Math.cos(a) * R).addScaledVector(fr.binormals[i], Math.sin(a) * R));
  }
  return shadowed(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs(N * 2, 60), r, segs(6, 4), false), mat));
}
function roundRect(w, h, r, cx = 0, cy = 0, path = new THREE.Shape()) {
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  path.moveTo(x0 + r, y0); path.lineTo(x1 - r, y0); path.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0);
  path.lineTo(x1, y1 - r); path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
  path.lineTo(x0 + r, y1); path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI);
  path.lineTo(x0, y0 + r); path.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  return path;
}

function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
function rbox(w, h, d, r, mat, seg = 3) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  return shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, segs(seg, 1), Math.max(r, 1e-3)), mat));
}
function box(w, h, d, mat) { return shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); }
function cyl(rt, rb, h, mat, seg = 32) { return shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs(seg, 8)), mat)); }
function at(obj, x, y, z, parent) { obj.position.set(x, y, z); parent && parent.add(obj); return obj; }
// shrink the back (−z) half of a geometry: CRT housings taper toward the rear
function taperBack(geo, k) {
  geo.computeBoundingBox();
  const minZ = geo.boundingBox.min.z, p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    if (z < 0) { const s = 1 - (1 - k) * (z / minZ); p.setX(i, p.getX(i) * s); p.setY(i, p.getY(i) * s); }
  }
  geo.computeVertexNormals();
  return geo;
}
// vertical decal (faces +z)
function decal(tex, w, h, mat = {}) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
    map: tex, transparent: true, roughness: 0.6, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, ...mat,
  }));
}
function textTex(text, { w = 512, h = 128, font = 'bold 64px Arial', color = '#333', align = 'center', bg = null } = {}) {
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = color; g.font = font; g.textAlign = align; g.textBaseline = 'middle';
    g.fillText(text, align === 'center' ? w / 2 : 8, h / 2);
  });
}
// cable through points
function cable(points, r = 0.022, mat = RUBBER) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return shadowed(new THREE.Mesh(new THREE.TubeGeometry(curve, segs(64, 16), r, segs(8, 4), false), mat));
}
// apple logo (drawn into a canvas)
function drawApple(g, cx, cy, s, fill) {
  const c = makeCanvas(128, 128), a = c.getContext('2d');
  a.fillStyle = '#000';
  a.beginPath(); a.ellipse(46, 74, 34, 40, 0, 0, Math.PI * 2); a.fill();
  a.beginPath(); a.ellipse(82, 74, 34, 40, 0, 0, Math.PI * 2); a.fill();
  a.globalCompositeOperation = 'destination-out';
  a.beginPath(); a.arc(64, 30, 13, 0, Math.PI * 2); a.fill();
  a.beginPath(); a.arc(64, 122, 9, 0, Math.PI * 2); a.fill();
  a.beginPath(); a.arc(124, 66, 20, 0, Math.PI * 2); a.fill();
  a.globalCompositeOperation = 'source-over';
  a.beginPath(); a.ellipse(74, 18, 9, 17, 0.7, 0, Math.PI * 2); a.fill();
  a.globalCompositeOperation = 'source-in';
  if (typeof fill === 'function') fill(a); else { a.fillStyle = fill; a.fillRect(0, 0, 128, 128); }
  g.drawImage(c, cx - s / 2, cy - s / 2, s, s);
}
const rainbow = (a) => ['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc']
  .forEach((col, i) => { a.fillStyle = col; a.fillRect(0, 10 + i * 19.7, 128, 20.5); });

/* =====================================================================
   Models
   ===================================================================== */
// IBM PS/2 Model 30 286 + 8513 monitor + Model M + PS/2 mouse, matched to the exhibit photo
// (aged warm grey-beige plastic, see docs/ARCHITECTURE.md «Реализм экспоната»)
function ibmLogo(g, cx, cy, size, color) { // striped IBM logo
  const c = makeCanvas(256, 128), a = c.getContext('2d');
  a.fillStyle = color; a.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
  a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillText('IBM', 128, 66);
  a.globalCompositeOperation = 'destination-out';
  const h = size * 0.72, step = h / 8;
  for (let i = 0; i < 8; i++) a.fillRect(0, 66 - h / 2 + i * step + step * 0.55, 256, step * 0.42);
  g.drawImage(c, cx - 128, cy - 64);
}

MUSEUM.mod['lib/kit/core.js'] = { makeCanvas, canvasTex, grainMap, roughMap, plastic, GROOVE, RUBBER, CHROME, tileNoise, agedMap, microNormal, agedPlastic, bakeAO, fillAO, smooth01, aoFloor, shearTop, rgeo, bgeo, place, merged, contactTex, CONTACT, contactShadows, coilCable, roundRect, shadowed, rbox, box, cyl, at, taperBack, decal, textTex, cable, drawApple, rainbow, ibmLogo };
})();
