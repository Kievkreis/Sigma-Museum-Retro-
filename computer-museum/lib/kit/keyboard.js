// lib/kit/keyboard.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Keyboards: layouts → keys, merged keycaps (buildKeyboard) and the sculpted one-mesh keyboard (buildSculptedKeys).
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { RoundedBoxGeometry } = MUSEUM.mod['three/addons/geometries/RoundedBoxGeometry.js'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { Q, seg: segs } = MUSEUM.mod['lib/quality.js'];
const { makeCanvas, canvasTex, GROOVE, microNormal, agedPlastic, smooth01, shadowed, rbox, box } = MUSEUM.mod['lib/kit/core.js'];

/* =====================================================================
   Keyboard builder — keys merged per material, all legends on one texture
   ===================================================================== */
const chars = (s) => s.split(' ').map(c => [c]);
function rowsToKeys(rows) {
  const keys = [];
  for (const r of rows) {
    let x = r.x || 0;
    for (const it of r.k) {
      if (typeof it === 'number') { x += it; continue; }
      const [label, w = 1, kind = 0, tall = 1] = it;
      keys.push({ x, z: r.z, w, h: (r.h || 1) * tall, label, kind });
      x += w;
    }
  }
  return keys;
}
function layoutFull({ apple = false, fnH = 1, nav = true } = {}) {
  const F = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ['F' + (a + i), 1, 1]);
  const z0 = fnH + 0.5;
  const rows = [
    { z: 0, h: fnH, k: [['Esc', 1, 1], 1, ...F(1, 4), 0.5, ...F(5, 8), 0.5, ...F(9, 12)] },
    { z: z0, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), [apple ? 'delete' : 'Backspace', 2, 1]] },
    { z: z0 + 1, k: [[apple ? 'tab' : 'Tab', 1.5, 1], ...chars('Q W E R T Y U I O P [ ]'), ['\\', 1.5]] },
    { z: z0 + 2, k: [[apple ? 'caps lock' : 'Caps\nLock', 1.75, 1], ...chars("A S D F G H J K L ; '"), [apple ? 'return' : 'Enter', 2.25, 1]] },
    { z: z0 + 3, k: [[apple ? 'shift' : 'Shift', 2.25, 1], ...chars('Z X C V B N M , . /'), [apple ? 'shift' : 'Shift', 2.75, 1]] },
    { z: z0 + 4, k: apple
      ? [['ctrl', 1.5, 1], ['option', 1.25, 1], ['⌘', 1.5, 1], ['', 6.5], ['⌘', 1.5, 1], ['option', 1.25, 1], ['ctrl', 1.5, 1]]
      : [['Ctrl', 1.5, 1], 1, ['Alt', 1.5, 1], ['', 7], ['Alt', 1.5, 1], 1, ['Ctrl', 1.5, 1]] },
  ];
  let nx = 15.5;
  if (nav) {
    rows.push(
      { z: 0, h: fnH, x: 15.5, k: [['Prt\nSc', 1, 1], ['Scr\nLk', 1, 1], ['Pause', 1, 1]] },
      { z: z0, x: 15.5, k: [['Ins', 1, 1], ['Home', 1, 1], ['Pg\nUp', 1, 1]] },
      { z: z0 + 1, x: 15.5, k: [['Del', 1, 1], ['End', 1, 1], ['Pg\nDn', 1, 1]] },
      { z: z0 + 3, x: 16.5, k: [['↑', 1, 1]] },
      { z: z0 + 4, x: 15.5, k: [['←', 1, 1], ['↓', 1, 1], ['→', 1, 1]] },
    );
    nx = 19;
  }
  rows.push(
    { z: z0, x: nx, k: [[apple ? 'clear' : 'Num', 1, 1], ['/', 1, 1], ['*', 1, 1], ['-', 1, 1]] },
    { z: z0 + 1, x: nx, k: [...chars('7 8 9'), ['+', 1, 1, 2]] },
    { z: z0 + 2, x: nx, k: chars('4 5 6') },
    { z: z0 + 3, x: nx, k: [...chars('1 2 3'), [apple ? 'enter' : 'Enter', 1, 1, 2]] },
    { z: z0 + 4, x: nx, k: [['0', 2], ['.']] },
  );
  return rowsToKeys(rows);
}
function layoutLaptop() {
  const fw = 14.5 / 16;
  const rows = [
    { z: 0, h: 0.62, k: ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'Num\nLk', 'Scr\nLk', 'Pause', 'Ins', 'Del'].map(l => [l, fw, 1]) },
    { z: 0.62, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['Back\nSpace', 1.5, 1]] },
    { z: 1.62, k: [['Tab', 1.5, 1], ...chars('Q W E R T Y U I O P [ ] \\')] },
    { z: 2.62, k: [['Caps\nLock', 1.75, 1], ...chars("A S D F G H J K L ; '"), ['Enter', 1.75, 1]] },
    { z: 3.62, k: [['Shift', 2.25, 1], ...chars('Z X C V B N M , . /'), ['Shift', 1.25, 1], ['↑', 1, 1]] },
    { z: 4.62, k: [['Ctrl', 1.25, 1], ['Fn', 1, 1], ['Alt', 1.25, 1], ['', 5.75], ['Alt', 1.25, 1], ['Ins', 1, 1], ['←', 1, 1], ['↓', 1, 1], ['→', 1, 1]] },
  ];
  return rowsToKeys(rows);
}
const keyGeoCache = new Map();
function keycapGeo(cw, cd, keyH, taper) {
  const k = [cw, cd, keyH, ...taper].map(v => v.toFixed(4)).join('|');
  if (!keyGeoCache.has(k)) {
    const g = new RoundedBoxGeometry(cw, keyH, cd, segs(2, 1), Math.min(0.016, cw / 2 - 1e-3, cd / 2 - 1e-3));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > keyH * 0.15) { p.setX(i, p.getX(i) * taper[0]); p.setZ(i, p.getZ(i) * taper[1]); }
    }
    g.computeVertexNormals();
    keyGeoCache.set(k, g);
  }
  return keyGeoCache.get(k);
}
function buildKeyboard({ keys, u, keyH = 0.06, mats, labelColors, caseMat = null, casePad = 0.09, caseH = 0.12,
                         taper = [0.9, 0.86], gap = 0.12, font = 'Arial, sans-serif', labelScale = 1 }) {
  let W = 0, D = 0;
  for (const k of keys) { W = Math.max(W, k.x + k.w); D = Math.max(D, k.z + k.h); }
  const Wu = W * u, Du = D * u;
  const g = new THREE.Group();
  let baseY = 0;
  if (caseMat) {
    const c = rbox(Wu + casePad * 2, caseH, Du + casePad * 2, 0.05, caseMat, 4);
    c.position.y = caseH / 2; g.add(c);
    const well = box(Wu + 0.02, 0.01, Du + 0.02, GROOVE);
    well.position.y = caseH + 0.001; g.add(well);
    baseY = caseH - 0.02;
  }
  const byKind = {};
  for (const k of keys) {
    const cw = (k.w - gap) * u, cd = (k.h - gap) * u;
    const geo = keycapGeo(cw, cd, keyH, taper).clone();
    geo.translate((k.x + k.w / 2) * u - Wu / 2, baseY + keyH / 2, (k.z + k.h / 2) * u - Du / 2);
    (byKind[k.kind] ||= []).push(geo);
  }
  for (const kind in byKind) {
    g.add(shadowed(new THREE.Mesh(mergeGeometries(byKind[kind]), mats[kind])));
  }
  // legends
  const PPU = 80;
  const tex = canvasTex(Math.ceil(W * PPU), Math.ceil(D * PPU), (ctx) => {
    ctx.textBaseline = 'top';
    for (const k of keys) {
      if (!k.label) continue;
      const topW = (k.w - gap) * taper[0], topD = (k.h - gap) * taper[1];
      const lx = (k.x + k.w / 2 - topW / 2 + 0.12) * PPU, ly = (k.z + k.h / 2 - topD / 2 + 0.09) * PPU;
      const lines = k.label.split('\n');
      const big = k.label.length <= 2;
      const size = (big ? 0.34 : 0.19) * PPU * labelScale;
      ctx.font = `${big ? 600 : 600} ${size}px ${font}`;
      ctx.fillStyle = labelColors[k.kind] ?? labelColors[0];
      lines.forEach((l, i) => ctx.fillText(l, lx, ly + i * size * 1.1));
    }
  });
  const legends = new THREE.Mesh(new THREE.PlaneGeometry(Wu, Du), new THREE.MeshStandardMaterial({
    map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  }));
  legends.rotation.x = -Math.PI / 2;
  legends.position.y = baseY + keyH + 0.001;
  g.add(legends);
  return { group: g, width: Wu + (caseMat ? casePad * 2 : 0), depth: Du + (caseMat ? casePad * 2 : 0), topY: baseY + keyH };
}
/* Sculpted keyboard (realism kit): every keycap has the height and tilt of its row, key colours and legends
   live in one atlas texture, so all keys are ONE mesh / one draw call. Baked AO: keycap sides darken toward
   the plate (vertex colours), the plate has soft shadows around each key painted into its texture.
   Returns { keys, plate, W, D } in key-area space: x, z centred, y = 0 is the plate. */
