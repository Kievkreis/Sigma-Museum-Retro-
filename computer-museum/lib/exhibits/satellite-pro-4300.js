// lib/exhibits/satellite-pro-4300.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'satellite-pro-4300' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { GROOVE, RUBBER, agedPlastic, bakeAO, aoFloor, rgeo, bgeo, place, merged, contactShadows, shadowed, rbox, cyl, at } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { winClassicScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { lapSlab, ellipseShape, decalAtlas, laptopLid, arcShape } = MUSEUM.mod['lib/kit/laptop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// Toshiba Satellite Pro 4300 keyboard (photo, UK layout): low F-row, tall narrow Enter, Home/PgUp/PgDn/End
// column on the right, ↑ over ↓ in the bottom row
function layoutSatellite() {
  const F = ['Esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), 'Prt Sc\nSys Rq', 'Pause\nBreak', '⊞'];
  return rowsToKeys([
    { z: 0, h: 0.6, k: [...F.map(l => [l, 15 / 16]), ['▤', 1]] },
    { z: 0.6, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['← BkSp', 2], ['Home', 1]] },
    { z: 1.6, k: [['Tab', 1.5], ...chars('Q W E R T Y U I O P [ ]'), 0.25, ['Enter', 1.25, 0, 2], ['PgUp', 1]] },
    { z: 2.6, k: [['Caps\nLock', 1.75], ...chars("A S D F G H J K L ; ' #"), 1.25, ['PgDn', 1]] },
    { z: 3.6, k: [['Shift', 1.25], ['\\', 1], ...chars('Z X C V B N M , . /'), ['Shift', 1.75], ['↑', 1], ['End', 1]] },
    { z: 4.6, k: [['Ctrl', 1], ['Fn', 1], ['Alt', 1], ['`', 1], ['', 5], ['Alt\nGr', 1], ['▤', 1], ['Ins', 1], ['Del', 1], ['←', 1], ['↓', 1], ['→', 1]] },
  ]);
}

