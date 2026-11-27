// lib/exhibits/versa-p440.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'versa-p440' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { GROOVE, RUBBER, agedPlastic, rgeo, bgeo, place, merged, contactShadows, shadowed, at } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { winXPScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { lapSlab, bowRect, decalAtlas, laptopLid } = MUSEUM.mod['lib/kit/laptop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// NEC Versa P440 keyboard (photo): 15 u wide, low F-row of 16 keys, the PgUp/↑/PgDn and ←/↓/→ block
// dropped below the bottom row at the right
function layoutVersa() {
  const F = ['Esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), 'Prt Sc', 'Pause', 'Del'];
  return rowsToKeys([
    { z: 0, h: 0.6, k: F.map(l => [l, 15 / 16]) },
    { z: 0.6, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['Backspace', 2]] },
    { z: 1.6, k: [['Tab', 1.5], ...chars('Q W E R T Y U I O P [ ]'), ['\\', 1.5]] },
    { z: 2.6, k: [['Caps\nLock', 1.75], ...chars("A S D F G H J K L ; '"), ['Enter', 2.25]] },
    { z: 3.6, k: [['Shift', 2.25], ...chars('Z X C V B N M , . /'), ['Shift', 2.75]] },
    { z: 4.6, k: [['Ctrl', 1], ['Fn', 1], ['⊞', 1], ['Alt', 1], ['', 5], ['Alt', 1], ['▤', 1], ['Ctrl', 1]] },
    { z: 4.6, x: 12, h: 0.6, k: [['PgUp', 1], ['↑', 1], ['PgDn', 1]] },
    { z: 5.2, x: 12, h: 0.6, k: [['←', 1], ['↓', 1], ['→', 1]] },
  ]);
}

