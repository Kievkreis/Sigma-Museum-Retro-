// lib/kit/handheld.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Handheld kit (wave 4: Citizen SR-260, Tetris Apollo, Nokia, Siemens …): a museum pedestal, a tilted acrylic easel
// so the face looks at the visitor (as the DS Lite stands), press-able keys merged into one mesh, LCD drawing helpers.
// Scene units: the device is shown larger than life, every exhibit picks its own mm → units scale.
const THREE = MUSEUM.mod['three'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { canvasTex, roundRect, rbox, box, at } = MUSEUM.mod['lib/kit/core.js'];
const { seg: segs } = MUSEUM.mod['lib/quality.js'];

// shared by all handhelds: same kinds as the DS Lite pedestal → no new shader programs
const PEDESTAL = new THREE.MeshStandardMaterial({ color: 0x2e241f, roughness: 0.55 });
const BAND = new THREE.MeshStandardMaterial({ color: 0xe8a93c, roughness: 0.5 });
const ACRYLIC = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false });

// dark pedestal with the museum-orange band; returns the height of its top
function pedestal(root, { w = 5.4, d = 3.8, top = 0.62, z = 0.1 } = {}) {
  at(rbox(w, top, d, 0.05, PEDESTAL, 4), 0, top / 2, z, root);
  at(box(w + 0.02, 0.05, d + 0.02, BAND), 0, top - 0.12, z, root);
  return top;
}
// acrylic easel on the pedestal. The device lies in the returned group's x–z plane: origin = the middle of its
// bottom (front) edge, face up (+y), the top of the device toward −z; the group is tilted back by `tilt` rad.
// W: device width, L: its length along z, fz: where the front edge stands on the pedestal.
function easel(root, { W, L, top, tilt = 0.9, fz = 1.0, lip = 0.12 }) {
  const dev = at(new THREE.Group(), 0, top + 0.06, fz, root);
  dev.rotation.x = tilt;
  at(box(W * 0.8, 0.04, L * 0.9, ACRYLIC), 0, -0.025, -L * 0.46, dev);   // back plate
  at(box(W * 0.8, lip, 0.04, ACRYLIC), 0, lip / 2 - 0.05, 0.03, dev);   // front lip the device rests on
  const back = new THREE.Vector3(0, -0.045, -L * 0.82).applyAxisAngle(new THREE.Vector3(1, 0, 0), tilt).add(dev.position);
  const legH = back.y - top;
  at(box(W * 0.76, legH, 0.04, ACRYLIC), 0, top + legH / 2, back.z, root);
  at(box(W * 0.76, 0.03, fz - back.z + 0.05, ACRYLIC), 0, top + 0.015, (fz + back.z) / 2, root);
  return { dev, back };
}
// rectangle in plan with its own corner radii [top-left, top-right, bottom-right, bottom-left] as seen from the front
// (top = −z); shape y = −z, as in ExtrudeGeometry after rotateX(−π/2)
function planRect(w, d, [tl, tr, br, bl]) {
  const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, y0 = -d / 2, y1 = d / 2;
  s.moveTo(x0 + bl, y0); s.lineTo(x1 - br, y0); s.absarc(x1 - br, y0 + br, br, -Math.PI / 2, 0);
  s.lineTo(x1, y1 - tr); s.absarc(x1 - tr, y1 - tr, tr, 0, Math.PI / 2);
  s.lineTo(x0 + tl, y1); s.absarc(x0 + tl, y1 - tl, tl, Math.PI / 2, Math.PI);
  s.lineTo(x0, y0 + bl); s.absarc(x0 + bl, y0 + bl, bl, Math.PI, Math.PI * 1.5);
  return s;
}
// flat slab with rounded corners in plan and bevelled edges: y = y0 … y0 + h, centred at (cx, cz);
// r: one radius or [tl, tr, br, bl] (planRect)
function slab(w, d, h, r, { bev = 0.02, y0 = 0, cx = 0, cz = 0, curve = 6 } = {}) {
  const rs = [r].flat(), rmin = Math.min(...rs);
  bev = Math.min(bev, h / 2 - 1e-4, rmin - 1e-4);
  const shape = rs.length === 4 ? planRect(w - 2 * bev, d - 2 * bev, rs.map(v => Math.max(1e-4, v - bev))) : roundRect(w - 2 * bev, d - 2 * bev, Math.max(1e-4, r - bev));
  return new THREE.ExtrudeGeometry(shape,
    { depth: Math.max(1e-4, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: segs(curve, 3) })
    .translate(0, 0, y0 + bev).rotateX(-Math.PI / 2).translate(cx, 0, cz);
}

// Keys in one mesh, one material: each key is a slab whose top shows its own cell of a legend atlas (planar UVs
// from above; the sides pick up the cell's edge = the key colour). A press moves that key's vertices down —
// the buffer is rewritten only while a key moves.
// keys: [{ name, x, z, w, d, h, r, rot?, y?, color, paint(g, w, h), geo?, make? }], cols × rows atlas of cw × ch px cells; non-indexed geo
// (a slab, or e.g. a dome `.toNonIndexed()`) so all keys merge
// shade: how much the painted cell darkens toward its edge (a domed look); low for flat caps
function keyPad(keys, { cols = 8, cw = 128, ch = 80, roughness = 0.45, envMapIntensity = 1, bev = 0.006, depth = 0.025, shade = 0.22 } = {}) {
  const rows = Math.ceil(keys.length / cols), AW = cols * cw, AH = rows * ch;
  const tex = canvasTex(AW, AH, (g) => keys.forEach((k, i) => {
    const x0 = (i % cols) * cw, y0 = Math.floor(i / cols) * ch;
    g.save(); g.translate(x0, y0);
    g.fillStyle = k.color; g.fillRect(0, 0, cw, ch);
    const sh = g.createRadialGradient(cw / 2, ch * 0.35, 0, cw / 2, ch / 2, cw * 0.62); // soft highlight on the cap
    sh.addColorStop(0, `rgba(255,255,255,${shade * 0.27})`); sh.addColorStop(1, `rgba(0,0,0,${shade})`);
    g.fillStyle = sh; g.fillRect(0, 0, cw, ch);
    g.beginPath(); g.rect(0, 0, cw, ch); g.clip();
    k.paint?.(g, cw, ch);
    g.restore();
  }));
  const ranges = [], geos = keys.map((k, i) => {
    // geo: any shape, already at (x, z); otherwise make() (non-indexed, w × d footprint at the origin) or a slab,
    // built at the origin, turned by rot (rad) and moved to (x, y = 0, z)
    const geo = k.geo ?? k.make?.(k) ?? slab(k.w, k.d, k.h, k.r ?? Math.min(k.w, k.d) / 2, { bev: k.bev ?? bev, curve: 8 });
    const cx = k.geo ? k.x : 0, cz = k.geo ? k.z : 0, p = geo.attributes.position, uv = geo.attributes.uv;
    const u0 = (i % cols) / cols, v0 = 1 - (Math.floor(i / cols) + 1) / rows, inset = 0.04;
    for (let j = 0; j < p.count; j++) {
      const fx = Math.min(1 - inset, Math.max(inset, (p.getX(j) - cx) / k.w + 0.5)), fz = Math.min(1 - inset, Math.max(inset, (p.getZ(j) - cz) / k.d + 0.5));
      uv.setXY(j, u0 + fx / cols, v0 + (1 - fz) / rows);
    }
    if (!k.geo) geo.rotateY(k.rot ?? 0).translate(k.x, k.y ?? 0, k.z);
    return geo;
  });
  let start = 0;
  for (const g of geos) { ranges.push([start, g.attributes.position.count]); start += g.attributes.position.count; }
  const geo = mergeGeometries(geos); geos.forEach(g => g.dispose());
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness, envMapIntensity }));
  mesh.receiveShadow = true; // small parts: no shadow casting
  const pos = geo.attributes.position, base = Float32Array.from(pos.array), off = new Float32Array(keys.length), held = new Float32Array(keys.length);
  const byName = new Map(keys.map((k, i) => [k.name, i]));
  // the face of the pick → key index: the key whose footprint holds the hit point (device-local)
  const keyAt = (lx, lz) => keys.findIndex((k) => {
    const c = Math.cos(k.rot ?? 0), s = Math.sin(k.rot ?? 0), dx = lx - k.x, dz = lz - k.z; // into the key's own frame
    return Math.abs(dx * c - dz * s) <= k.w / 2 && Math.abs(dx * s + dz * c) <= k.d / 2;
  });
  return {
    mesh, keys, byName, keyAt,
    press(i, down) { held[i] = down ? 1 : 0; },
    tick(dt) { // true while a key moves
      const k = Math.min(1, dt * 30); let moved = false;
      for (let i = 0; i < keys.length; i++) {
        const t = -held[i] * depth, d = t - off[i];
        if (d === 0) continue;
        off[i] = Math.abs(d) < 1e-5 ? t : off[i] + d * k;
        const [s, n] = ranges[i];
        for (let j = s; j < s + n; j++) pos.array[j * 3 + 1] = base[j * 3 + 1] + off[i];
        moved = true;
      }
      if (moved) pos.needsUpdate = true;
      return moved;
    },
  };
}

