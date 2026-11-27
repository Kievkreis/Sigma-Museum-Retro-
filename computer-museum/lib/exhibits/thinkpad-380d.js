// lib/exhibits/thinkpad-380d.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'thinkpad-380d' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { makeCanvas, canvasTex, GROOVE, RUBBER, agedPlastic, bakeAO, aoFloor, rgeo, bgeo, place, merged, contactShadows, rbox, cyl, at, ibmLogo } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen, winClassicScreen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// IBM ThinkPad 380D keyboard (ISO, as on the exhibit): two half-height rows on top (Esc, the status window
// gap, PrtSc…PgUp / F1…F12, Del, End, PgDn), ISO Enter, extra < key, inverted-T arrows hanging below the Fn row.
// Every key is dark grey; letters, digits and punctuation carry a white sticker (painted, see makeThinkPad380D).
function layoutThinkPad380() {
  const H = 0.55, z = 1.15, fw = 0.93, g = 0.295;
  const F = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ['F' + (a + i), fw]);
  return rowsToKeys([
    { z: 0, h: H, k: [['Esc', 1], 7.75, ['PrtSc\nSysRq', 1], ['Scroll\nLock', 1], ['Pause\nBreak', 1], 0.25, ['Insert', 1], ['Home', 1], ['Page\nUp', 1]] },
    { z: H, h: H, k: [...F(1, 4), g, ...F(5, 8), g, ...F(9, 12), 0.25, ['Delete', 1], ['End', 1], ['Page\nDown', 1]] },
    { z, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['⟵', 2]] },
    { z: z + 1, k: [['Tab', 1.75], ...chars('Q W E R T Y U I O P [ ]'), ['↵', 1.25, 0, 2]] },
    { z: z + 2, k: [['Caps\nLock', 1.75], ...chars("A S D F G H J K L ; ' \\")] },
    { z: z + 3, k: [['⇧', 1.25], ['<', 1], ...chars('Z X C V B N M , . /'), ['⇧', 2.75]] },
    { z: z + 4, k: [['Fn', 1], ['Ctrl', 1.25], ['Alt', 1.25], ['', 5.5], ['Alt Gr', 1.25], ['Ctrl', 1.25]] },
    { z: z + 4, x: 13, h: 0.65, k: [['↑', 1]] },
    { z: z + 4.65, x: 12, h: 0.65, k: [['←', 1], ['↓', 1], ['→', 1]] },
  ]);
}
// Windows 95 on the ThinkPad: IBM boot logo, then the teal desktop with a taskbar
const win95Screen = winClassicScreen({
  boot: (g, W, H) => {
    ibmLogo(g, W / 2, H / 2 - 30, 120, '#3c6fd8');
    g.fillStyle = '#ddd'; g.font = 'italic bold 34px Arial'; g.textAlign = 'center'; g.fillText('ThinkPad', W / 2, H / 2 + 60); g.textAlign = 'left';
  },
  title: 'Welcome to Windows 95', line: 'IBM ThinkPad 380D  ·  Pentium 150 MHz',
});
// IBM ThinkPad 380D (1997), matched to the exhibit photo and IBM's specs (300 × 234 × 59–62 mm, 12.1" screen):
// matte black boxy shells, dark grey keys with white Latin/red Cyrillic stickers, red TrackPoint and buttons,
// status window with a speaker grille over the F-row, hinge spine with screws, brightness slider on the bezel.
// 1 unit = 100 mm.
function makeThinkPad380D() {
  const root = new THREE.Group();
  const m = (mm) => mm / 100;
  // black ABS reads #1c1d1f (base) … #20242b (lid, a touch bluer) on the photo
  // (the hall's key light lifts black a lot: the hex is darker than the pipette)
  const shell = agedPlastic(0x0f1011, 0.6, { envMapIntensity: 0.5 }), shellD = agedPlastic(0x0b0b0c, 0.7, { envMapIntensity: 0.4 });
  const lidMat = agedPlastic(0x0d0e11, 0.55, { envMapIntensity: 0.5 }), shellL = agedPlastic(0x242428, 0.6);
  const red = agedPlastic(0xa8180c, 0.5), tpRed = agedPlastic(0xb8352b, 0.95);
  const BLACK = GROOVE;
  const W = m(300), D = m(234), TOP = m(44);

  // decals: one atlas, 4 cells of 256×128 (Pentium MMX sticker, IBM ThinkPad badge, status icons, slider ribs)
  const atlas = canvasTex(512, 256, (g) => {
    // Pentium MMX "intel inside" sticker: dark disc with silver print
    g.fillStyle = '#2a2a2c'; g.beginPath(); g.ellipse(128, 58, 70, 46, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#9a9a9a'; g.lineWidth = 4; g.beginPath(); g.ellipse(124, 56, 52, 32, -0.2, 0.4, Math.PI * 1.85); g.stroke();
    g.fillStyle = '#b8b8b8'; g.font = 'italic bold 22px Arial'; g.textAlign = 'center'; g.fillText('intel', 122, 50);
    g.font = 'bold 13px Arial'; g.fillText('inside', 124, 70); g.font = '18px Arial'; g.fillText('pentium', 128, 118);
    g.font = 'bold 13px Arial'; g.fillText('MMX', 190, 96);
    // IBM ThinkPad badge (tilted, colour IBM stripes)
    g.save(); g.translate(384, 64); g.rotate(-0.32);
    const c = makeCanvas(256, 128), a = c.getContext('2d');
    ibmLogo(a, 128, 56, 78, '#fff');
    a.globalCompositeOperation = 'source-in';
    ['#e0302a', '#2a8ad8', '#3aa848'].forEach((col, i) => { a.fillStyle = col; a.fillRect(56 + i * 48, 0, 48, 128); });
    g.drawImage(c, -128, -76);
    g.fillStyle = '#c8c8c8'; g.font = 'italic bold 26px Arial'; g.textAlign = 'center'; g.fillText('ThinkPad', 0, 30);
    g.restore();
    // status icons (battery, drive, caps, num, scroll, power …)
    g.strokeStyle = '#5c5c58'; g.fillStyle = '#5c5c58'; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const x = 12 + i * 35; g.strokeRect(x, 172, 24, 40); if (i % 2) g.fillRect(x + 7, 180, 10, 24); }
    // slider ribs
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#3a3a3e' : '#0c0c0e'; g.fillRect(256, 128 + i * 9, 256, 9); }
  });
  const decalMat = new THREE.MeshStandardMaterial({ map: atlas, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const sticker = (cell, w, h, flat = false) => {
    const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv, col = cell % 2, row = cell >> 1;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, col * 0.5 + uv.getX(i) * 0.5, 0.5 - row * 0.5 + uv.getY(i) * 0.5);
    if (flat) geo.rotateX(-Math.PI / 2);
    return new THREE.Mesh(geo, decalMat);
  };

  // ---------------- base (one thick shell, a seam line along the front) ----------------
  const body = rbox(W, TOP - m(1), D, m(4), shell, 3);
  bakeAO(body.geometry, aoFloor(TOP - m(1), 0.2, 0.55));
  at(body, 0, m(1) + (TOP - m(1)) / 2, 0, root);
  root.add(merged([[-1.35, 1.0], [1.35, 1.0], [-1.35, -1.0], [1.35, -1.0]].map(([x, z]) =>
    place(new THREE.CylinderGeometry(0.06, 0.06, m(1), seg(12, 6)), x, m(0.5), z)), RUBBER));

  // ---------------- keyboard ----------------
  const u = m(17.5), keys = layoutThinkPad380();
  // Russian stickers as on the exhibit (white label, black Latin, red Cyrillic)
  const CYR = { '`': 'ё', Q: 'й', W: 'ц', E: 'у', R: 'к', T: 'е', Y: 'н', U: 'г', I: 'ш', O: 'щ', P: 'з', '[': 'х', ']': 'ъ',
    A: 'ф', S: 'ы', D: 'в', F: 'а', G: 'п', H: 'р', J: 'о', K: 'л', L: 'д', ';': 'ж', "'": 'э', '\\': '/',
    Z: 'я', X: 'ч', C: 'с', V: 'м', B: 'и', N: 'т', M: 'ь', ',': 'б', '.': 'ю', '/': '.', '<': '' };
  const SHIFT = { 1: '!', 2: '@', 3: '#', 4: '$', 5: '%', 6: '^', 7: '&', 8: '*', 9: '(', 0: ')', '-': '_', '=': '+' };
  const S = buildSculptedKeys({
    keys, u, keyH: m(5.5), taper: [0.86, 0.82], gap: 0.12,
    row: (k) => (k.z < 1 ? 0 : 1), profile: [{ h: 0.7, tilt: 0 }, { h: 1, tilt: 0 }],
    colors: { 0: '#272826' }, legendColor: '#c8c8c0', plateColor: '#0a0a0b',
    plateSize: [15 * u + 0.05, 6.45 * u + 0.05], PPU: 96, roughness: 0.62,
    paint: (g, k, x, y, w, h) => {
      const L = k.label, sk = L.length === 1 && (L in CYR || L in SHIFT);
      if (!sk) {
        if (k.label === 'Alt') { g.fillStyle = '#4fae6c'; g.font = '600 13px Arial'; g.textBaseline = 'top'; g.fillText('Alt', x + 8, y + 6); return true; }
        return false;
      }
      g.fillStyle = '#e6e5df'; g.beginPath(); g.roundRect(x + w * 0.08, y + h * 0.08, w * 0.84, h * 0.6, 4); g.fill();
      g.textBaseline = 'top'; g.fillStyle = '#1c1c1c'; g.font = '600 20px Arial';
      if (L in SHIFT) { g.font = '600 15px Arial'; g.fillText(SHIFT[L], x + w * 0.16, y + h * 0.1); g.fillText(L, x + w * 0.16, y + h * 0.38); }
      else g.fillText(L, x + w * 0.16, y + h * 0.12);
      if (CYR[L]) { g.fillStyle = '#d0281e'; g.font = '600 18px Arial'; g.fillText(CYR[L], x + w * 0.54, y + h * 0.34); }
      return true;
    },
  });
  const kz = -0.29;
  at(S.plate, 0, TOP + 0.001, kz, root);
  at(S.keys, 0, TOP + 0.001, kz, root);
  const kx = (ux) => ux * u - S.W / 2, kzz = (uz) => kz + uz * u - S.D / 2; // key units → world
  // status window over the F-row: speaker grille + indicator icons; a dark frame line around the keyboard
  root.add(merged([place(rgeo(7.2 * u, m(1), 0.5 * u, m(0.6)), kx(4.75), TOP + m(0.5) + 0.002, kzz(0.27))], shellL));
  at(sticker(2, 2.9 * u, 1.45 * u, true), kx(6.0), TOP + m(1.1) + 0.003, kzz(0.27) + 0.01, root);
  const darks = [];
  for (let i = 0; i < 9; i++) darks.push(place(bgeo(0.012, m(1), 0.055), kx(1.45) + i * 0.025, TOP + m(1.05), kzz(0.27)));
  for (const [w, d, x, z] of [[S.W + 0.06, 0.02, 0, kzz(0) - 0.02], [S.W + 0.06, 0.02, 0, kzz(6.45) + 0.02], [0.02, S.D + 0.06, -S.W / 2 - 0.02, kz], [0.02, S.D + 0.06, S.W / 2 + 0.02, kz]])
    darks.push(place(bgeo(w, 0.004, d), x, TOP + 0.001, z));

  // ---------------- TrackPoint, mouse buttons, mic, latch slots, Pentium sticker ----------------
  const tp = cyl(m(3.2), m(3.6), m(7), tpRed, 16); tp.castShadow = false;
  at(tp, kx(6.75), TOP + m(3), kzz(4.15), root);
  const fy = kzz(6.45), bz = fy + 0.11;
  root.add(merged([place(rgeo(0.62, m(1.2), 0.17, m(1)), kx(6.75), TOP + m(0.4), bz)], shellD));
  root.add(merged([-1, 1].map(s => place(rgeo(0.27, m(1.2), 0.065, m(0.8)), kx(6.75) + s * 0.142, TOP + m(1), bz + 0.02)), red));
  darks.push(
    place(bgeo(0.6, 0.004, 0.012), kx(6.75), TOP + m(1.1), bz - 0.055),                     // seam above the buttons
    place(new THREE.CylinderGeometry(m(0.7), m(0.7), 0.004, seg(10, 6)), -1.3, TOP + 0.001, fy + 0.13), // microphone
    ...[-1, 1].map(s => place(bgeo(0.12, 0.004, 0.035), s * 1.21, TOP + 0.001, D / 2 - 0.05)), // lid latch slots
    place(bgeo(W - 0.06, m(0.6), 0.004), 0, TOP - m(5), D / 2 + 0.001),                    // seam on the front face
    place(rgeo(0.26, m(1.2), 0.006, m(0.4)), 0, m(26), D / 2 + 0.002),                      // IR window
  );
  at(sticker(0, 0.26, 0.13, true), -1.12, TOP + 0.002, D / 2 - 0.2, root);

  // ---------------- hinge spine: segments, cable cover in the middle, screws at both ends ----------------
  const hingeY = TOP + m(5.5), hingeZ = -D / 2 + 0.11;
  root.add(merged([place(rgeo(2.74, m(11), 0.2, m(4)), 0, TOP + m(3), hingeZ)], shellD, true));
  for (const x of [-0.67, -0.57, -0.19, 0.22, 0.59]) darks.push(place(bgeo(0.012, m(9), 0.006), x, TOP + m(3.5), hingeZ + 0.1));
  root.add(merged([place(rgeo(0.42, m(9), 0.03, m(1)), 0.02, TOP + m(3.5), hingeZ + 0.1)], shell));
  root.add(merged([-1.05, 1.07].map(x => place(new THREE.CylinderGeometry(m(1.6), m(1.6), 0.008, seg(16, 6)), x, TOP + m(3.5), hingeZ + 0.1, Math.PI / 2)), shellL));

  // ---------------- lid: 12.1" panel, bezel step, IBM badge, brightness slider, latches ----------------
  const lid = at(new THREE.Group(), 0, hingeY, hingeZ, root);
  const LH = m(218), LT = m(15), ly0 = m(5);
  at(rbox(W, LH, LT, m(3), lidMat, 3), 0, ly0 + LH / 2, -LT / 2, lid);
  const SW = m(246), SH = m(184.5), sx = -0.035, sy = ly0 + m(20) + SH / 2;
  lid.add(merged([ // a thin lighter lip, then the step down to the glass
    place(bgeo(SW + 0.06, 0.03, 0.006), sx, sy + SH / 2 + 0.015, 0.002), place(bgeo(SW + 0.06, 0.03, 0.006), sx, sy - SH / 2 - 0.015, 0.002),
    place(bgeo(0.03, SH, 0.006), sx - SW / 2 - 0.015, sy, 0.002), place(bgeo(0.03, SH, 0.006), sx + SW / 2 + 0.015, sy, 0.002),
  ], shellL));
  const scr = new Screen(SW, SH, { res: [800, 600], offColor: 0x121416, glow: 0xc8d4ff, fps: 10, draw: win95Screen });
  at(scr.mesh, sx, sy, 0.004, lid);
  at(sticker(1, 0.2, 0.1), 1.35, sy + SH / 2 - 0.08, 0.002, lid);
  const lidDark = [
    place(rgeo(0.075, 0.64, 0.006, m(1)), 1.36, 0.86, 0.002),                                  // slider slot
    ...[-1.27, 1.2].map(x => place(bgeo(0.09, 0.035, 0.012), x, ly0 + LH - 0.03, 0.004)),      // latch hooks
  ];
  lid.add(merged(lidDark, BLACK));
  at(sticker(3, 0.06, 0.24), 1.36, 0.7, 0.012, lid);                                           // ribbed knob
  lid.add(merged([place(rgeo(0.065, 0.25, 0.012, m(1)), 1.36, 0.7, 0.005)], shellL));
  root.add(merged(darks, BLACK));

  root.add(contactShadows([[0, 0.004, 0, W + 0.4, D + 0.4], [kx(6.75), TOP + 0.002, bz, 0.8, 0.3]]));
  return { group: root, screens: [scr], lid: { obj: lid, open: -0.18, closed: Math.PI / 2 - 0.02 }, view: { y: 1.05, dist: 8.4 } };
}

MUSEUM.mod['lib/exhibits/thinkpad-380d.js'] = { default: makeThinkPad380D };
})();