// NEC Versa P440, matched to the exhibit photo (scale from the 14.1" panel: 287 mm = 613 px) and the listed size
// 328 × 275 × 35 mm (closed): painted silver plastic, a lighter T-shaped deck around the off-white keyboard and the
// touchpad, media keys with printed captions over the keyboard, Pentium 4 / Windows XP stickers, speaker grilles in
// the front face, screws in the bezel corners.
function makeVersaP440() {
  const root = new THREE.Group(), m = (mm) => mm / 100;
  // photo: palm rest #87847e (lit) … #555450, lid #a8acaf, deck around the keys #a09a8f, keys #a5a18f,
  // touchpad #83827d. Silver = aged plastic with a little metalness (same shader program)
  const silver = { metalness: 0.35, envMapIntensity: 0.9 };
  const shell = agedPlastic(0x66696e, 0.5, silver), lidMat = agedPlastic(0x8c9094, 0.48, silver); // cool: the warm hall light turned 0x6c6b66 tan
  const deck = agedPlastic(0x8e8d88, 0.6), padMat = agedPlastic(0x5c5d5e, 0.8), btnMat = agedPlastic(0x74767a, 0.55);
  const W = m(328), D = m(275), TOP = m(26); // + 8 mm lid ≈ 35 mm closed
  const darks = [], decals = [];

  const A = decalAtlas(1024, 256, (g) => {
    // NEC bezel plaque [0, 0, 512, 48]: recessed light oval, faint status icons, NEC wordmark
    g.fillStyle = '#c4c6c8'; g.beginPath(); g.roundRect(4, 4, 504, 40, 20); g.fill();
    g.strokeStyle = '#8a8c90'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#9a9ca0'; for (let i = 0; i < 5; i++) g.fillRect(60 + i * 40, 18, 14, 12);
    g.fillStyle = '#1a2a6a'; g.font = 'bold 30px Arial'; g.fillText('NEC', 380, 36);
    // NEC VERSA label [0, 56, 256, 40]
    g.fillStyle = '#7a7c80'; g.beginPath(); g.roundRect(0, 56, 256, 40, 18); g.fill();
    g.fillStyle = '#e8e8e8'; g.font = 'bold 22px Arial'; g.fillText('NEC', 22, 84); g.font = '18px Arial'; g.fillText('VERSA', 92, 84);
    // Intel Pentium 4 sticker [512, 0, 112, 96]
    g.fillStyle = '#f2f2f4'; g.fillRect(512, 0, 112, 96);
    g.strokeStyle = '#2a5ab8'; g.lineWidth = 4; g.beginPath(); g.ellipse(560, 34, 38, 24, -0.2, 0.3, Math.PI * 1.8); g.stroke();
    g.fillStyle = '#2a5ab8'; g.font = 'italic bold 18px Arial'; g.fillText('intel', 540, 32); g.font = '11px Arial'; g.fillText('inside', 548, 46);
    g.fillStyle = '#1c3c8c'; g.fillRect(512, 62, 112, 34); g.fillStyle = '#fff'; g.font = '15px Arial'; g.fillText('pentium 4', 524, 84);
    g.fillStyle = '#e88a1a'; g.fillRect(604, 64, 18, 30);
    // Windows XP sticker [640, 0, 100, 120]
    const sg = g.createLinearGradient(640, 0, 740, 120); sg.addColorStop(0, '#c8cac4'); sg.addColorStop(1, '#8e9088');
    g.fillStyle = sg; g.fillRect(640, 0, 100, 120);
    ['#f25022', '#7fba00', '#00a4ef', '#ffb900'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(664 + (i % 2) * 27, 12 + (i >> 1) * 25, 25, 23, 5); g.fill(); });
    g.fillStyle = '#2a2c2a'; g.font = 'bold 13px Arial'; g.fillText('Windows XP', 652, 84); g.fillRect(652, 94, 76, 4); g.fillRect(652, 104, 56, 4);
    // multicolour sticker on the left of the palm rest [752, 0, 140, 72]
    const rg = g.createLinearGradient(752, 0, 892, 72); rg.addColorStop(0, '#2a6ad8'); rg.addColorStop(0.45, '#58b048'); rg.addColorStop(0.8, '#e8c030'); rg.addColorStop(1, '#d84a2a');
    g.fillStyle = rg; g.beginPath(); g.ellipse(822, 40, 68, 30, 0, Math.PI, 0); g.lineTo(890, 70); g.lineTo(754, 70); g.fill();
    // headphone icon [904, 0, 80, 56]
    g.strokeStyle = '#2a2c30'; g.lineWidth = 5; g.beginPath(); g.arc(944, 34, 22, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#2a2c30'; g.fillRect(918, 32, 10, 16); g.fillRect(960, 32, 10, 16);
    // media key captions [0, 200, 512, 32]: x maps -63 … +57 mm, as the keys over them
    g.fillStyle = '#44464a'; g.font = 'bold 15px Arial'; g.textAlign = 'center';
    const cx = (mm) => (mm + 63) / 120 * 512;
    g.fillRect(cx(-56) - 7, 214, 14, 3);                                                     // power
    g.strokeStyle = '#44464a'; g.lineWidth = 2.5; g.strokeRect(cx(-27) - 11, 209, 9, 11); g.strokeRect(cx(-27) + 2, 209, 9, 11); // instant key
    g.font = 'bold italic 18px Arial'; g.fillText('e', cx(-10), 222);
    g.font = 'bold 13px Arial'; g.fillText('|◀◀', cx(15), 221); g.fillText('▶ ||', cx(32), 221); g.fillText('▶▶|', cx(49), 221);
    g.textAlign = 'left';
    // speaker grille [0, 128, 512, 64]: small round holes
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 128, 512, 64); g.fillStyle = '#2a2a28';
    for (let y = 134, r = 0; y < 190; y += 7, r++) for (let x = 6 + (r % 2) * 3.5; x < 508; x += 7) { g.beginPath(); g.arc(x, y, 1.9, 0, Math.PI * 2); g.fill(); }
  });

  // ---------------- base: thin silver slab, slightly bowed front, grilles and the front latch ----------------
  root.add(shadowed(new THREE.Mesh(lapSlab(bowRect(W - m(6), D - m(6), m(10), m(3)), 0, TOP, m(3)), shell)));
  root.add(merged([[-1.38, 1.1], [1.38, 1.1], [-1.38, -1.1], [1.38, -1.1]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.05, 0.05, m(1), seg(12, 6)), x, m(0.5), z)), RUBBER));
  const fz = D / 2 + m(3) - m(0.5), hs = (W - m(6)) / 2 - m(10); // front face at the middle (bowed by 3 mm)
  for (const s of [-1, 1]) decals.push(A.geo([0, 128, 512, 64], m(95), m(8), s * m(100), m(13), D / 2 + m(0.3), false, (x) => m(3) * Math.max(0, 1 - (x / hs) ** 2)));
  darks.push(new THREE.CylinderGeometry(m(4), m(4), m(2), seg(20, 6)).rotateX(Math.PI / 2).scale(4, 1, 1).translate(0, m(13), fz)); // front latch (oval)
  darks.push(place(bgeo(m(6), m(1), m(1.6)), 0, TOP, D / 2 - m(4)));                               // LED

  // ---------------- deck: keyboard surround + touchpad surround (lighter), media buttons ----------------
  const u = m(18), keys = layoutVersa();
  const kz = m(-52), KW = 15 * u, KD = 5.8 * u;
  const deckY = TOP - m(0.4);
  const deckSlab = (w, d, x, z, r) => lapSlab(bowRect(w, d, r), deckY, m(1.2), m(0.5), false).translate(x, 0, z);
  root.add(merged([
    deckSlab(KW + m(26), KD + m(28), 0, kz - m(5), m(8)),
    deckSlab(m(116), m(84), 0, m(48), m(7)),
  ], deck));
  const S = buildSculptedKeys({
    keys, u, keyH: m(4), taper: [0.88, 0.84], gap: 0.13,
    colors: { 0: '#b2b0a6' }, legendColor: '#55524a', plateColor: '#3a3a38',
    plateSize: [KW + 0.03, KD + 0.03], PPU: 96, roughness: 0.55,
    paint: (g, k, x, y, w, h) => { // yellow Fn legends of the embedded keypad
      const PAD = { 7: '7', 8: '8', 9: '9', 0: '*', U: '4', I: '5', O: '6', P: '-', J: '1', K: '2', L: '3', ';': '+', M: '0', '.': '.', '/': '/' };
      if (PAD[k.label]) { g.fillStyle = '#c8a828'; g.font = '600 14px Arial'; g.textBaseline = 'top'; g.fillText(PAD[k.label], x + w * 0.6, y + h * 0.5); }
      return false;
    },
  });
  at(S.plate, 0, deckY + m(1.2) + 0.001, kz, root);
  at(S.keys, 0, deckY + m(1.2) + 0.001, kz, root);
  const top = deckY + m(1.2);
  // media strip over the keyboard: black power button, four dark media keys, NEC VERSA label
  const by = top + m(0.8), bz = kz - KD / 2 - m(12);
  // power (black), a light instant-key, the "e" key and ⏮ ⏯ ⏭, captions printed under them (photo)
  darks.push(place(rgeo(m(9), m(2), m(5), m(1.5)), m(-56), by, bz));
  for (const x of [-10, 15, 32, 49]) darks.push(place(rgeo(m(14), m(1.6), m(3.2), m(1.5)), m(x), by, bz));
  root.add(merged([place(rgeo(m(14), m(1.4), m(3.2), m(1.5)), m(-27), by, bz)], deck));
  decals.push(A.geo([0, 200, 512, 32], m(120), m(7.5), m(-3), top + 0.002, bz + m(4.2), true));
  decals.push(A.geo([0, 56, 256, 40], m(26), m(4), m(-120), top + 0.002, bz, true));
  // touchpad + buttons with the centre scroll key
  root.add(merged([
    place(rgeo(m(64), m(1), m(40), m(2)), 0, top - m(0.3), m(38)),
    place(rgeo(m(72), m(1.6), m(13), m(4)), 0, top + m(0.2), m(73)),
  ], padMat));
  root.add(merged([place(rgeo(m(15), m(2.4), m(11), m(2.5)), 0, top + m(0.4), m(73))], btnMat));
  // stickers
  decals.push(
    A.geo([512, 0, 112, 96], m(15), m(13), m(130), TOP + 0.002, m(18), true),
    A.geo([640, 0, 100, 120], m(15), m(18), m(130), TOP + 0.002, m(96), true),
    A.geo([752, 0, 140, 72], m(22), m(11), m(-128), TOP + 0.002, m(100), true),
    A.geo([904, 0, 80, 56], m(10), m(7), m(-135), TOP + 0.002, m(24), true),
  );
  root.add(merged(decals, A.mat));

  // ---------------- hinge barrels, lid: 14.1" panel, NEC plaque, screws ----------------
  const hingeY = TOP + m(7), hingeZ = -D / 2 + m(10);
  root.add(merged([-1, 1].map(s => place(new THREE.CylinderGeometry(m(7.5), m(7.5), m(70), seg(24, 6)).rotateZ(Math.PI / 2), s * m(101), hingeY - m(1), hingeZ)), lidMat, true));
  const LH = m(262), LT = m(8), ly0 = m(4), SH = m(215);
  const { lid, scr, lipGeos } = laptopLid(root, {
    W, LH, LT, r: m(3), mat: lidMat, hingeY, hingeZ, y0: ly0, lip: m(2),
    screen: { w: m(287), h: SH, y: ly0 + m(31) + SH / 2, res: [800, 600], offColor: 0x0c1018, glow: 0xc8d4ff, fps: 10, draw: versaScreen },
  });
  lid.add(merged([A.geo([0, 0, 512, 48], m(100), m(9.4), 0, ly0 + m(13), 0.001)], A.mat));
  lid.add(merged([
    ...lipGeos,
    ...[[-100, LH - m(8) + ly0], [100, LH - m(8) + ly0], [-150, ly0 + m(13)], [152, ly0 + m(13)]]
      .map(([x, y]) => place(new THREE.CylinderGeometry(m(1.8), m(1.8), m(1), seg(12, 6)), m(x), y, m(0.3), Math.PI / 2)), // screws
    place(bgeo(m(5), m(2), m(1)), m(-3), ly0 + LH - m(7), m(0.4)),                                                 // top latch
  ], GROOVE));
  root.add(merged(darks, GROOVE));

  root.add(contactShadows([[0, 0.004, 0, W + 0.4, D + 0.4]]));
  return { group: root, screens: [scr], lid: { obj: lid, open: -0.22, closed: Math.PI / 2 - 0.02 }, view: { y: 1.15, dist: 9 } };
}
// Windows XP after the NEC logo
const versaScreen = winXPScreen({
  boot: (g, W, H) => {
    g.fillStyle = '#1e50c8'; g.font = 'bold 110px Arial'; g.textAlign = 'center'; g.fillText('NEC', W / 2, H / 2);
    g.fillStyle = '#ccc'; g.font = '26px Arial'; g.fillText('Versa P440', W / 2, H / 2 + 48); g.textAlign = 'left';
  },
  title: 'Welcome to Windows XP', line: 'NEC Versa P440  ·  Pentium 4-M 1.6 GHz',
});

MUSEUM.mod['lib/exhibits/versa-p440.js'] = { default: makeVersaP440 };
})();
