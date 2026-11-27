// lib/exhibits/presario-1245.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'presario-1245' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { GROOVE, RUBBER, agedPlastic, bakeAO, smooth01, rgeo, bgeo, place, merged, contactShadows, shadowed, rbox, at } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { winClassicScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { lapSlab, bowRect, ellipseShape, decalAtlas, laptopLid, arcShape } = MUSEUM.mod['lib/kit/laptop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// Compaq Presario 1245 keyboard (photo): low F-row of 16 keys + Del over the Home/PgUp/PgDn/End column,
// Windows keys, half-height ↑/↓ between ← and →
function layoutPresario() {
  const F = ['Esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), 'Prt Sc\nSysRq', 'Scr Lk\nNum Lk', 'Pause\nBreak'];
  return rowsToKeys([
    { z: 0, h: 0.6, k: [...F.map(l => [l, 15 / 16]), ['Del', 1]] },
    { z: 0.6, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['Backspace', 2], ['Home', 1]] },
    { z: 1.6, k: [['Tab', 1.5], ...chars('Q W E R T Y U I O P [ ]'), ['\\', 1.5], ['PgUp', 1]] },
    { z: 2.6, k: [['Caps\nLock', 1.75], ...chars("A S D F G H J K L ; '"), ['Enter', 2.25], ['PgDn', 1]] },
    { z: 3.6, k: [['Shift', 2.25], ...chars('Z X C V B N M , . /'), ['Shift', 2.75], ['End', 1]] },
    { z: 4.6, k: [['Fn', 1], ['Ctrl', 1], ['⊞', 1], ['Alt', 1], ['', 5], ['Ins', 1], ['Alt', 1], ['⊞', 1], ['▤', 1], ['←', 1]] },
    { z: 4.6, x: 14, h: 0.5, k: [['↑', 1]] },
    { z: 5.1, x: 14, h: 0.5, k: [['↓', 1]] },
    { z: 4.6, x: 15, k: [['→', 1]] },
  ]);
}

