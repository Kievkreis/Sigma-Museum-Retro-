// lib/exhibits/compaq-slt.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'compaq-slt' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { canvasTex, GROOVE, RUBBER, CHROME, agedPlastic, bakeAO, aoFloor, rgeo, bgeo, place, merged, contactShadows, rbox, cyl, at, cable } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen, textScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// Compaq SLT/286 detachable keyboard, matched to the exhibit photo: light letter keys, grey modifiers,
// a separate right column, arrows and one lone key on the front ledge. Kind 0 = light, 1 = grey.
// Everything is at x, z ≥ 0 (atlas space for buildSculptedKeys).
function layoutCompaqSLT() {
  const X = 0.75, G = 1, fk = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ['F' + (a + i), 1, G]);
  const one = (z, x, label) => ({ z, x, k: [[label, 1, G]] });
  return rowsToKeys([
    { z: 0, x: X, k: [['Esc', 1, G], 0.25, ...fk(1, 4), 0.25, ...fk(5, 8), 0.25, ...fk(9, 12), 0.25, ['Del', 1, G]] },
    { z: 1, x: X, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['Back\nSpace', 2, G]] },
    { z: 2, x: X, k: [['Tab', 1.5, G], ...chars('Q W E R T Y U I O P [ ]'), ['Enter', 1.5, G, 2]] },
    { z: 3, x: X, k: [['Caps\nLock', 1.75, G], ...chars("A S D F G H J K L ; '"), ['\\', 0.75]] },
    { z: 4, x: X, k: [['Shift', 1.25, G], ['<', 1, G], ...chars('Z X C V B N M , . /'), ['Shift', 2.75, G]] },
    { z: 5, x: X + 1, k: [['Ctrl', 1.25, G], ['Alt', 1.5, G], ['', 7], ['Alt', 1.5, G], ['Ctrl', 1.25, G]] },
    ...['Pg\nUp', 'Pg\nDn', 'Home', 'End', 'Ins'].map((l, i) => one(i, X + 15.25, l)),
    one(5, X + 14.25, '↑'), one(6.05, X + 13.25, '←'), one(6.05, X + 14.25, '↓'), one(6.05, X + 15.25, '→'),
    one(6.05, 0, 'Fn'),
  ]);
}
// Compaq SLT/286, matched to the exhibit photo: aged grey-green plastic, detachable keyboard in a tray of the
// same plastic, black hinge blocks, screen set straight into the lid (docs/ARCHITECTURE.md «Реализм экспоната»)
function makeCompaqSLT() {
  const root = new THREE.Group();
  const gray = agedPlastic(0x8b9083, 0.68), grayD = agedPlastic(0x70756a, 0.72), dk = agedPlastic(0x2e2d2a, 0.6);
  const BLACK = GROOVE;

  // logos: one atlas, 2 cells of 256×128 (embossed tone-on-tone on the lid, light on the dark front window)
  const logos = canvasTex(512, 128, (g) => {
    g.font = 'italic 900 46px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,252,238,0.35)'; g.fillText('COMPAQ', 129, 66); // lit lower edge of the emboss
    g.fillStyle = 'rgba(70,68,56,0.55)'; g.fillText('COMPAQ', 128, 64);
    g.fillStyle = 'rgba(70,68,56,0.4)'; g.fillRect(28, 96, 200, 3);       // rule under the name
    g.fillStyle = '#8e8c84'; g.fillText('COMPAQ', 384, 64);
  });
  const logoMat = new THREE.MeshStandardMaterial({ map: logos, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const logo = (cell, w, h) => {
    const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, cell * 0.5 + uv.getX(i) * 0.5);
    return new THREE.Mesh(geo, logoMat);
  };

  // ---------------- base ----------------
  const BW = 3.4, BH = 0.6, BD = 2.6, TOP = 0.02 + BH, fz = BD / 2;
  const base = rbox(BW, BH, BD, 0.05, gray, 3);
  bakeAO(base.geometry, aoFloor(BH, 0.25, 0.6));
  at(base, 0, 0.02 + BH / 2, 0, root);
  root.add(merged([[-1.5, 1.1], [1.5, 1.1], [-1.5, -1.1], [1.5, -1.1]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.07, 0.07, 0.02, seg(12, 6)), x, 0.01, z)), RUBBER));
  // front: floppy bay | dark window over buttons and LEDs | blank bay in two halves
  const zf = fz + 0.004;
  root.add(merged([
    place(bgeo(BW - 0.02, 0.012, 0.012), 0, 0.46, fz + 0.002),           // seam under the keyboard tray
    place(bgeo(1.02, 0.36, 0.008), -1.13, 0.255, fz + 0.001),            // seams around the floppy bay
    place(bgeo(1.02, 0.36, 0.008), 1.13, 0.255, fz + 0.001),             // and the blank bay
    place(bgeo(0.86, 0.03, 0.01), -1.13, 0.355, zf + 0.012),             // floppy slot
    place(bgeo(0.05, 0.018, 0.01), -0.27, 0.19, zf + 0.012),             // drive LED (off)
    ...[0.2, 0.3, 0.4].map(x => place(bgeo(0.05, 0.018, 0.01), x, 0.19, zf + 0.012)), // status LEDs
  ], BLACK));
  root.add(merged([
    place(rgeo(1.0, 0.34, 0.02, 0.008), -1.13, 0.255, zf),               // floppy bay
    place(rgeo(1.0, 0.165, 0.02, 0.008), 1.13, 0.34, zf),                // blank bay, upper half
    place(rgeo(1.0, 0.165, 0.02, 0.008), 1.13, 0.17, zf),                // and lower half
    place(rgeo(1.12, 0.17, 0.016, 0.008), 0, 0.17, zf),                  // centre, below the window
  ], grayD));
  root.add(merged([
    place(rgeo(0.32, 0.07, 0.02, 0.01), -1.13, 0.355, zf + 0.012),       // floppy shutter
    place(rgeo(0.16, 0.07, 0.03, 0.03), -0.83, 0.17, zf + 0.012),        // floppy eject button
    place(rgeo(0.13, 0.075, 0.03, 0.012), -0.43, 0.19, zf + 0.012),      // power button
  ], gray));
  root.add(merged([place(rgeo(1.12, 0.15, 0.02, 0.01), 0, 0.355, zf)], dk)); // dark window
  at(logo(1, 0.44, 0.11), 0.05, 0.355, zf + 0.011, root);

  // ---------------- detachable keyboard in its tray ----------------
  const u = 0.183, keys = layoutCompaqSLT();
  const S = buildSculptedKeys({
    keys, u, keyH: 0.075, taper: [0.86, 0.82], gap: 0.1,
    profile: [{ h: 1, tilt: 0 }],
    colors: { 0: '#b8b9a5', 1: '#83877b' }, legendColor: '#34362f', plateColor: '#7e8376',
    plateSize: [17 * u + 0.08, 7.05 * u + 0.08], PPU: 80,
  });
  const KW = S.W + 0.2, KD = S.D + 0.18, KH = 0.06, kz = 0.4;
  const kcase = rbox(KW, KH, KD, 0.03, gray, 2);
  bakeAO(kcase.geometry, aoFloor(KH, 0.06, 0.7));
  at(kcase, 0, TOP + KH / 2, kz, root);
  at(S.plate, 0, TOP + KH + 0.001, kz, root);
  at(S.keys, 0, TOP + KH, kz, root);

  // ---------------- hinges: black blocks with a screw, a cable from the right one ----------------
  const hingeY = TOP + 0.14, hingeZ = -0.86;
  for (const sx of [-1, 1]) {
    at(rbox(0.26, 0.4, 0.4, 0.04, dk, 2), sx * 1.52, TOP + 0.15, hingeZ, root);
    const k = cyl(0.045, 0.045, 0.03, CHROME, 16); k.rotation.x = Math.PI / 2; k.castShadow = false;
    at(k, sx * 1.52, TOP + 0.24, hingeZ + 0.205, root);
  }
  root.add(cable([[1.64, TOP + 0.22, hingeZ + 0.1], [1.78, TOP + 0.3, hingeZ + 0.2], [1.8, TOP + 0.1, hingeZ + 0.35], [1.68, TOP + 0.02, hingeZ + 0.3]], 0.012, dk));
  at(rbox(2.7, 0.08, 0.3, 0.03, gray), 0, TOP + 0.03, hingeZ, root);

  // ---------------- lid: screen set straight into the plastic ----------------
  const lid = at(new THREE.Group(), 0, hingeY, hingeZ, root);
  at(rbox(3.04, 2.35, 0.16, 0.05, gray, 3), 0, 1.15, -0.08, lid);
  const SY = 1.32, SW = 2.02, SH = 1.5;
  lid.add(merged([ // a thin step down to the screen (the recess)
    place(bgeo(SW + 0.08, 0.04, 0.006), 0, SY + SH / 2 + 0.02, 0.003),
    place(bgeo(SW + 0.08, 0.04, 0.006), 0, SY - SH / 2 - 0.02, 0.003),
    place(bgeo(0.04, SH, 0.006), -SW / 2 - 0.02, SY, 0.003),
    place(bgeo(0.04, SH, 0.006), SW / 2 + 0.02, SY, 0.003),
  ], grayD));
  const scr = new Screen(SW, SH, {
    offColor: 0x151617, glow: 0xb8c8e8,
    draw: textScreen({
      bg: '#b6c3cc', fg: '#1d2a6a', font: 'bold 25px "Courier New", monospace', lh: 31,
      lines: ['COMPAQ SLT/286 Personal Computer', 'ROM BIOS Version 1.06', '', '640 KB Base Memory', '', 'COMPAQ Personal Computer MS-DOS', 'Version 3.31', '', 'Current date is Tue 1-01-1988', '', 'A>'],
    }),
  });
  at(scr.mesh, 0, SY, 0.004, lid);
  // latch recesses in the four corners, grilles under the screen
  lid.add(merged([
    ...[[-1.18, 2.22], [1.18, 2.22], [-1.18, 0.16], [1.18, 0.16]].map(([x, y]) => place(rgeo(0.17, 0.15, 0.006, 0.01), x, y, 0.003)),
    ...[0.3, 0.2].map(y => place(rgeo(0.46, 0.04, 0.006, 0.01), 0.2, y, 0.003)),
  ], grayD));
  lid.add(merged([...[0.3, 0.2].map(y => place(bgeo(0.42, 0.018, 0.004), 0.2, y, 0.0065))], BLACK));
  // the lower corners are scuffed dark
  lid.add(merged([-1, 1].map(sx => place(rgeo(0.3, 0.3, 0.17, 0.05), sx * 1.38, 0.13, -0.075)), agedPlastic(0x6a6457, 0.75)));
  at(logo(0, 0.44, 0.11), -1.27, 1.92, 0.002, lid);

  // ---------------- baked contact shadows ----------------
  root.add(contactShadows([
    [0, 0.004, 0, BW + 0.5, BD + 0.5],
    [0, TOP + 0.003, kz, KW + 0.25, KD + 0.25],
    [0, TOP + 0.003, hingeZ, 3.4, 0.6],
  ]));

  return { group: root, screens: [scr], lid: { obj: lid, open: -0.1, closed: Math.PI / 2 - 0.03 }, view: { y: 1.25, dist: 9.5 } };
}

MUSEUM.mod['lib/exhibits/compaq-slt.js'] = { default: makeCompaqSLT };
})();
