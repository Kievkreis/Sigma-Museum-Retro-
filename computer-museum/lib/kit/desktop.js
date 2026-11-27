// lib/kit/desktop.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Desktop kit (wave 2: Pentium I, Pentium II, Gulipin): CRT monitor on a tilt/swivel foot, full-size PC keyboard
// in a sloped case, ball mouse. 1 unit = 100 mm; every builder returns a group with its origin on the floor.
// IBM PS/2 predates the kit and keeps its own code (like the ThinkPad with the laptop kit).
const THREE = MUSEUM.mod['three'];
const { mergeGeometries, mergeVertices } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { canvasTex, GROOVE, bakeAO, aoFloor, smooth01, shearTop, rgeo, place, merged, shadowed, rbox, at } = MUSEUM.mod['lib/kit/core.js'];
const { layoutFull, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg: segs } = MUSEUM.mod['lib/quality.js'];

/* ---------------- CRT monitor ---------------- */
// rounded rectangle whose top edge arches up by `arch` at the middle (CRT housings of the late 90s)
function archRect(w, h, r, arch = 0, cx = 0, cy = 0, path = new THREE.Shape()) {
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  path.moveTo(x0 + r, y0); path.lineTo(x1 - r, y0); path.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0);
  path.lineTo(x1, y1 - r); path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
  if (arch) path.quadraticCurveTo(cx, y1 + 2 * arch, x0 + r, y1); else path.lineTo(x0 + r, y1);
  path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI);
  path.lineTo(x0, y0 + r); path.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  return path;
}
// smooth normals across the curved sides of an extrusion (hard edges stay where the UVs differ)
function smoothed(geo) {
  geo.deleteAttribute('normal');
  const g = mergeVertices(geo, 1e-4); g.computeVertexNormals();
  return g;
}
// Monitor: front bezel (frame with the bevel sloping down to the tube), housing that tapers toward the back,
// neck and round tilt/swivel foot. Origin = centre of the foot on the floor; the screen faces +z.
// Returns { group, scr, fz (front plane of the bezel), cy (bezel centre height), darks (add your chin details) }
function crtMonitor({ mat, footMat, W, H, D, arch = 0, r = 0.14, y0 = 0.48, fz = 1.25, bezelD = 0.34,
                      hole: [hw, hh, hy = 0], holeR = 0.08, bev = 0.08, taper = 0.55, straight = 1.0,
                      foot = { r: 1.05, h: 0.22 }, neck = [1.4, 1.2], screen }) {
  const g = new THREE.Group(), cy = y0 + H / 2;
  // bezel: the bevel grows the outline and shrinks the hole by `bev`, so both are drawn that much smaller/larger
  const shape = archRect(W - 2 * bev, H - 2 * bev, r, arch);
  shape.holes.push(roundRect2(hw + 2 * bev, hh + 2 * bev, holeR + bev, 0, hy));
  const bezelGeo = new THREE.ExtrudeGeometry(shape, {
    depth: bezelD - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: segs(12, 4),
  }).translate(0, 0, -bezelD + bev);
  bakeAO(bezelGeo, (x, y) => 0.7 + 0.3 * smooth01(-H / 2, -H / 2 + 0.35, y));
  at(shadowed(new THREE.Mesh(bezelGeo, mat)), 0, cy, fz, g);
  // housing: straight section, then the tube's back tapering to `taper` of its size
  const HD = D - bezelD + 0.04, inset = 0.07, pivot = -H * 0.32;
  let hGeo = new THREE.ExtrudeGeometry(archRect(W - 2 * inset - 0.04, H - 2 * inset - 0.04, r, arch * 0.9), {
    depth: HD - 0.04, steps: segs(8, 4), bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: segs(12, 4),
  }).translate(0, 0, -HD + 0.02);
  const p = hGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const back = Math.max(0, -p.getZ(i) - straight) / (HD - straight), s = 1 - (1 - taper) * back * (2 - back); // eased
    p.setX(i, p.getX(i) * s); p.setY(i, pivot + (p.getY(i) - pivot) * s); // the back shrinks toward a low pivot: the bottom stays nearly flat
  }
  hGeo = smoothed(hGeo);
  bakeAO(hGeo, (x, y) => 0.72 + 0.28 * smooth01(-H / 2, -H / 2 + 0.5, y));
  at(shadowed(new THREE.Mesh(hGeo, mat)), 0, cy, fz - bezelD + 0.04, g);
  // neck and foot
  const [nw, nd] = neck, nh = y0 - foot.h + 0.02;
  const footGeo = new THREE.CylinderGeometry(foot.r * 0.96, foot.r, foot.h, segs(48, 12)).translate(0, foot.h / 2, 0);
  const footAll = mergeGeometries([footGeo.toNonIndexed(), rgeo(nw, nh, nd, 0.06, 2).translate(0, foot.h + nh / 2 - 0.01, 0)]);
  footGeo.dispose();
  bakeAO(footAll, (x, y) => 0.6 + 0.4 * smooth01(0, 0.12, y));
  at(shadowed(new THREE.Mesh(footAll, footMat)), 0, 0, 0, g);
  // the tube
  const scr = new Screen(hw + 0.04, hh + 0.04, screen); // a little larger than the opening: no gap at the bevel
  at(scr.mesh, 0, cy + hy, fz - bezelD + 0.1, g);
  scr.mesh.receiveShadow = true;
  return { group: g, scr, fz, cy, darks: [] };
}
function roundRect2(w, h, r, cx, cy) { // a hole path (THREE.Path), same outline as core.roundRect
  const p = new THREE.Path(), x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0);
  p.lineTo(x1, y1 - r); p.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
  p.lineTo(x0 + r, y1); p.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI);
  p.lineTo(x0, y0 + r); p.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  return p;
}

