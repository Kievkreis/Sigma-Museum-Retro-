// lib/exhibits/hyundai-neuron.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'hyundai-neuron' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { canvasTex, GROOVE, RUBBER, agedPlastic, bakeAO, aoFloor, rgeo, bgeo, place, merged, contactShadows, rbox, at, decal } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen, textScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// Hyundai Neuron 486SLC: low dark F-row of 17 keys, dark modifiers, notebook arrows (↑/↓ half height)
function layoutNeuron() {
  const G = 1, fw = 15 / 17;
  const F = ['Esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), 'Num\nLk', 'Scr\nLk', 'Ins', 'Del'];
  return rowsToKeys([
    { z: 0, h: 0.6, k: F.map(l => [l, fw, G]) },
    { z: 0.6, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['Back\nSpace', 2, G]] },
    { z: 1.6, k: [['Tab', 1.5, G], ...chars('Q W E R T Y U I O P [ ]'), ['\\', 1.5]] },
    { z: 2.6, k: [['Caps\nLock', 1.75, G], ...chars("A S D F G H J K L ; '"), ['Enter', 2.25, G]] },
    { z: 3.6, k: [['Shift', 2.25, G], ...chars('Z X C V B N M , . /'), ['Shift', 2.75, G]] },
    { z: 4.6, k: [['Fn', 1, G], ['Ctrl', 1.5, G], ['Alt', 1.25, G], ['', 6], ['Alt', 1.25, G], ['Ctrl', 1, G], ['←', 1, G]] },
    { z: 4.6, x: 13, h: 0.5, k: [['↑', 1, G]] },
    { z: 5.1, x: 13, h: 0.5, k: [['↓', 1, G]] },
    { z: 4.6, x: 14, k: [['→', 1, G]] },
  ]);
}
// Hyundai Neuron 486SLC/25, matched to the exhibit photo: dark grey-olive plastic, full-width keyboard with a
// low F-row, deck with the badge, speaker holes and a row of vents (docs/ARCHITECTURE.md «Реализм экспоната»)
function makeHyundaiNeuron() {
  const root = new THREE.Group();
  const shell = agedPlastic(0x4a4d42, 0.74), shellD = agedPlastic(0x3c3f36, 0.78), shellL = agedPlastic(0x515448, 0.72);
  const latchMat = agedPlastic(0x9a9a8a, 0.55);
  const BLACK = GROOVE;
  const W = 3.0, D = 2.25, TOP = 0.25;

  // ---------------- base: two shells with a seam ----------------
  const lower = rbox(W, 0.12, D, 0.05, shellD, 3);
  bakeAO(lower.geometry, aoFloor(0.12, 0.1, 0.6));
  at(lower, 0, 0.075, 0, root);
  at(rbox(W - 0.01, 0.105, D - 0.01, 0.045, shell, 3), 0, 0.1975, 0, root);
  root.add(merged([[-1.3, 0.95], [1.3, 0.95], [-1.3, -0.95], [1.3, -0.95]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.07, 0.07, 0.015, seg(12, 6)), x, 0.0075, z)), RUBBER));
  const vents = [
    place(bgeo(W - 0.05, 0.02, D - 0.05), 0, 0.14, 0),                   // seam between the shells
    place(bgeo(0.5, 0.03, 0.01), 0, 0.2, D / 2 + 0.001),                 // front slot
    place(bgeo(0.012, 0.014, 0.59), 0.02, TOP + 0.007, -0.565),          // seam between the deck panels
  ];
  for (let i = 0; i < 39; i++) vents.push(place(bgeo(0.016, 0.012, 0.09), -0.55 + i * 0.05, TOP + 0.006, -0.19)); // vents
  vents.push(...[-1.2, -0.95].map(x => place(bgeo(0.012, 0.012, 0.06), x, TOP + 0.042, -0.19)));               // latch notches
  root.add(merged(vents, BLACK));

  // ---------------- deck: badge, indicator icons, speaker holes, latches ----------------
  root.add(merged([place(bgeo(W - 0.12, 0.012, 0.59), 0, TOP + 0.006, -0.565)], shellL));
  const badge = canvasTex(1024, 256, (g) => {
    g.font = '600 18px Arial'; g.fillStyle = 'rgba(30,32,26,0.7)';            // indicator icons along the top
    for (let i = 0; i < 6; i++) { g.strokeStyle = g.fillStyle; g.lineWidth = 2; g.strokeRect(330 + i * 60, 14, 22, 14); }
    g.fillStyle = '#2b2d26'; g.font = 'bold 40px "Arial Black", Arial';
    g.save(); g.scale(1.35, 1); g.fillText('H Y U N D A I', 40, 105); g.restore();
    g.fillStyle = '#3c3f36'; g.font = 'italic 50px Georgia, serif'; g.fillText('Neuron', 60, 185);
    g.fillStyle = '#c9b245'; g.font = 'italic bold 44px Arial'; g.fillText('486SLC/25', 300, 185);
  });
  const logo = decal(badge, 1.4, 0.35); logo.rotation.x = -Math.PI / 2;
  at(logo, -0.72, TOP + 0.0125, -0.58, root);
  {
    const cols = 16, rows = 5, inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013, 0.013, 0.004, seg(10, 6)), BLACK, cols * rows);
    const m = new THREE.Matrix4(); let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) inst.setMatrixAt(i++, m.makeTranslation(0.17 + c * 0.077, TOP + 0.011, -0.78 + r * 0.095));
    root.add(inst);
  }
  root.add(merged([-1.2, -0.95].map(x => place(rgeo(0.2, 0.04, 0.09, 0.018), x, TOP + 0.02, -0.19)), latchMat));

  // ---------------- keyboard ----------------
  const u = 2.84 / 15;
  const S = buildSculptedKeys({
    keys: layoutNeuron(), u, keyH: 0.075, taper: [0.86, 0.82], gap: 0.1,
    row: (k) => (k.z === 0 ? 0 : 1), profile: [{ h: 0.65, tilt: 0 }, { h: 1, tilt: 0 }],
    colors: { 0: '#9a9b89', 1: '#585c50' }, legendColor: '#2a2c26', plateColor: '#43463c',
    plateSize: [15 * u + 0.06, 5.6 * u + 0.06], PPU: 80,
  });
  const kz = 0.45;
  at(S.plate, 0, TOP + 0.001, kz, root);
  at(S.keys, 0, TOP + 0.001, kz, root);

  // ---------------- hinge barrel: left, long centre with ribs and a button, right ----------------
  const hingeY = TOP + 0.075, hingeZ = -0.97;
  root.add(merged([[-1.15, 0.5], [-0.05, 1.45], [1.12, 0.45]].map(([x, w]) =>
    place(rgeo(w, 0.15, 0.16, 0.06), x, hingeY, hingeZ)), shellD, true));
  const ribs = [];
  for (let i = 0; i < 10; i++) ribs.push(place(bgeo(0.012, 0.09, 0.01), -0.05 + i * 0.07, hingeY, hingeZ + 0.08));
  root.add(merged(ribs, BLACK));
  root.add(merged([place(rgeo(0.09, 0.08, 0.02, 0.012), -0.45, hingeY, hingeZ + 0.085)], shellL));

  // ---------------- lid ----------------
  const lid = at(new THREE.Group(), 0, hingeY, hingeZ, root);
  at(rbox(2.88, 2.25, 0.11, 0.05, shell, 3), 0, 1.185, -0.035, lid);
  const sx = -0.22, sy = 1.33, SW = 1.78, SH = 1.42, FW = SW + 0.2, FH = SH + 0.2;
  lid.add(merged([ // raised border around the screen, then a step down to the glass
    place(bgeo(FW, 0.05, 0.008), sx, sy + FH / 2, 0.023), place(bgeo(FW, 0.05, 0.008), sx, sy - FH / 2, 0.023),
    place(bgeo(0.05, FH, 0.008), sx - FW / 2, sy, 0.023), place(bgeo(0.05, FH, 0.008), sx + FW / 2, sy, 0.023),
  ], shellL));
  lid.add(merged([
    place(bgeo(SW + 0.06, 0.03, 0.006), sx, sy + SH / 2 + 0.015, 0.022), place(bgeo(SW + 0.06, 0.03, 0.006), sx, sy - SH / 2 - 0.015, 0.022),
    place(bgeo(0.03, SH, 0.006), sx - SW / 2 - 0.015, sy, 0.022), place(bgeo(0.03, SH, 0.006), sx + SW / 2 + 0.015, sy, 0.022),
    place(rgeo(0.12, 0.34, 0.006, 0.01), 1.05, 0.86, 0.022),                // slider recess
  ], shellD));
  const scr = new Screen(SW, SH, {
    offColor: 0x0b0c0b, glow: 0xc8d6c0,
    draw: textScreen({
      bg: '#9fae9a', fg: '#1d2a3a', font: 'bold 24px "Courier New", monospace', lh: 32, y: 40,
      lines: ['HYUNDAI NEURON 486SLC/25  BIOS v1.07', '(C) Hyundai Electronics Industries', '', 'CPU : Cyrix 486SLC 25 MHz', 'Memory Test : 2048K OK', 'Video : 256K Monochrome LCD', 'HDD 0 : 120 MB', '', 'Starting MS-DOS...', '', 'C:\\>'],
    }),
  });
  at(scr.mesh, sx, sy, 0.024, lid);
  const grille = [place(bgeo(0.04, 0.1, 0.01), -1.0, 2.27, 0.021)];          // latch slot
  for (let i = 0; i < 26; i++) grille.push(place(bgeo(0.11, 0.016, 0.01), 1.05, 1.95 - i * 0.034, 0.021));
  grille.push(place(bgeo(0.03, 0.26, 0.01), 1.05, 0.88, 0.024));             // slider track
  lid.add(merged(grille, BLACK));
  lid.add(merged([
    place(rgeo(0.1, 0.09, 0.04, 0.012), 1.05, 0.8, 0.035),                    // slider knob
    ...[-1.27, 0.64].map(x => place(new THREE.CylinderGeometry(0.035, 0.035, 0.01, seg(16, 6)), x, 0.22, 0.022, Math.PI / 2)), // screws
  ], shellL));

  // ---------------- baked contact shadows ----------------
  root.add(contactShadows([[0, 0.004, 0, W + 0.45, D + 0.45]]));

  return { group: root, screens: [scr], lid: { obj: lid, open: -0.2, closed: Math.PI / 2 - 0.02 }, view: { y: 1.05, dist: 8.6 } };
}

MUSEUM.mod['lib/exhibits/hyundai-neuron.js'] = { default: makeHyundaiNeuron };
})();
