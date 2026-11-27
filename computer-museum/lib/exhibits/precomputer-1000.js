// lib/exhibits/precomputer-1000.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'precomputer-1000' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { canvasTex, GROOVE, agedPlastic, bakeAO, smooth01, rgeo, bgeo, place, merged, contactShadows, shadowed, rbox, box, at } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// VTech PreComputer 1000 keyboard as on the exhibit: 5 rows, 19 mm pitch, every key its own aged tint (sampled
// from the photo, kinds = key index), dark sub-legend strips with calculator symbols on Q…O.
function layoutPreComputer() {
  const k = rowsToKeys([
    { z: 0, k: [['MULTIPLE\nCHOICE', 1], ...'1234567890'.split('').map(c => [c, 1]), ['←', 1.6], ['→', 1.75]] },
    { z: 1, k: [['HELP', 1.45], ...chars('Q W E R T Y U I O P'), ['+\n=', 1], ['REPEAT\n^', 2]] },
    { z: 2, k: [['LOCK\nBREAK', 1.75], ...chars('A S D F G H J K L'), [':\n;', 1], ['"\n\'', 1], ['ENTER ↵', 1.75]] },
    { z: 3, k: [['SHIFT', 2.25], ...chars('Z X C V B N M'), ['<\n,', 1], ['>\n.', 1], ['?\n/', 1], ['SHIFT', 2.25]] },
    { z: 4, k: [['LEFT PLAYER\nINS', 3.0], ['ERASE\nAC', 1], ['', 6.4], ['ANSWER', 1], ['RIGHT PLAYER\nDEL', 3.1]] },
  ]);
  k.forEach((key, i) => { key.kind = i; });
  return k;
}
// single-row 20-character dot-matrix LCD: activity names typed in, blinking cursor
function precomputerLCD(g, W, H, t) {
  g.fillStyle = '#a3ad8f'; g.fillRect(0, 0, W, H);
  const msgs = ['PRECOMPUTER 1000', 'HELLO! PRESS A KEY', 'TYPING COURSE', 'GENERAL KNOWLEDGE', 'SCIENCE QUIZ  10 PTS'];
  const i = Math.floor(t / 3) % msgs.length, s = msgs[i].slice(0, Math.floor((t % 3) * 14));
  g.font = 'bold 20px "Courier New", monospace'; g.textBaseline = 'middle'; g.fillStyle = '#26301f';
  const cw = 12.4;
  for (let c = 0; c < 20; c++) { g.fillStyle = 'rgba(38,48,31,0.07)'; g.fillRect(8 + c * cw, 4, cw - 2, H - 8); } // unlit cells
  g.fillStyle = '#26301f';
  [...s].forEach((ch, c) => g.fillText(ch, 8 + c * cw, H / 2 + 1));
  if (Math.floor(t * 2.5) % 2 === 0) g.fillRect(8 + s.length * cw, H - 8, cw - 2, 3);
}