function buildSculptedKeys({ keys, u, keyH, taper = [0.84, 0.8], gap = 0.1, row = () => 0, profile = [{ h: 1, tilt: 0 }],
                             colors, legendColor = '#3d3a33', plateColor = '#a49c88', plateSize, font = 'Arial, sans-serif',
                             PPU = 96, roughness = 0.58, paint = null }) {
  // paint(g, k, x, y, w, h): optional custom drawing of a key top (atlas px rect); return true to skip the default legend
  let W = 0, D = 0;
  for (const k of keys) { W = Math.max(W, k.x + k.w); D = Math.max(D, k.z + k.h); }
  const Wu = W * u, Du = D * u;
  const atlas = canvasTex(Math.ceil(W * PPU), Math.ceil(D * PPU), (g) => {
    g.textBaseline = 'top';
    for (const k of keys) {
      g.fillStyle = colors[k.kind] ?? colors[0];
      g.fillRect(k.x * PPU, k.z * PPU, k.w * PPU, k.h * PPU);
      g.fillStyle = Math.random() < 0.5 ? `rgba(255,250,235,${Math.random() * 0.07})` : `rgba(90,75,40,${Math.random() * 0.07})`;
      g.fillRect(k.x * PPU, k.z * PPU, k.w * PPU, k.h * PPU); // each key aged a little differently
      const topW = (k.w - gap) * taper[0], topD = (k.h - gap) * taper[1];
      if (paint) {
        g.save();
        const done = paint(g, k, (k.x + k.w / 2 - topW / 2) * PPU, (k.z + k.h / 2 - topD / 2) * PPU, topW * PPU, topD * PPU);
        g.restore(); g.textBaseline = 'top';
        if (done) continue;
      }
      if (!k.label) continue;
      const lx = (k.x + k.w / 2 - topW / 2 + 0.1) * PPU, ly = (k.z + k.h / 2 - topD / 2 + 0.08) * PPU;
      const lines = k.label.split('\n'), size = (k.label.length <= 2 ? 0.2 : 0.12) * PPU;
      g.font = `500 ${size}px ${font}`; g.fillStyle = legendColor;
      lines.forEach((l, i) => g.fillText(l, lx, ly + i * size * 1.15));
    }
  });
  // all keycaps written straight into one buffer (no per-key clone/merge: ~2× faster build)
  const caps = keys.map((k) => {
    const p = profile[row(k)] || profile[0], H = keyH * p.h;
    return { k, p, H, geo: keycapGeo((k.w - gap) * u, (k.h - gap) * u, H, taper) }; // cached, non-indexed
  });
  const total = caps.reduce((n, c) => n + c.geo.attributes.position.count, 0);
  const P = new Float32Array(total * 3), N = new Float32Array(total * 3), UV = new Float32Array(total * 2), CO = new Float32Array(total * 3);
  let o = 0;
  for (const { k, p, H, geo } of caps) {
    const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, n = pos.length / 3;
    const c = Math.cos(p.tilt), s = Math.sin(p.tilt), cx = k.x + k.w / 2, cz = k.z + k.h / 2;
    const tx = cx * u - Wu / 2, ty = H / 2, tz = cz * u - Du / 2;
    for (let i = 0; i < n; i++, o++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
      P[o * 3] = x + tx; P[o * 3 + 1] = y * c - z * s + ty; P[o * 3 + 2] = y * s + z * c + tz; // rotateX(tilt), move
      N[o * 3] = nor[i * 3]; N[o * 3 + 1] = ny * c - nz * s; N[o * 3 + 2] = ny * s + nz * c;
      UV[o * 2] = (cx + x / u) / W; UV[o * 2 + 1] = 1 - (cz + z / u) / D; // this key's cell of the atlas
      CO[o * 3] = CO[o * 3 + 1] = CO[o * 3 + 2] = 0.58 + 0.42 * smooth01(0, 0.75, (y + H / 2) / H); // AO toward the plate
    }
  }
  const keyGeo = new THREE.BufferGeometry();
  keyGeo.setAttribute('position', new THREE.BufferAttribute(P, 3)); keyGeo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  keyGeo.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); keyGeo.setAttribute('color', new THREE.BufferAttribute(CO, 3));
  const keyMesh = shadowed(new THREE.Mesh(keyGeo, new THREE.MeshStandardMaterial({
    map: atlas, vertexColors: true, roughness, normalMap: microNormal, normalScale: new THREE.Vector2(0.15, 0.15), envMapIntensity: 0.5,
  })));
  // plate with a soft shadow around every key
  const [PW, PD] = plateSize || [Wu, Du], PP = 40 / u; // px per world unit = 40 px per key
  const plateTex = canvasTex(Math.ceil(PW * PP), Math.ceil(PD * PP), (g, w, h) => {
    g.fillStyle = plateColor; g.fillRect(0, 0, w, h);
    const sh = makeCanvas(w, h), s = sh.getContext('2d');
    s.fillStyle = '#1e160c';
    const ox = (PW - Wu) / 2 * PP, oz = (PD - Du) / 2 * PP;
    for (const k of keys) s.fillRect(ox + (k.x + gap / 2) * u * PP, oz + (k.z + gap / 2) * u * PP, (k.w - gap) * u * PP, (k.h - gap) * u * PP);
    g.filter = `blur(${4 * Q.tex}px)`; g.globalAlpha = 0.6; g.drawImage(sh, 0, 0);
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD).rotateX(-Math.PI / 2), agedPlastic(0xffffff, 0.85, { map: plateTex }));
  plate.receiveShadow = true;
  return { keys: keyMesh, plate, W: Wu, D: Du };
}

MUSEUM.mod['lib/kit/keyboard.js'] = { chars, rowsToKeys, layoutFull, layoutLaptop, keyGeoCache, keycapGeo, buildKeyboard, buildSculptedKeys };
})();
