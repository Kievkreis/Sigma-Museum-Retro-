// lib/exhibits/ibm-ps2.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'ibm-ps2' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { RoundedBoxGeometry } = MUSEUM.mod['three/addons/geometries/RoundedBoxGeometry.js'];
const { canvasTex, GROOVE, RUBBER, agedPlastic, bakeAO, aoFloor, shearTop, rgeo, bgeo, place, merged, contactShadows, coilCable, roundRect, shadowed, rbox, cyl, at, taperBack, cable, ibmLogo } = MUSEUM.mod['lib/kit/core.js'];
const { layoutFull, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen, textScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

function makeIBMPS2() {
  const root = new THREE.Group();
  const C_UNIT = 0xc6bda7, C_MON = 0xb8b1a1, C_KB = 0xc5bca6;
  const unitAO = agedPlastic(C_UNIT, 0.62), unit = unitAO;
  const unitD = agedPlastic(0xa9a08a, 0.7), light = agedPlastic(0xddd4bd, 0.5);
  const mon = agedPlastic(C_MON, 0.58), monD = agedPlastic(0x9d9582, 0.68);
  const kbAO = agedPlastic(C_KB, 0.6), kbc = kbAO;
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xb3ab96, roughness: 0.55 });
  const BLACK = GROOVE;

  // logos: one atlas, 4 cells of 256×128 (unit badge, monitor badge, keyboard, mouse)
  const logos = canvasTex(512, 256, (g) => {
    g.fillStyle = '#a49e90'; g.beginPath(); g.arc(128, 64, 60, 0, Math.PI * 2); g.fill();
    ibmLogo(g, 128, 64, 50, '#7d776a');
    g.fillStyle = '#958f80'; g.beginPath(); g.ellipse(384, 64, 124, 62, 0, 0, Math.PI * 2); g.fill();
    ibmLogo(g, 384, 64, 70, '#ddd8ca');
    ibmLogo(g, 128, 192, 74, '#6f6a5e');
    ibmLogo(g, 384, 192, 74, '#8a8576');
  });
  const logoMat = new THREE.MeshStandardMaterial({ map: logos, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const logo = (cell, w, h, flat = false) => {
    const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv, col = cell % 2, row = cell >> 1;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, col * 0.5 + uv.getX(i) * 0.5, 0.5 - row * 0.5 + uv.getY(i) * 0.5);
    if (flat) geo.rotateX(-Math.PI / 2);
    return new THREE.Mesh(geo, logoMat);
  };

  // ---------------- system unit (Model 30 286) ----------------
  const UW = 3.7, UH = 0.9, UD = 3.2, UZ = -0.45, fz = UZ + UD / 2, TOP = 0.02 + UH;
  const body = rbox(UW, UH, UD, 0.04, unitAO, 2);
  bakeAO(body.geometry, aoFloor(UH, 0.35, 0.6));
  at(body, 0, 0.02 + UH / 2, UZ, root);
  root.add(merged([[-1.6, 0.9], [1.6, 0.9], [-1.6, -1.8], [1.6, -1.8]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.08, 0.08, 0.02, seg(12, 6)), x, 0.01, z + 0)), RUBBER));
  // front bezel: 4 sections split by seams, each with a raised upper part and a recessed lower band
  const PY0 = 0.1, PY1 = 0.84, PYB = 0.39, X = [-1.81, -0.652, 0.315, 1.292, 1.813];
  root.add(merged([place(bgeo(3.62, PY1 - PY0, 0.01), 0, (PY0 + PY1) / 2, fz + 0.004)], BLACK)); // seams show this
  const panel = [];
  for (let s = 0; s < 4; s++) {
    const w = X[s + 1] - X[s] - 0.02, cx = (X[s] + X[s + 1]) / 2;
    panel.push(place(rgeo(w, PY1 - PYB, 0.05, 0.012), cx, (PYB + PY1) / 2, fz + 0.02));
    panel.push(place(rgeo(w, PYB - PY0 - 0.012, 0.035, 0.01), cx, (PY0 + PYB) / 2 - 0.006, fz + 0.0125));
  }
  root.add(merged(panel, unit));
  const zf = fz + 0.046, zb = fz + 0.032; // fronts of the upper parts / lower band
  const black = [
    place(bgeo(0.853, 0.025, 0.01), -0.166, 0.59, zf),          // floppy slot
    place(rgeo(0.32, 0.08, 0.012, 0.01), -0.161, 0.59, zf),     // shutter
    place(rgeo(0.1, 0.05, 0.02, 0.008), 0.104, 0.47, zf + 0.004), // eject button
    place(bgeo(0.035, 0.018, 0.01), -0.466, 0.465, zf),         // drive LED (off)
  ];
  for (let i = 0; i < 14; i++) black.push(place(bgeo(0.02, 0.17, 0.012), 0.38 + i * 0.0443, 0.296, zb + 0.002)); // vents
  black.push(place(bgeo(0.035, 0.018, 0.01), 1.129, 0.42, fz + 0.072)); // power LED on the tab
  root.add(merged(black, BLACK));
  root.add(merged([place(rgeo(0.175, 0.26, 0.012, 0.01), 1.537, 0.61, zf)], unitD));       // switch recess
  root.add(merged([place(rgeo(0.153, 0.157, 0.04, 0.012), 1.129, 0.42, fz + 0.05),        // tab
                   place(rgeo(0.14, 0.11, 0.06, 0.02), 1.537, 0.592, fz + 0.065)], light)); // power paddle
  at(logo(0, 0.36, 0.18), -1.586, 0.605, zf + 0.002, root);

  // ---------------- monitor (8513) on its tilt/swivel stand ----------------
  const m = at(new THREE.Group(), 0, TOP, -0.35, root);
  const stand = merged([place(rgeo(1.72, 0.1, 1.72, 0.03), 0, 0.05, 0), place(new THREE.CylinderGeometry(0.46, 0.48, 0.1, seg(48, 6)), 0, 0.15, 0)], mon, true);
  m.add(stand);
  at(cyl(0.34, 0.36, 0.12, monD, 40), 0, 0.26, 0, m);
  const MY = 1.48; // centre of the front bezel
  const back = taperBack(new RoundedBoxGeometry(2.55, 2.05, 1.5, 3, 0.18), 0.6).translate(0, MY + 0.02, -0.7);
  m.add(merged([place(rgeo(2.74, 2.2, 0.75, 0.06, 2), 0, MY, 0.33), back], mon, true));
  // bezel: rounded frame whose bevel forms the sloped inner edge down to the tube
  const shape = roundRect(2.69, 2.16, 0.07);
  shape.holes.push(roundRect(2.28, 1.71, 0.1, 0, 0.02, new THREE.Path()));
  const bezel = shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
    depth: 0.1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: seg(8, 4),
  }), mon));
  at(bezel, 0, MY, 0.77, m);
  const scr = new Screen(2.2, 1.62, {
    bulge: 0.06, offColor: 0x2e332f, glow: 0xd8e0ff,
    draw: textScreen({
      bg: '#050706', fg: '#cfd3cf', font: 'bold 24px "Courier New", monospace', lh: 30, crt: true, glow: 8,
      lines: ['IBM Personal System/2', '(C) Copyright IBM Corp. 1981, 1987', '', '640 KB OK', '',
        'Starting MS-DOS...', '', 'IBM DOS Version 3.30', '(C) Copyright IBM Corp 1981, 1987', '', 'C:\\>'],
    }),
  });
  at(scr.mesh, 0, MY + 0.02, 0.8, m);
  scr.mesh.receiveShadow = true;
  at(logo(1, 0.26, 0.13), -1.18, MY + 1.0, 0.952, m);
  at(merged([place(bgeo(0.035, 0.016, 0.01), 0, 0, 0)], BLACK), 1.08, MY - 1.03, 0.948, m);

  // ---------------- Model M keyboard ----------------
  const u = 0.1736, KW = 4.46, KD = 1.82, KF = 0.2, KB = 0.42, slope = Math.atan((KB - KF) / KD);
  const kb = at(new THREE.Group(), -0.15, 0, 2.5, root);
  const kcase = rbox(KW, (KF + KB) / 2, KD, 0.05, kbAO, 2);
  shearTop(kcase.geometry, Math.tan(slope));
  bakeAO(kcase.geometry, aoFloor((KF + KB) / 2, 0.2, 0.62));
  at(kcase, 0, (KF + KB) / 4, 0, kb);
  kb.add(merged([place(bgeo(KW - 0.12, 0.022, 0.03), 0, 0.011, KD / 2 - 0.01)], BLACK)); // dark lip along the front
  const deck = at(new THREE.Group(), 0, (KF + KB) / 2, 0, kb); // the sloped top surface, y = 0 on it
  deck.rotation.x = slope;
  const keys = layoutFull();
  const S = buildSculptedKeys({
    keys, u, keyH: 0.115, taper: [0.82, 0.78], gap: 0.1,
    // Model M rows: F-keys, numbers, Q, A, Z, space — number row tallest and facing the typist
    row: (k) => (k.z === 0 ? 0 : Math.floor(k.z - 1.5 + 1e-6) + 1),
    profile: [{ h: 1.0, tilt: 0.1 }, { h: 1.12, tilt: 0.2 }, { h: 1.04, tilt: 0.1 }, { h: 0.98, tilt: 0 }, { h: 1.0, tilt: -0.08 }, { h: 1.04, tilt: -0.12 }],
    colors: { 0: '#d8cfb6', 1: '#9f9681' }, legendColor: '#45413a', plateColor: '#a69e89',
    plateSize: [23 * u + 0.08, 6.5 * u + 0.08],
  });
  const zc = (-KD / 2 + 0.4 + KD / 2 - 0.22) / 2, Wo = S.W + 0.08, Do = S.D + 0.08;
  at(S.plate, 0, 0.002, zc, deck);
  at(S.keys, 0, 0, zc, deck);
  const sideW = (KW - Wo) / 2, backD = zc - Do / 2 + KD / 2, frontD = KD / 2 - (zc + Do / 2), RH = 0.032;
  deck.add(merged([
    place(rgeo(KW - 0.02, RH, backD, 0.014), 0, RH / 2, -KD / 2 + backD / 2),
    place(rgeo(KW - 0.02, RH, frontD, 0.014), 0, RH / 2, KD / 2 - frontD / 2),
    place(rgeo(sideW, RH, Do + 0.02, 0.012), -KW / 2 + sideW / 2, RH / 2, zc),
    place(rgeo(sideW, RH, Do + 0.02, 0.012), KW / 2 - sideW / 2, RH / 2, zc),
  ], kbc, true));
  // LED panel above the numeric keypad, in line with the F-keys
  const ledTex = canvasTex(256, 64, (g) => {
    g.fillStyle = '#a39b86'; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = 'rgba(60,54,44,0.55)'; g.lineWidth = 2;
    for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * 85, 8); g.lineTo(i * 85, 56); g.stroke(); }
    g.font = '600 9px Arial'; g.fillStyle = '#4a463c';
    ['Num\nLock', 'Caps\nLock', 'Scroll\nLock'].forEach((s, i) => s.split('\n').forEach((l, j) => g.fillText(l, i * 85 + 30, 18 + j * 11)));
    g.fillStyle = '#4f5a3e'; for (let i = 0; i < 3; i++) g.fillRect(i * 85 + 12, 14, 8, 5);
  });
  const ledW = 4 * u - 0.05, ledD = u - 0.04;
  const led = at(rbox(ledW, 0.04, ledD, 0.008, unitD, 2), 21 * u - S.W / 2, 0.02, zc - S.D / 2 + u / 2, deck);
  led.castShadow = false;
  const ledTop = new THREE.Mesh(new THREE.PlaneGeometry(ledW - 0.02, ledD - 0.02).rotateX(-Math.PI / 2), agedPlastic(0xffffff, 0.6, { map: ledTex }));
  at(ledTop, 0, 0.021, 0, led);
  at(logo(2, 0.2, 0.1, true), -S.W / 2 + 0.25, RH + 0.002, -KD / 2 + 0.2, deck);

  // ---------------- PS/2 mouse ----------------
  const ms = at(new THREE.Group(), 2.6, 0, 2.35, root);
  const mb = rbox(0.5, 0.22, 0.92, 0.1, kbc, 3);
  shearTop(mb.geometry, -0.12); // lower toward the buttons (away from the visitor)
  at(mb, 0, 0.11, 0, ms);
  const btnTop = 0.22 - 0.27 * 0.12;
  ms.add(merged([-0.105, 0.105].map(x => place(rgeo(0.19, 0.03, 0.27, 0.014), 0, 0, 0, -0.12).translate(x, btnTop + 0.006, -0.27)),
    agedPlastic(0xa7a8a2, 0.5)));
  const ml = logo(3, 0.14, 0.07, true); ml.rotation.x = -0.12; at(ml, 0, 0.22 + 0.24 * 0.12 + 0.003, 0.24, ms);

  // ---------------- cables ----------------
  root.add(coilCable([[-1.55, 0.3, 1.6], [-1.85, 0.07, 1.4], [-2.0, 0.06, 1.0], [-2.0, 0.06, -0.6], [-1.6, 0.12, -2.1]], { turns: 34, mat: cableMat }));
  root.add(cable([[2.6, 0.12, 1.88], [2.55, 0.03, 1.45], [2.1, 0.03, 1.15], [1.95, 0.05, -2.0]], 0.014, cableMat));

  // ---------------- baked contact shadows (AO on the floor and between the stacked parts) ----------------
  root.add(contactShadows([
    [0, 0.004, UZ, UW + 0.5, UD + 0.5],
    [-0.15, 0.004, 2.5, KW + 0.4, KD + 0.4],
    [2.6, 0.004, 2.35, 0.8, 1.2],
    [0, TOP + 0.003, -0.35, 2.0, 2.0],
    [0, TOP + 0.103, -0.35, 1.2, 1.2],
  ]));

  return { group: root, screens: [scr], view: { y: 1.55, dist: 11 } };
}

MUSEUM.mod['lib/exhibits/ibm-ps2.js'] = { default: makeIBMPS2 };
})();