// seven-segment digit (LCD): ox, oy = top-left, w × h cell, a slight italic slant
const SEG7 = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', E: 'adefg', r: 'eg', o: 'cdeg', ' ': '', P: 'abefg', H: 'bcefg', L: 'def', A: 'abcefg', d: 'bcdeg', n: 'ceg', t: 'defg', b: 'cdefg', C: 'adef' };
function seg7(g, ch, ox, oy, w, h, { t = w * 0.18, slant = 0.1, dot = false } = {}) {
  const on = SEG7[ch] ?? '', hh = h / 2;
  const sx = (x, y) => [ox + x + (h - y) * slant, oy + y];
  const bar = (x0, y0, x1, y1) => { // horizontal or vertical bar with pointed ends
    g.beginPath();
    if (y0 === y1) { const p = [sx(x0, y0), sx(x0 + t / 2, y0 - t / 2), sx(x1 - t / 2, y0 - t / 2), sx(x1, y0), sx(x1 - t / 2, y0 + t / 2), sx(x0 + t / 2, y0 + t / 2)]; p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
    else { const p = [sx(x0, y0), sx(x0 + t / 2, y0 + t / 2), sx(x0 + t / 2, y1 - t / 2), sx(x0, y1), sx(x0 - t / 2, y1 - t / 2), sx(x0 - t / 2, y0 + t / 2)]; p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
    g.closePath(); g.fill();
  };
  const L = t / 2 + 0.5, R = w - t / 2 - 0.5, gp = 0.6;
  if (on.includes('a')) bar(L + gp, t / 2, R - gp, t / 2);
  if (on.includes('g')) bar(L + gp, hh, R - gp, hh);
  if (on.includes('d')) bar(L + gp, h - t / 2, R - gp, h - t / 2);
  if (on.includes('f')) bar(L, t / 2 + gp, L, hh - gp);
  if (on.includes('b')) bar(R, t / 2 + gp, R, hh - gp);
  if (on.includes('e')) bar(L, hh + gp, L, h - t / 2 - gp);
  if (on.includes('c')) bar(R, hh + gp, R, h - t / 2 - gp);
  if (dot) { const [x, y] = sx(w + t * 0.2, h - t / 2); g.beginPath(); g.arc(x, y, t * 0.55, 0, Math.PI * 2); g.fill(); }
}
// an unlit (reflective) LCD on a Screen: no gloss, no glow beyond the drawn image
const reflectiveLCD = (scr) => Object.assign(scr.mat, { clearcoat: 0, roughness: 1, envMapIntensity: 0, specularIntensity: 0, toneMapped: false });

MUSEUM.mod['lib/kit/handheld.js'] = { PEDESTAL, BAND, ACRYLIC, pedestal, easel, planRect, slab, keyPad, seg7, reflectiveLCD };
})();