// VTech PreComputer 1000, matched to the exhibit photo (scale from the 19 mm key pitch: 0.345 mm per photo px,
// ≈ 290 × 260 mm): royal blue shell with a carry handle and a cartridge rail on the left, raised light grey panel
// in three sections (logo, LCD in a blue frame, activity buttons), slate keyboard tray with two-tone aged keys.
// Shown tilted on an acrylic stand like the DS Lite. 1 unit = 100 mm.
function makePreComputer1000() {
  const root = new THREE.Group();
  const K = 0.00345, X = (px) => (px - 565) * K, Z = (py) => (py - 912) * K; // photo px → device space (front edge z = 0)
  // photo: blue #2a4d8f…#3f6eb1 (lit), grey #b8b4ac, tray #233344, LCD frame #264479; the warm hall light adds
  // yellow, so the greys are a touch cooler than the pipette
  const blue = agedPlastic(0x22469a, 0.5), frameBlue = agedPlastic(0x203f80, 0.5);
  const grey = agedPlastic(0xaaa9a6, 0.6), tray = agedPlastic(0x1f2c3c, 0.6);
  const btnBlue = agedPlastic(0x1d3566, 0.45), btnRed = agedPlastic(0xa4302a, 0.45), btnGreen = agedPlastic(0x1f4d3c, 0.45), btnYel = agedPlastic(0xd8b13c, 0.45);
  const BLACK = GROOVE;

  // pedestal and acrylic stand (as for the DS Lite)
  const PT = 0.5, TILT = 0.5, FZ = 1.35;
  at(rbox(3.7, PT, 3.3, 0.05, new THREE.MeshStandardMaterial({ color: 0x2e241f, roughness: 0.55 }), 4), 0, PT / 2, 0.1, root);
  at(box(3.72, 0.05, 3.32, new THREE.MeshStandardMaterial({ color: 0xe8a93c, roughness: 0.5 })), 0, PT - 0.12, 0.1, root);
  const dev = at(new THREE.Group(), 0, PT + 0.06, FZ, root);
  dev.rotation.x = TILT;
  const acrylic = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false });
  const DD = 2.6;
  at(box(1.5, 0.04, DD * 0.9, acrylic), 0, -0.025, -DD * 0.47, dev);
  at(box(2.4, 0.14, 0.04, acrylic), 0, 0.02, 0.03, dev);
  const back = new THREE.Vector3(0, -0.045, -DD * 0.9).applyAxisAngle(new THREE.Vector3(1, 0, 0), TILT).add(dev.position);
  const legH = back.y - PT;
  at(box(1.4, legH, 0.04, acrylic), 0, PT + legH / 2, back.z, root);
  at(box(1.4, 0.03, FZ - back.z, acrylic), 0, PT + 0.015, (FZ + back.z) / 2, root);

  // a flat part with per-corner radii in plan (photo px) and a small bevel, y = y0…y0 + h
  const shapeRR = (x0, y0, x1, y1, [tl, tr, br, bl], path = new THREE.Shape()) => { // shape space: X = x, Y = −z
    const L = X(x0), R = X(x1), B = -Z(y1), T = -Z(y0);
    path.moveTo(L + bl, B); path.lineTo(R - br, B); if (br) path.absarc(R - br, B + br, br, -Math.PI / 2, 0);
    path.lineTo(R, T - tr); if (tr) path.absarc(R - tr, T - tr, tr, 0, Math.PI / 2);
    path.lineTo(L + tl, T); if (tl) path.absarc(L + tl, T - tl, tl, Math.PI / 2, Math.PI);
    path.lineTo(L, B + bl); if (bl) path.absarc(L + bl, B + bl, bl, Math.PI, Math.PI * 1.5);
    return path;
  };
  const slab = (shape, y0, h, bev = 0.01) => new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.3, bevelSegments: 2, curveSegments: seg(8, 4) })
    .translate(0, 0, y0 + bev).rotateX(-Math.PI / 2);
  const part = (geo, mat, h, y0) => { bakeAO(geo, (x, y) => 0.6 + 0.4 * smooth01(y0, y0 + h * 0.8, y)); return shadowed(new THREE.Mesh(geo, mat)); };

  // ---------------- blue shell with the carry handle, cartridge rail ----------------
  const SH = 0.22, TH = 0.2;
  const outline = shapeRR(145, 158, 985, 580, [0.03, 0.14, 0, 0]);
  outline.holes.push(shapeRR(835, 222, 910, 515, [0.085, 0.085, 0.085, 0.085], new THREE.Path()));
  dev.add(part(slab(outline, 0, SH, 0.014), blue, SH, 0));
  dev.add(part(slab(shapeRR(145, 222, 180, 570, [0.02, 0.01, 0.01, 0.02]), SH - 0.02, 0.07), blue, 0.07, SH - 0.02));
  // ---------------- keyboard tray ----------------
  dev.add(part(slab(shapeRR(145, 578, 985, 912, [0.01, 0.01, 0.05, 0.05]), 0, TH, 0.014), tray, TH, 0));

  // ---------------- raised grey panel: logo section, LCD row (blue frame), button section ----------------
  const GY = SH, GH = 0.1;
  const greyGeo = [
    slab(shapeRR(178, 200, 805, 333, [0.03, 0.03, 0.006, 0.006]), GY, GH, 0.008),
    slab(shapeRR(178, 421, 805, 563, [0.006, 0.006, 0.03, 0.03]), GY, GH, 0.008),
    slab(shapeRR(178, 336, 288, 419, [0.006, 0.006, 0.006, 0.006]), GY, GH, 0.008),
    slab(shapeRR(694, 336, 805, 419, [0.006, 0.006, 0.006, 0.006]), GY, GH, 0.008),
  ];
  greyGeo.forEach(g => bakeAO(g, (x, y) => 0.7 + 0.3 * smooth01(GY, GY + GH, y)));
  dev.add(shadowed(new THREE.Mesh(mergeGeometries(greyGeo), grey)));
  dev.add(part(slab(shapeRR(290, 337, 692, 418, [0.01, 0.01, 0.01, 0.01]), GY, GH - 0.018, 0.006), frameBlue, GH, GY));
  const cx = (a, b) => X((a + b) / 2), cz = (a, b) => Z((a + b) / 2), wx = (a, b) => (b - a) * K;
  const top = GY + GH;
  const darks = [
    place(bgeo(wx(178, 805) - 0.01, 0.078, wx(200, 563) - 0.01), cx(178, 805), GY + 0.039, cz(200, 563)),             // shows in the seams
    place(rgeo(wx(340, 640), 0.006, wx(356, 396), 0.006), cx(340, 640), top - 0.015, cz(356, 396)),                  // LCD bezel
    place(bgeo(0.012, 0.03, 0.3), X(145) - 0.004, SH / 2 + 0.02, cz(300, 500)),                                         // cartridge slot (left side)
    place(rgeo(0.05, 0.006, 0.2, 0.01), X(698), top + 0.001, cz(462, 518)),                                          // contrast slider slot
  ];
  const BTN_X = [...Array.from({ length: 10 }, (_, i) => 280 + 35 * i), 630, 663];
  for (const px of BTN_X) darks.push(place(rgeo(0.058, 0.006, 0.165, 0.025), X(px), top + 0.001, cz(468, 514)));
  dev.add(merged(darks, BLACK));
  const capsule = (px) => place(rgeo(0.042, 0.036, 0.145, 0.02), X(px), top + 0.012, cz(470, 512));
  dev.add(merged(BTN_X.slice(0, 10).map(capsule), btnBlue));
  dev.add(merged([capsule(630)], btnRed));
  dev.add(merged([capsule(663)], btnGreen));
  dev.add(merged([place(rgeo(0.04, 0.03, 0.065, 0.012), X(698), top + 0.012, cz(472, 494))], btnYel));

  // the LCD: one row of 20 characters
  const scr = new Screen(wx(345, 635), wx(360, 392), { res: [264, 28], pixel: true, fps: 8, offColor: 0x5d6552, glow: 0xb8c4a0, draw: precomputerLCD });
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, cx(345, 635), top - 0.011, cz(360, 392), dev);

  // print on the panel: one canvas in photo px (2 px per photo px) over the whole panel
  const P0x = 178, P0y = 200, PW = 627, PH = 363;
  const print = canvasTex(PW * 2, PH * 2, (g) => {
    g.scale(2, 2); g.translate(-P0x, -P0y);
    const ink = '#262c44';
    // PRE (outlined, striped) COMPUTER (outlined) 1000 (solid) ®, rule, VTECH badge
    g.textBaseline = 'alphabetic';
    const parts = [['PRE', 'italic 900 30px Arial, sans-serif'], ['COMPUTER', '300 27px Arial, sans-serif'], ['1000', '900 27px Arial, sans-serif']];
    const ws = parts.map(([t, f]) => { g.font = f; return g.measureText(t).width; });
    const sx = 352 / ws.reduce((a, b) => a + b, 0); // squeeze to the photo span
    g.save(); g.translate(425, 257); g.scale(sx, 1);
    let x = 0;
    parts.forEach(([t, f], i) => {
      g.font = f;
      if (i === 0) { g.fillStyle = '#c3c6cf'; g.fillText(t, x, 0); g.strokeStyle = '#4e5a86'; g.lineWidth = 1.2; g.strokeText(t, x, 0); }
      else if (i === 1) { g.strokeStyle = ink; g.lineWidth = 1.1; g.strokeText(t, x, 0); }
      else { g.fillStyle = ink; g.fillText(t, x, 0); }
      x += ws[i];
    });
    g.restore();
    g.fillStyle = ink; g.font = '600 11px Arial'; g.fillText('®', 779, 243);
    g.fillRect(425, 261, 352, 1.6);
    g.lineWidth = 1.2; g.strokeRect(704, 268, 40, 18); g.font = 'italic 900 11px Arial'; g.fillText('VTECH', 706, 282);
    g.font = '700 7px Arial'; g.fillText('EDUCATIONAL™', 748, 276); g.fillText('ELECTRONICS', 748, 285);
    // home-row letters on the blue LCD frame
    g.fillStyle = '#dfe4f2'; g.font = '700 9px Arial'; g.textAlign = 'center';
    [...'ASDFJKL'].forEach((c, i) => g.fillText(c, 392 + i * 26.7, 412));
    // activity labels, slanted up to the right
    g.fillStyle = ink; g.textAlign = 'left'; g.font = '700 6.5px Arial';
    ['TYPING COURSE', 'COMPUTER DRILL', 'GENERAL KNOWLEDGE', 'HISTORY', 'GEOGRAPHY', 'SCIENCE', 'MATHS', 'GAMES', 'CALCULATOR', 'CARTRIDGE']
      .forEach((s, i) => { g.save(); g.translate(276 + 35 * i, 462); g.rotate(-0.95); g.fillText(s, 0, 0); g.restore(); });
    g.textAlign = 'center'; g.font = '700 6px Arial';
    g.fillText('OFF', 630, 524); g.fillText('ON', 663, 524);
    g.fillText('DISPLAY', 699, 446); g.fillText('CONTRAST', 699, 454); g.fillText('HIGH', 699, 465); g.fillText('LOW', 699, 525);
    g.fillStyle = '#6a1f18'; g.fillRect(270, 542, 20, 6);
    g.fillStyle = ink; g.textAlign = 'left'; g.fillText('CAPS LOCK', 294, 548);
  });
  const printMesh = new THREE.Mesh(new THREE.PlaneGeometry(PW * K, PH * K).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
    map: print, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  }));
  at(printMesh, cx(178, 805), top + 0.0015, cz(200, 563), dev);

  // ---------------- keyboard: two-tone aged keys, colours sampled per key from the photo ----------------
  // (medians of each key top, 35 % less saturated: the warm hall light pushes them back toward yellow)
  const KEY_COLORS = [
    '#7a7461', '#888270', '#c4bca1', '#958f7b', '#cac3a7', '#c7c1a6', '#9d9783', '#a49f93', '#cdc5a9', '#a29d8f', '#c2ba9d', '#c9c7b3', '#c6c3ae',
    '#888477', '#837d6b', '#b4ad92', '#8b8572', '#b9b296', '#c4bea4', '#9d998d', '#969080', '#c8c2a6', '#938d7b', '#c1ba9e', '#b6af93', '#bfb89c',
    '#837e72', '#8c8778', '#b5ad90', '#87816f', '#bcb498', '#bdb599', '#8f8876', '#9a9481', '#c7c0a4', '#948e7b', '#c5bea2', '#b3aa8e', '#cac8b3',
    '#7c7360', '#7a7361', '#b6af91', '#928d7f', '#b6af93', '#b9b298', '#9e998b', '#968f7d', '#c0b89c', '#958e7a', '#bbb398', '#c9c9c3',
    '#bab296', '#817a66', '#c1b99d', '#c3bb9f', '#c0baa0',
  ];
  const SUB = { Q: '=', W: '÷', E: '−', R: '×', T: '+', Y: 'M+', U: 'MR', I: 'M−', O: 'MC' };
  const u = 55 * K, keys = layoutPreComputer();
  const S = buildSculptedKeys({
    keys, u, keyH: 0.085, taper: [0.84, 0.8], gap: 0.1,
    colors: Object.fromEntries(KEY_COLORS.map((c, i) => [i, c])), plateColor: '#1f2b39',
    plateSize: [14.5 * u + 0.05, 5 * u + 0.05], PPU: 96, roughness: 0.6,
    paint: (g, k, x, y, w, h) => {
      const L = k.label; if (!L) return true;
      g.fillStyle = '#25231d'; g.textBaseline = 'top';
      if (L.length === 1) {
        g.font = '500 24px Arial'; g.fillText(L, x + w * 0.3, y + h * 0.1);
        if (SUB[L]) {
          g.fillStyle = '#3a3a3c'; g.fillRect(x + w * 0.3, y + h * 0.66, w * 0.4, h * 0.18);
          g.fillStyle = '#e8e4d8'; g.font = '700 9px Arial'; g.textAlign = 'center'; g.fillText(SUB[L], x + w * 0.5, y + h * 0.675);
        }
        return true;
      }
      const lines = L.split('\n');
      if (lines.every(s => s.length === 1)) { // symbol over symbol
        g.font = '500 17px Arial'; g.fillText(lines[0], x + w * 0.22, y + h * 0.08); g.fillText(lines[1], x + w * 0.22, y + h * 0.48);
        return true;
      }
      g.font = '700 10px Arial';
      if (L === '←' || L === '→') { g.font = '700 22px Arial'; g.fillText(L, x + w * 0.4, y + h * 0.12); return true; }
      lines.forEach((s, i) => g.fillText(s, x + w * 0.1, y + h * (0.12 + i * 0.42)));
      return true;
    },
  });
  const kx0 = 170, kz0 = 615;
  const kcx = X(kx0) + S.W / 2, kcz = Z(kz0) + S.D / 2;
  at(S.plate, kcx, TH + 0.001, kcz, dev);
  at(S.keys, kcx, TH + 0.001, kcz, dev);

  root.add(contactShadows([[0, 0.004, 0.1, 4.1, 3.7], [0, PT + 0.003, FZ - 1.1, 3.0, 2.4]]));
  return { group: root, screens: [scr], view: { y: 1.25, dist: 8.2 } };
}

MUSEUM.mod['lib/exhibits/precomputer-1000.js'] = { default: makePreComputer1000 };
})();