/* ---------------- PC keyboard ---------------- */
// 104-key layout: layoutFull() with the Windows bottom row (Ctrl Win Alt Space Alt Win Menu Ctrl, 1.25u each but space)
function layout104() {
  const z = 5.5; // bottom row of layoutFull({ fnH: 1 })
  const keys = layoutFull().filter(k => !(k.z === z && k.x < 15.5));
  return keys.concat(rowsToKeys([{ z, k: [['Ctrl', 1.25, 1], ['win', 1.25, 1], ['Alt', 1.25, 1], ['', 6.25], ['Alt', 1.25, 1], ['win', 1.25, 1], ['menu', 1.25, 1], ['Ctrl', 1.25, 1]] }]));
}
// Windows key and menu key legends (paint callback of buildSculptedKeys)
function winLegends(color) {
  return (g, k, x, y, w, h) => {
    if (k.label === 'win') {
      const s = h * 0.13, cx = x + w / 2, cy = y + h / 2;
      g.fillStyle = color;
      for (let i = 0; i < 4; i++) {
        g.save(); g.translate(cx + (i % 2 ? s * 0.6 : -s * 0.6), cy + (i > 1 ? s * 0.6 : -s * 0.6)); g.transform(1, -0.12, 0, 1, 0, 0);
        g.fillRect(-s / 2, -s / 2, s, s); g.restore();
      }
      return true;
    }
    if (k.label === 'menu') {
      g.strokeStyle = color; g.lineWidth = h * 0.04; const cx = x + w / 2, cy = y + h / 2, s = h * 0.17;
      g.strokeRect(cx - s * 0.8, cy - s, s * 1.6, s * 2);
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(cx - s * 0.45, cy + i * s * 0.55); g.lineTo(cx + s * 0.45, cy + i * s * 0.55); g.stroke(); }
      return true;
    }
    return false;
  };
}
// Sloped case (front `front`, back `back` high), keys sunk in a well framed by low rims, optional LED panel over
// the numeric keypad. Origin = centre of the case on the floor; key rows run toward +z.
// leds: { labels: ['Num\nLock', …], panel: '#rrggbb', ink: '#rrggbb', lamp: '#rrggbb' } → in the F-row over the keypad
function pcKeyboard({ caseMat, keys = layout104(), u = 0.19, side = 0.17, backM = 0.2, frontM = 0.26, front = 0.22, back = 0.34,
                      rimH = 0.03, leds = null, sculpt }) {
  const S = buildSculptedKeys({ keys, u, gap: 0.1, ...sculpt, plateSize: null });
  const KW = S.W + 2 * side, KD = S.D + backM + frontM, slope = Math.atan((back - front) / KD), mid = (front + back) / 2;
  const kb = new THREE.Group();
  const kcase = rbox(KW, mid, KD, 0.05, caseMat, 2);
  shearTop(kcase.geometry, Math.tan(slope));
  bakeAO(kcase.geometry, aoFloor(mid, 0.18, 0.62));
  at(kcase, 0, mid / 2, 0, kb);
  const deck = at(new THREE.Group(), 0, mid, 0, kb); // the sloped top surface, y = 0 on it
  deck.rotation.x = slope;
  const zc = -KD / 2 + backM + S.D / 2, Wo = S.W + 0.06, Do = S.D + 0.06;
  at(S.plate, 0, 0.002, zc, deck);
  at(S.keys, 0, 0, zc, deck);
  const backD = zc - Do / 2 + KD / 2, frontD = KD / 2 - (zc + Do / 2), sideW = (KW - Wo) / 2;
  deck.add(merged([
    place(rgeo(KW - 0.02, rimH, backD, 0.012), 0, rimH / 2, -KD / 2 + backD / 2),
    place(rgeo(KW - 0.02, rimH, frontD, 0.012), 0, rimH / 2, KD / 2 - frontD / 2),
    place(rgeo(sideW, rimH, Do + 0.02, 0.01), -KW / 2 + sideW / 2, rimH / 2, zc),
    place(rgeo(sideW, rimH, Do + 0.02, 0.01), KW / 2 - sideW / 2, rimH / 2, zc),
  ], caseMat, true));
  if (leds) { // panel in the F-row gap over the numeric keypad: labels on top, dark lamp strip below
    const x0 = 19, n = leds.labels.length, pw = 4 * u - 0.03, pd = u - 0.03;
    const tex = canvasTex(256, 64, (g) => {
      g.fillStyle = leds.panel; g.fillRect(0, 0, 256, 64);
      g.fillStyle = '#2a2722'; g.fillRect(0, 42, 256, 22);
      g.strokeStyle = leds.ink; g.globalAlpha = 0.5; g.lineWidth = 1.5;
      for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(i * 256 / n, 6); g.lineTo(i * 256 / n, 38); g.stroke(); }
      g.globalAlpha = 1; g.font = '600 10px Arial'; g.fillStyle = leds.ink;
      leds.labels.forEach((s, i) => s.split('\n').forEach((l, j) => g.fillText(l, i * 256 / n + 8, 17 + j * 12)));
      g.fillStyle = leds.lamp; for (let i = 0; i < n; i++) g.fillRect(i * 256 / n + 8, 50, 14, 5);
    });
    const led = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    at(led, x0 * u + 2 * u - S.W / 2, 0.012, zc - S.D / 2 + u / 2, deck);
  }
  return { group: kb, deck, S, W: KW, D: KD, zc };
}

