// lib/kit/laptop.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Laptop kit: extruded slabs and plan shapes, the decal atlas, the lid with its screen (Presario, Satellite, Versa).
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { canvasTex, bakeAO, smooth01, rgeo, bgeo, place, shadowed, at } = MUSEUM.mod['lib/kit/core.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg: segs } = MUSEUM.mod['lib/quality.js'];

/* ---------------------------------------------------------------------
   Laptop kit (wave 1: Compaq Presario 1245, Toshiba Satellite Pro 4300, NEC Versa P440).
   1 unit = 100 mm; origin = centre of the base footprint on the floor, the hinge toward −z.
   --------------------------------------------------------------------- */
// flat slab from a plan shape (shape x = world x, shape y = world −z), y0 … y0 + h, bevelled edges and
// baked AO toward the floor. The bevel grows the outline by `bev`: pass the shape already shrunk by it.
function lapSlab(shape, y0, h, bev = 0.012, ao = 0.6) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: Math.max(1e-3, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: segs(10, 4) })
    .translate(0, 0, y0 + bev).rotateX(-Math.PI / 2);
  return ao === false ? geo : bakeAO(geo, (x, y) => ao + (1 - ao) * smooth01(y0, y0 + h * 0.85, y)); // false: no AO (merging with plain parts)
}
// rounded rectangle in plan whose front edge (world +z) bows out by `bow` at the middle
function bowRect(w, d, r, bow = 0) {
  const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, yf = -d / 2, yb = d / 2;
  s.moveTo(x0 + r, yf);
  if (bow) s.quadraticCurveTo(0, yf - 2 * bow, x1 - r, yf); else s.lineTo(x1 - r, yf);
  s.absarc(x1 - r, yf + r, r, -Math.PI / 2, 0); s.lineTo(x1, yb - r);
  s.absarc(x1 - r, yb - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, yb);
  s.absarc(x0 + r, yb - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, yf + r);
  s.absarc(x0 + r, yf + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const ellipseShape = (rx, rz, cx = 0, cz = 0) => { const s = new THREE.Shape(); s.absellipse(cx, -cz, rx, rz, 0, Math.PI * 2); return s; };
// all stickers, logos and grilles of an exhibit in one canvas: geo([px, py, pw, ph], w, h, x, y, z, flat)
// maps a pixel rect of the atlas onto a w × h plane (flat: lying on a top surface, else facing +z);
// the planes are merged into one mesh per moving part — same material kind as the other decals
function decalAtlas(W, H, draw, extra = {}) {
  const mat = new THREE.MeshStandardMaterial({ map: canvasTex(W, H, draw), transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...extra });
  const geo = ([px, py, pw, ph], w, h, x, y, z, flat = false, bend = null) => { // bend(x) → extra z (curved faces)
    const g = new THREE.PlaneGeometry(w, h, bend ? 24 : 1, 1), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (px + uv.getX(i) * pw) / W, 1 - (py + (1 - uv.getY(i)) * ph) / H);
    if (flat) g.rotateX(-Math.PI / 2);
    g.translate(x, y, z);
    if (bend) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend(p.getX(i))); }
    return g;
  };
  return { mat, geo };
}
// lid on its hinge pivot: shell box behind the pivot plane, the screen on its face (+z), a dark lip around the glass
function laptopLid(root, { W, LH, LT, r, mat, hingeY, hingeZ, y0 = 0, screen, lip = 0.03 }) {
  const lid = at(new THREE.Group(), 0, hingeY, hingeZ, root);
  const shellGeo = rgeo(W, LH, LT, r, 3);
  bakeAO(shellGeo, (x, y) => 0.75 + 0.25 * smooth01(-LH / 2, -LH / 2 + 0.3, y));
  at(shadowed(new THREE.Mesh(shellGeo, mat)), 0, y0 + LH / 2, -LT / 2, lid);
  const { w, h, x = 0, y, ...opts } = screen;
  const scr = new Screen(w, h, opts);
  at(scr.mesh, x, y, 0.004, lid);
  const t = lip;
  const lipGeos = [[0, h / 2 + t / 2, w + 2 * t, t], [0, -h / 2 - t / 2, w + 2 * t, t], [-w / 2 - t / 2, 0, t, h], [w / 2 + t / 2, 0, t, h]]
    .map(([dx, dy, sw, sh]) => place(bgeo(sw, sh, 0.004), x + dx, y + dy, 0.002));
  return { lid, scr, lipGeos };
}
// annular sector in plan: centre (cx, cz), radii r0 < r1, angles a0 < a1 (0 = toward −z, positive toward +x)
function arcShape(cx, cz, r0, r1, a0, a1) {
  const s = new THREE.Shape(), t0 = Math.PI / 2 - a0, t1 = Math.PI / 2 - a1; // shape y = −z
  s.moveTo(cx + r1 * Math.cos(t0), -cz + r1 * Math.sin(t0));
  s.absarc(cx, -cz, r1, t0, t1, true);
  s.lineTo(cx + r0 * Math.cos(t1), -cz + r0 * Math.sin(t1));
  s.absarc(cx, -cz, r0, t1, t0, false);
  s.closePath();
  return s;
}

MUSEUM.mod['lib/kit/laptop.js'] = { lapSlab, bowRect, ellipseShape, decalAtlas, laptopLid, arcShape };
})();