// Toshiba Satellite Pro 4300 (2000), matched to the exhibit photo (scale from the
// 14.1" panel: 287 mm = 630 px): charcoal grey shells with soft rounded edges, grey keys with an AccuPoint stick,
// two lens-shaped speakers and an embossed TOSHIBA behind the keyboard, the curved "wave" mouse buttons,
// the latch housing on top of the lid, the Satellite Pro badge, a drive bay in the front.
function makeSatellitePro4300() {
  const root = new THREE.Group(), m = (mm) => mm / 100;
  // photo: palm rest #4a4b4c … #4e4f51, keys #504f50, lid #1e1f22 … #2b2b2c (darker than the base);
  // aged plastic renders ~25 % lighter than its hex under the hall lights
  const shell = agedPlastic(0x2e3036, 0.62), shellL = agedPlastic(0x45474e, 0.5), lidMat = agedPlastic(0x1c1e23, 0.58, { envMapIntensity: 0.5 });
  const btnMat = agedPlastic(0x3a3b40, 0.5), plaqueMat = agedPlastic(0x8a8a86, 0.4, { envMapIntensity: 0.9 });
  const W = m(310), D = m(255), TOP = m(42);
  const darks = [], decals = [];

  const A = decalAtlas(1024, 256, (g) => {
    // "Satellite Pro 4300 series" badge [0, 0, 512, 72]
    g.fillStyle = '#4c5060'; g.font = 'italic bold 40px "Times New Roman", serif'; g.fillText('Satellite', 30, 52);
    g.font = 'italic bold 30px Arial'; g.fillText('Pro', 196, 52);
    g.fillStyle = '#5a6074'; g.font = 'italic 40px Arial'; g.fillText('4300', 270, 52); g.font = 'italic 18px Arial'; g.fillText('series', 372, 52);
    // three white indicator icons with tiny captions (power, battery, disk), the embossed TOSHIBA under them
    // [512, 0, 256, 80]: the wordmark a shade darker than the shell, as on the photo
    g.textAlign = 'center'; g.fillStyle = g.strokeStyle = '#dcdcdc'; g.lineWidth = 2.5;
    const ix = [578, 640, 702];
    g.beginPath(); g.arc(ix[0], 14, 8, -Math.PI * 0.3, Math.PI * 1.3); g.stroke(); g.fillRect(ix[0] - 1.5, 3, 3, 10);          // power
    g.strokeRect(ix[1] - 11, 8, 20, 12); g.fillRect(ix[1] + 9, 11, 3, 6); g.fillRect(ix[1] - 9, 10, 9, 8);                     // battery
    g.beginPath(); g.ellipse(ix[2], 8, 9, 3.5, 0, 0, Math.PI * 2); g.stroke();                                                    // disk
    g.beginPath(); g.moveTo(ix[2] - 9, 8); g.lineTo(ix[2] - 9, 19); g.ellipse(ix[2], 19, 9, 3.5, 0, Math.PI, 0, true); g.lineTo(ix[2] + 9, 8); g.stroke();
    g.font = 'bold 9px Arial'; ['POWER', 'BATTERY', 'DISK'].forEach((t, i) => g.fillText(t, ix[i], 34));
    g.fillStyle = 'rgba(10,10,12,0.55)'; g.font = 'bold 30px Arial'; g.fillText('TOSHIBA', 640, 72);
    g.textAlign = 'left';
    // Windows logo sticker with a yellowed edge [768, 0, 128, 150]
    g.fillStyle = '#a89058'; g.beginPath(); g.roundRect(768, 0, 128, 150, 14); g.fill();
    const sg = g.createLinearGradient(774, 6, 890, 144); sg.addColorStop(0, '#9a9ca0'); sg.addColorStop(0.5, '#6e7074'); sg.addColorStop(1, '#8a8c90');
    g.fillStyle = sg; g.beginPath(); g.roundRect(776, 8, 112, 134, 10); g.fill();
    ['#e04030', '#40a040', '#3060d0', '#e0c030'].forEach((c, i) => { g.fillStyle = c; g.fillRect(830 + (i % 2) * 20, 30 + (i >> 1) * 18, 18, 16); });
    g.fillStyle = '#2a2a2c'; g.fillRect(790, 80, 84, 6); g.fillRect(790, 94, 60, 5); g.fillRect(790, 106, 70, 5);
    // lid latch slider ribs [512, 96, 128, 32]
    g.fillStyle = '#8a8c90'; g.fillRect(512, 96, 128, 32);
    for (let i = 0; i < 12; i++) { g.fillStyle = '#4a4c50'; g.fillRect(518 + i * 10, 100, 4, 24); }
  });

  // ---------------- base: one soft rounded box (front edge radius ~9 mm), seam, drive bay ----------------
  const bodyGeo = rgeo(W, TOP, D, m(9), 4);
  bakeAO(bodyGeo, aoFloor(TOP, 0.2, 0.55));
  at(shadowed(new THREE.Mesh(bodyGeo, shell)), 0, TOP / 2, 0, root);
  root.add(merged([[-1.32, 1.02], [1.32, 1.02], [-1.32, -1.02], [1.32, -1.02]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.05, 0.05, m(1), seg(12, 6)), x, m(0.5), z)), RUBBER));
  darks.push(
    place(bgeo(W - m(22), m(0.7), m(0.6)), 0, m(13), D / 2 + 0.0003),                    // seam on the front face
    place(rgeo(m(72), m(11), m(1), m(1)), m(98), m(13), D / 2 - m(0.2)),                  // drive bay
    place(bgeo(m(14), m(1), m(3.2)), m(-6), TOP, D / 2 - m(13)),                          // IR / latch slot
    ...[0, 1, 2, 3, 4].map(i => place(bgeo(m(0.9), m(1), m(4)), m(14 + i * 11), TOP - m(0.2), D / 2 - m(8))), // status LEDs
  );
  root.add(merged([place(rgeo(m(66), m(6), m(1.2), m(0.6)), m(98), m(13), D / 2 + m(0.1))], shellL)); // bay door

  // ---------------- keyboard ----------------
  const u = m(18.2), keys = layoutSatellite();
  const S = buildSculptedKeys({
    keys, u, keyH: m(5), taper: [0.86, 0.82], gap: 0.12,
    colors: { 0: '#383a40' }, legendColor: '#d8dadd', plateColor: '#121316',
    plateSize: [16 * u + 0.04, 5.6 * u + 0.04], PPU: 96, roughness: 0.6,
  });
  const kz = m(-37);
  at(S.plate, 0, TOP + 0.001, kz, root);
  at(S.keys, 0, TOP + 0.001, kz, root);
  const kx = (ux) => ux * u - S.W / 2, kzz = (uz) => kz + uz * u - S.D / 2;
  for (const [w, d, x, z] of [[S.W + 0.05, 0.016, 0, kz - S.D / 2 - 0.02], [S.W + 0.05, 0.016, 0, kz + S.D / 2 + 0.02], [0.016, S.D + 0.05, -S.W / 2 - 0.02, kz], [0.016, S.D + 0.05, S.W / 2 + 0.02, kz]])
    darks.push(place(bgeo(w, 0.004, d), x, TOP + 0.001, z));
  const stick = cyl(m(3), m(3.2), m(8), agedPlastic(0x4a4540, 0.95), 12); stick.castShadow = false;
  at(stick, kx(6.75), TOP + m(4), kzz(3.6), root);                                         // AccuPoint between G, H and B

  // ---------------- behind the keyboard: speaker lenses, TOSHIBA, hinge barrels ----------------
  const sz = -D / 2 + m(29);
  for (const s of [-1, 1]) {
    root.add(shadowed(new THREE.Mesh(lapSlab(ellipseShape(m(56), m(9), s * m(96), sz), TOP - 0.002, m(3), m(1.2)), shellL)));
    darks.push(lapSlab(ellipseShape(m(58.5), m(11), s * m(96), sz), TOP - 0.002, m(1.6), m(0.4), false)); // the dark rim round the lens
  }
  decals.push(A.geo([512, 0, 256, 80], m(42), m(13.1), 0, TOP + 0.002, sz - m(1), true));
  const hingeY = TOP + m(6), hingeZ = -D / 2 + m(11);
  root.add(merged([[-110, 40], [126, 36]].map(([x, w]) => place(new THREE.CylinderGeometry(m(8), m(8), m(w), seg(20, 6)).rotateZ(Math.PI / 2), m(x), hingeY - m(2), hingeZ)), shell, true));

  // ---------------- palm rest: the wave buttons, Windows sticker ----------------
  // three concentric arcs (photo: chord ~70 mm, sagitta ~8 mm → radius ~80 mm): a groove, then two buttons
  const cz = m(112), a = 0.46;
  darks.push(lapSlab(arcShape(0, cz, m(84.5), m(86.5), -a, a), TOP - 0.001, m(1.2), m(0.3), false));
  for (const [r0, r1, k] of [[72, 80, 0.95], [59, 67, 0.9]]) {
    darks.push(lapSlab(arcShape(0, cz, m(r0 - 1), m(r1 + 1), -a * k - 0.008, a * k + 0.008), TOP - 0.001, m(1.2), m(0.3), false));
    root.add(shadowed(new THREE.Mesh(lapSlab(arcShape(0, cz, m(r0), m(r1), -a * k, a * k), TOP - 0.002, m(3), m(1)), btnMat)));
  }
  decals.push(A.geo([768, 0, 128, 150], m(24), m(28), m(122), TOP + 0.002, m(78), true));
  root.add(merged(decals, A.mat));

  // ---------------- lid: 14.1" panel, latch housing on top, Satellite Pro badge, bumpers ----------------
  const LH = m(247), LT = m(12), ly0 = m(3), SH = m(214);
  const { lid, scr, lipGeos } = laptopLid(root, {
    W, LH, LT, r: m(5), mat: lidMat, hingeY, hingeZ, y0: ly0, lip: m(2.5),
    screen: { w: m(286), h: SH, y: ly0 + m(21) + SH / 2, res: [800, 600], offColor: 0x101214, glow: 0xc8d4ff, fps: 10, draw: satelliteScreen },
  });
  at(rbox(m(112), m(10), LT + m(3), m(3), lidMat, 3), 0, ly0 + LH - m(2), -LT / 2 + m(0.5), lid);           // latch housing
  lid.add(merged([place(rgeo(m(78), m(10), m(1.2), m(1)), 0, ly0 + m(10.5), 0.001)], plaqueMat));          // badge plate
  lid.add(merged([
    A.geo([0, 0, 512, 72], m(74), m(10.4), 0, ly0 + m(10.5), m(0.8)),
    A.geo([512, 96, 128, 32], m(20), m(5), 0, ly0 + LH + m(1), m(1.6)),
  ], A.mat));
  lid.add(merged([
    ...lipGeos,
    place(bgeo(m(9), m(4), m(4)), 0, ly0 + LH - m(4), m(1.5)),                                                 // latch hook
    ...[-1, 1].map(s => place(rgeo(m(12), m(3), m(1.5), m(1)), s * m(132), ly0 + LH - m(6), m(0.5))),          // top bumpers
    ...[-1, 1].map(s => place(rgeo(m(6), m(5), m(1.5), m(1)), s * m(96), ly0 + m(9), m(0.5))),                  // bottom bumpers
  ], GROOVE));
  root.add(merged(darks, GROOVE));

  root.add(contactShadows([[0, 0.004, 0, W + 0.4, D + 0.4]]));
  return { group: root, screens: [scr], lid: { obj: lid, open: -0.2, closed: Math.PI / 2 - 0.02 }, view: { y: 1.1, dist: 8.8 } };
}
// Windows 98 after the red Toshiba logo
const satelliteScreen = winClassicScreen({
  boot: (g, W, H) => {
    g.fillStyle = '#e8001c'; g.font = 'bold 92px Arial'; g.textAlign = 'center'; g.fillText('TOSHIBA', W / 2, H / 2);
    g.fillStyle = '#bbb'; g.font = 'italic 28px Arial'; g.fillText('Satellite Pro 4300', W / 2, H / 2 + 52); g.textAlign = 'left';
  },
  title: 'Welcome to Windows 98', line: 'Toshiba Satellite Pro 4300  ·  Celeron 650 MHz', gradient: true,
});

MUSEUM.mod['lib/exhibits/satellite-pro-4300.js'] = { default: makeSatellitePro4300 };
})();