// Compaq Presario 1245 (1998), matched to the exhibit photo (scale from the 12.1" panel: 246 mm = 565 px):
// bluish-black shells, a wide keyboard with the blue embedded keypad, grey touchpad, a raised media console
// with silver buttons between two speaker grilles, the promo sticker, the "1245" tab on the lid bottom.
function makePresario1245() {
  const root = new THREE.Group(), m = (mm) => mm / 100;
  // photo: lid #14171b … #182232 (bluish black), palm rest #1d2027, keys #38393e, touchpad #606159;
  // black ABS reads much lighter under the hall's key light, so the hex is darker than the pipette (as ThinkPad)
  const shell = agedPlastic(0x0b0f17, 0.6, { envMapIntensity: 0.55 }), lidMat = agedPlastic(0x0a1020, 0.55, { envMapIntensity: 0.6 });
  const padMat = agedPlastic(0x50514b, 0.85), silver = agedPlastic(0x70747c, 0.4, { envMapIntensity: 0.9 });
  const W = m(305), D = m(250), TOP = m(40), BOW = m(8);
  const darks = [], decals = [];

  // ---------------- decal atlas ----------------
  const A = decalAtlas(1024, 512, (g) => {
    // promo sticker [0, 0, 512, 240]: orange header, purple body
    const hg = g.createLinearGradient(0, 0, 512, 0); hg.addColorStop(0, '#d8401a'); hg.addColorStop(1, '#e8641e');
    g.fillStyle = hg; g.fillRect(0, 0, 512, 78);
    const pg = g.createLinearGradient(0, 78, 512, 240); pg.addColorStop(0, '#5a2a8a'); pg.addColorStop(1, '#2c1450');
    g.fillStyle = pg; g.fillRect(0, 78, 512, 162);
    g.fillStyle = '#ffe9a8'; g.font = 'italic bold 30px Arial'; g.textAlign = 'center';
    g.fillText('Great Value In A Fully Loaded', 256, 34); g.fillText('Mobile Internet PC!', 280, 68);
    g.textAlign = 'left'; g.fillStyle = '#e8dcf0'; g.font = '16px Arial';
    ['• Completely integrated for easy, convenient computing', '• Compaq Internet Zone puts the Internet right at', '   your fingertips', '• Industry standard, Y2K compliant design*', 'Introducing Compaq.Net - offering one Free', 'Month* of Internet access']
      .forEach((l, i) => g.fillText(l, 18, 104 + i * 22));
    // COMPAQ PRESARIO logo [512, 0, 384, 64]
    g.fillStyle = '#d6dae2'; g.font = 'italic 900 40px Arial'; g.fillText('COMPAQ', 524, 46);
    g.font = 'italic 600 28px Arial'; g.fillText('PRESARIO', 716, 46);
    // "1245" plaque [512, 72, 160, 56]
    g.fillStyle = '#232a36'; g.beginPath(); g.ellipse(592, 100, 76, 24, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a4252'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#c8ccd4'; g.font = 'italic bold 28px Arial'; g.textAlign = 'center'; g.fillText('1245', 592, 110); g.textAlign = 'left';
    // speaker grille [0, 256, 512, 128]: staggered holes
    g.fillStyle = '#34373e'; g.beginPath(); g.roundRect(0, 256, 512, 128, 16); g.fill(); // photo: grille #404244 on a #1d2027 deck
    g.fillStyle = '#08090b';
    for (let y = 262, r = 0; y < 380; y += 7, r++) for (let x = 6 + (r % 2) * 3.5; x < 508; x += 7) { g.beginPath(); g.arc(x, y, 2.3, 0, Math.PI * 2); g.fill(); }
    // warning label [512, 136, 192, 96]
    g.fillStyle = '#4c4f56'; g.fillRect(512, 136, 192, 96);
    g.fillStyle = '#c8cad0'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('WARNING', 608, 162); g.textAlign = 'left';
    for (let i = 0; i < 4; i++) g.fillRect(526, 176 + i * 13, 164 - (i % 2) * 30, 4);
    // "Designed for Windows 98" sticker [720, 136, 96, 136]
    const sg = g.createLinearGradient(720, 136, 816, 272); sg.addColorStop(0, '#d4d4d0'); sg.addColorStop(0.5, '#9c9e9e'); sg.addColorStop(1, '#c4c6c4');
    g.fillStyle = sg; g.fillRect(720, 136, 96, 136);
    g.fillStyle = '#2a2a2a'; g.font = '13px Arial'; g.fillText('Designed for', 728, 156);
    ['#e8402a', '#3a9a3a', '#2a5ad8', '#e8c02a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(744 + (i % 2) * 22, 172 + (i >> 1) * 22, 20, 20); });
    g.fillStyle = '#2a2a2a'; g.font = 'bold 14px Arial'; g.fillText('Microsoft', 730, 236); g.fillText('Windows 98', 726, 256);
    // small silver label [832, 136, 96, 64]
    g.fillStyle = '#b4b8bc'; g.fillRect(832, 136, 96, 64); g.fillStyle = '#4a4c50';
    for (let i = 0; i < 3; i++) g.fillRect(842, 150 + i * 14, 70 - i * 14, 5);
  });

  // ---------------- base: one slab with a bowed front, a seam ring around it ----------------
  // the front face is wavy (photo): its lower edge rises toward the middle, the face is thinnest under the console
  const WAVE = m(10), wave = (geo) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.abs(x) < m(125) ? Math.cos(Math.PI / 2 * x / m(125)) ** 2 : 0;
      if (y < TOP * 0.6) p.setY(i, y + WAVE * k * smooth01(m(40), m(105), z) * (1 - y / (TOP * 0.6)));
    }
    return geo;
  };
  const baseGeo = wave(lapSlab(bowRect(W - m(8), D - m(8), m(12), BOW), 0, TOP, m(4)));          // soft rounded edges as on the photo
  bakeAO(baseGeo, (x, y) => 0.6 + 0.4 * smooth01(0, TOP * 0.85, y));
  root.add(shadowed(new THREE.Mesh(baseGeo, shell)));
  darks.push(wave(lapSlab(bowRect(W - m(0.6), D - m(0.6), m(15.7), BOW), m(17), m(1.2), m(0.6), false))); // seam, 0.3 mm proud of the shell
  root.add(merged([[-1.3, 1.0], [1.3, 1.0], [-1.3, -1.0], [1.3, -1.0]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.06, 0.06, m(1), seg(12, 6)), x, m(0.5), z)), RUBBER));

  // ---------------- keyboard: dark keys, light legends, blue keypad overlay ----------------
  const u = m(17.2), keys = layoutPresario();
  const PAD = { 7: '7', 8: '8', 9: '9', 0: '*', U: '4', I: '5', O: '6', P: '-', J: '1', K: '2', L: '3', ';': '+', M: '0', '.': '.', '/': '/' };
  const S = buildSculptedKeys({
    keys, u, keyH: m(5), taper: [0.86, 0.82], gap: 0.12,
    colors: { 0: '#22252b' }, legendColor: '#e6e8ec', plateColor: '#08090b',
    plateSize: [16 * u + 0.04, 5.6 * u + 0.04], PPU: 96, roughness: 0.6,
    paint: (g, k, x, y, w, h) => {
      if (/^F\d+$/.test(k.label)) { // F-keys: label + a small function icon box under it
        g.fillStyle = '#e6e8ec'; g.font = '600 12px Arial'; g.textBaseline = 'top'; g.fillText(k.label, x + 6, y + 3);
        g.strokeStyle = '#a8aab0'; g.lineWidth = 1.5; g.strokeRect(x + w * 0.35, y + h * 0.48, w * 0.36, h * 0.38);
        return true;
      }
      if (PAD[k.label]) { g.fillStyle = '#6a8af0'; g.font = '600 14px Arial'; g.textBaseline = 'top'; g.fillText(PAD[k.label], x + w * 0.62, y + h * 0.5); }
      if (!k.label) return true;
      const big = k.label.length <= 2, lines = k.label.split('\n'), size = big ? 21 : 12; // bolder than the default: white print on the photo
      g.fillStyle = '#e6e8ec'; g.font = `600 ${size}px Arial`; g.textBaseline = 'top';
      lines.forEach((l, i) => g.fillText(l, x + 7, y + 5 + i * size * 1.1));
      return true;
    },
  });
  const kz = m(-46);
  at(S.plate, 0, TOP + 0.001, kz, root);
  at(S.keys, 0, TOP + 0.001, kz, root);
  for (const [w, d, x, z] of [[S.W + 0.05, 0.016, 0, kz - S.D / 2 - 0.02], [S.W + 0.05, 0.016, 0, kz + S.D / 2 + 0.02], [0.016, S.D + 0.05, -S.W / 2 - 0.02, kz], [0.016, S.D + 0.05, S.W / 2 + 0.02, kz]])
    darks.push(place(bgeo(w, 0.004, d), x, TOP + 0.001, z));

  // ---------------- strip behind the keyboard: hinge housings, power button, warning label ----------------
  const hingeY = TOP + m(8), hingeZ = -D / 2 + m(13);
  root.add(merged([-1, 1].map(s => place(rgeo(m(56), m(14), m(24), m(4)), s * m(125), TOP, -D / 2 + m(13))), shell, true));
  darks.push(place(bgeo(m(198), m(1), m(24)), 0, TOP, -D / 2 + m(13)));                        // recess under the lid tab
  darks.push(place(new THREE.CylinderGeometry(m(5), m(5), m(1), seg(16, 6)).scale(1.6, 1, 1), 0, TOP + 0.0005, m(-102)));
  decals.push(A.geo([512, 136, 192, 96], m(40), m(14), m(78), TOP + 0.002, m(-104), true));

  // ---------------- palm rest: touchpad, media console, speaker grilles, stickers ----------------
  darks.push(place(rgeo(m(71), m(1), m(49), m(2.5)), 0, TOP - m(0.3), m(38)));             // touchpad recess edge
  root.add(merged([place(rgeo(m(66), m(1.4), m(44), m(1.5)), 0, TOP - m(0.2), m(38))], padMat));
  // media console: a low tray, the curved visor (козырёк) over its back edge with a round boss in the middle
  // carrying the oval button, four round buttons, small LEDs and two dark keys under it
  root.add(shadowed(new THREE.Mesh(lapSlab(ellipseShape(m(48), m(13)), TOP - 0.002, m(3), m(1.2)).translate(0, 0, m(97)), shell)));
  darks.push(lapSlab(ellipseShape(m(51), m(16)), TOP - 0.002, m(2), m(0.6), false).translate(0, 0, m(97))); // the groove round it
  const vz = m(300), va = 0.28;
  root.add(shadowed(new THREE.Mesh(lapSlab(arcShape(0, vz, m(209), m(217), -va, va), TOP - 0.002, m(6.5), m(1.5)), shell)));
  darks.push(lapSlab(arcShape(0, vz, m(206.5), m(209.5), -va * 0.98, va * 0.98), TOP - 0.002, m(4.2), m(0.5), false)); // shade under its lip
  root.add(shadowed(new THREE.Mesh(lapSlab(ellipseShape(m(9.5), m(11.5), 0, m(91)), TOP - 0.002, m(7), m(1.5)), shell)));
  const sb = [];
  for (const [x, z] of [[-35, 97], [-20, 100], [20, 100], [35, 97]]) sb.push(place(new THREE.CylinderGeometry(m(3.6), m(4), m(2), seg(20, 6)), m(x), TOP + m(3.6), m(z)));
  sb.push(place(new THREE.CylinderGeometry(m(3.4), m(3.8), m(1.6), seg(20, 6)).scale(1, 1, 2.2), 0, TOP + m(7.3), m(91)));
  for (const z of [110, 115]) for (const x of [-35, -24, -13, 13, 24, 35]) sb.push(place(new THREE.CylinderGeometry(m(0.9), m(0.9), m(0.6), seg(8, 6)), m(x), TOP + m(0.3), m(z)));
  root.add(merged(sb, silver));
  for (const x of [-8, 8]) darks.push(place(new THREE.CylinderGeometry(m(2.4), m(2.4), m(2.4), seg(14, 6)), m(x), TOP + m(1.6), m(105)));
  for (const s of [-1, 1]) decals.push(A.geo([0, 256, 512, 128], m(98), m(24), s * m(98), TOP + 0.002, m(106), true));
  decals.push(A.geo([0, 0, 512, 240], m(92), m(43), m(-90), TOP + 0.002, m(36), true));
  decals.push(A.geo([832, 136, 96, 64], m(12), m(8), m(128), TOP + 0.002, m(102), true));
  for (const s of [-1, 1]) darks.push(place(bgeo(m(2), m(4), m(7)), s * (W / 2 - m(0.6)), TOP - m(4), m(52)));     // latch notches
  for (const x of [-16, 12]) darks.push(place(new THREE.CylinderGeometry(m(2.2), m(2.2), m(2), seg(14, 6)), m(x), m(24), D / 2 + BOW - m(0.6), Math.PI / 2)); // audio jacks, above the wave
  root.add(merged(decals, A.mat));

  // ---------------- lid: 12.1" panel, logo, "1245" tab, Windows 98 sticker, bumpers, latch hooks ----------------
  const LH = m(220), LT = m(13), ly0 = m(10), SH = m(184);
  const { lid, scr, lipGeos } = laptopLid(root, {
    W: m(306), LH, LT, r: m(5), mat: lidMat, hingeY, hingeZ, y0: ly0, lip: m(3.5),
    screen: { w: m(246), h: SH, y: ly0 + m(18) + SH / 2, res: [800, 600], offColor: 0x101216, glow: 0xc8d4ff, fps: 10, draw: presarioScreen },
  });
  at(rbox(m(196), m(26), LT, m(4), lidMat, 3), 0, 0, -LT / 2, lid);                                   // the tab between the housings
  const lidDecals = [
    A.geo([512, 0, 384, 64], m(62), m(10.3), 0, ly0 + m(9), 0.001),
    A.geo([512, 72, 160, 56], m(24), m(8.4), 0, m(0.5), 0.001),
    A.geo([720, 136, 96, 136], m(15), m(21), m(138), ly0 + m(70), 0.001),
  ];
  lid.add(merged(lidDecals, A.mat));
  lid.add(merged([
    ...lipGeos,
    ...[-1, 1].map(s => place(new THREE.CylinderGeometry(m(2), m(2), m(1.5), seg(12, 6)), s * m(142), ly0 + LH - m(8), m(0.5), Math.PI / 2)), // bumpers
    ...[-1, 1].map(s => place(bgeo(m(3), m(11), m(5)), s * m(151), ly0 + LH - m(38), m(1))),                                      // latch hooks
    ...[-1, 1].map(s => place(bgeo(m(30), m(1.5), m(1)), s * m(79), m(-6), 0.001)),                                                // tab seams
  ], GROOVE));
  root.add(merged(darks, GROOVE));

  root.add(contactShadows([[0, 0.004, m(4), W + 0.4, D + 0.45], [0, TOP + 0.002, m(96), m(110), m(40)]]));
  return { group: root, screens: [scr], lid: { obj: lid, open: -0.2, closed: Math.PI / 2 - 0.02 }, view: { y: 1.05, dist: 8.6 } };
}
// Windows 98 after the red Compaq logo
const presarioScreen = winClassicScreen({
  boot: (g, W, H) => {
    g.fillStyle = '#e0261c'; g.font = 'italic 900 96px Arial'; g.textAlign = 'center'; g.fillText('COMPAQ', W / 2, H / 2);
    g.fillStyle = '#ccc'; g.font = 'italic 600 30px Arial'; g.fillText('Presario', W / 2, H / 2 + 54); g.textAlign = 'left';
  },
  title: 'Welcome to Windows 98', line: 'Compaq Presario 1245  ·  AMD K6-2 333 MHz', gradient: true,
});

MUSEUM.mod['lib/exhibits/presario-1245.js'] = { default: makePresario1245 };
})();