/* ---------------- ball mouse ---------------- */
// egg-shaped shell, wider toward the palm (+z), with the button seams pressed in. Origin on the floor, cable toward −z.
function ballMouse({ mat, W = 0.62, L = 1.15, H = 0.36, seamZ = -0.18 }) {
  const ms = new THREE.Group(), rx = W / 2, rz = L / 2;
  const geo = new THREE.SphereGeometry(1, segs(40, 10), segs(16, 6), 0, Math.PI * 2, 0, Math.PI / 2);
  const p = geo.attributes.position;
  const nx = (z) => 1 - 0.18 * Math.max(0, -z); // narrower toward the buttons
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const hump = 1 - 0.25 * Math.max(0, -z) ** 2; // flatter over the buttons
    p.setXYZ(i, x * rx * nx(z), y * H * hump, z * rz);
  }
  geo.computeVertexNormals();
  bakeAO(geo, (x, y) => 0.7 + 0.3 * smooth01(0, 0.12, y));
  at(shadowed(new THREE.Mesh(geo, mat)), 0, 0.004, 0, ms);
  // seams follow the surface: one across, one down the middle to the front
  const surf = (x, z) => { const zz = z / rz, xx = x / (rx * nx(zz)), q = Math.max(0, 1 - xx * xx - zz * zz); return Math.sqrt(q) * H * (1 - 0.25 * Math.max(0, -zz) ** 2) + 0.006; };
  const line = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, surf(x, z), z))), segs(24, 8), 0.005, 3, false);
  const across = [], down = [];
  for (let i = 0; i <= 10; i++) { const x = (i / 10 - 0.5) * 1.8 * rx * nx(seamZ / rz); across.push([x, seamZ]); }
  for (let i = 0; i <= 8; i++) down.push([0, seamZ - (i / 8) * (rz + seamZ - 0.03)]);
  ms.add(merged([line(across), line(down)], GROOVE));
  return { group: ms, surf };
}

MUSEUM.mod['lib/kit/desktop.js'] = { archRect, crtMonitor, layout104, winLegends, pcKeyboard, ballMouse };
})();
