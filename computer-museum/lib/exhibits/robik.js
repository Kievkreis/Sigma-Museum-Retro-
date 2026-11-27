// lib/exhibits/robik.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'robik' (catalog id = file name): export default builder → { group, screens, view, onPower }.
// «Робик» (Cherkassy, 1989–1994), a ZX Spectrum-compatible school computer in a keyboard case, with the two
// «Электроника» monitors of the photo: a boxy colour monitor with a strip of knobs under the bezel and a smaller
// rounded monochrome one. Matched to docs/exhibits/10-…/photo.webp; keyboard via pcKeyboard, right monitor via
// crtMonitor (lib/kit/desktop.js), the left one is built here.
const THREE = MUSEUM.mod['three'];
const { agedPlastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, shadowed, bakeAO, smooth01, roundRect, cable } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { crtMonitor, pcKeyboard } = MUSEUM.mod['lib/kit/desktop.js'];
const { rowsToKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const m = (mm) => mm / 100;

/* ---------------- ZX Spectrum-style screen (256 × 192 + border) ---------------- */
const ZX = ['#000000', '#0000d7', '#d70000', '#d700d7', '#00d700', '#00d7d7', '#d7d700', '#d7d7d7'];
const GREY = ['#101410', '#2a3028', '#3c443a', '#4a5448', '#6a7868', '#7c8c7a', '#8ea08c', '#a8bca6'];
function zxScreen(mono = false) {
  const P = mono ? GREY : ZX;
  return (g, W, H, t) => {
    const bx = (W - 256) / 2, by = (H - 192) / 2;
    if (t < 1.2) { g.fillStyle = P[7]; g.fillRect(0, 0, W, H); // boot: white paper and the copyright line
      if (t > 0.4) { g.fillStyle = P[0]; g.font = '8px monospace'; g.fillText('© 1990 РОБИК  ZX-BASIC', bx + 4, by + 186); }
      return; }
    if (t < 4.2) { // LOAD "": red/cyan then blue/yellow stripes in the border
      const fast = t > 2.2, k = Math.floor(t * 60);
      for (let y = 0; y < H; y += 3) { g.fillStyle = fast ? (((y + k * 7) >> 2) & 1 ? P[1] : P[6]) : (((y + k * 3) >> 4) & 1 ? P[2] : P[5]); g.fillRect(0, y, W, 3); }
      g.fillStyle = P[7]; g.fillRect(bx, by, 256, 192);
      g.fillStyle = P[0]; g.font = '8px monospace'; g.fillText('Program: ROBIK', bx + 4, by + 12);
      if (fast) { const rows = Math.floor((t - 2.2) * 48); for (let r = 0; r < Math.min(192, rows); r++) { g.fillStyle = P[(r * 5 + (r >> 3)) % 8]; g.fillRect(bx, by + 16 + r * 0.9, ((r * 37) % 200) + 40, 0.9); } }
      return;
    }
    // the loaded picture: attribute blocks, the title, a robot walking along the bottom
    g.fillStyle = P[1]; g.fillRect(0, 0, W, H);
    g.fillStyle = P[0]; g.fillRect(bx, by, 256, 192);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 32; c++) { g.fillStyle = P[1 + ((c + r * 3) % 7)]; g.fillRect(bx + c * 8, by + r * 8, 8, 8); }
    g.fillStyle = P[6]; g.font = 'bold 28px monospace'; g.fillText('РОБИК', bx + 84, by + 92);
    g.fillStyle = P[5]; g.font = '8px monospace'; g.fillText('1 - ИГРЫ   2 - BASIC   3 - УЧЕБА', bx + 22, by + 118);
    const x = bx + ((t * 30) % 280) - 20, y = by + 150;
    g.fillStyle = P[4]; g.fillRect(x, y, 14, 12); g.fillRect(x + 3, y - 8, 8, 8); g.fillStyle = P[2]; g.fillRect(x + 5, y - 6, 2, 2);
    g.fillStyle = P[4]; g.fillRect(x + 2 + (Math.floor(t * 4) % 2) * 4, y + 12, 3, 6); g.fillRect(x + 9 - (Math.floor(t * 4) % 2) * 4, y + 12, 3, 6);
    if ((t * 1.6) % 1 < 0.5) { g.fillStyle = P[7]; g.fillRect(bx + 4, by + 178, 8, 8); g.fillStyle = P[0]; g.font = 'bold 8px monospace'; g.fillText('K', bx + 6, by + 185); }
  };
}

/* ---------------- boxy colour monitor «Электроника»: 340 × 330 × 340 mm ---------------- */
// Housing with the top sloping down toward the back, a front bezel with a stepped inner frame, a black strip of
// knobs under it. Origin on the floor, screen toward +z.
function boxMonitor({ mat, chinMat, knobMat, screen }) {
  const g = new THREE.Group(), W = m(340), H = m(330), D = m(340), CH = m(40), BH = H - CH, BD = m(26);
  const prof = new THREE.Shape(); // side profile (z, y), the bevel rounds it
  prof.moveTo(0, 0); prof.lineTo(0, H - m(6)); prof.lineTo(-D * 0.3, H - m(6)); prof.lineTo(-D + m(6), H * 0.78); prof.lineTo(-D + m(6), 0); prof.lineTo(0, 0);
  const hGeo = new THREE.ExtrudeGeometry(prof, { depth: W - m(16), bevelEnabled: true, bevelThickness: m(8), bevelSize: m(6), bevelSegments: 3 })
    .rotateY(-Math.PI / 2).translate(W / 2 - m(8), 0, -BD - m(10)); // front face behind the bezel and the glass
  bakeAO(hGeo, (x, y) => 0.68 + 0.32 * smooth01(0, 0.5, y));
  at(shadowed(new THREE.Mesh(hGeo, mat)), 0, 0, 0, g);
  // bezel frame and the stepped inner frame around the glass
  const hw = m(256), hh = m(196), hy = CH + BH / 2 + m(4);
  const outer = roundRect(W, BH, m(10)); outer.holes.push(new THREE.Path(roundRect(hw + m(44), hh + m(44), m(8)).getPoints(seg(8, 3))));
  const fGeo = new THREE.ExtrudeGeometry(outer, { depth: BD - m(6), bevelEnabled: true, bevelThickness: m(3), bevelSize: m(3), bevelSegments: 2, curveSegments: seg(8, 3) })
    .translate(0, CH + BH / 2, -BD + m(3));
  const inner = roundRect(hw + m(40), hh + m(40), m(7)); inner.holes.push(new THREE.Path(roundRect(hw, hh, m(6)).getPoints(seg(8, 3))));
  const iGeo = new THREE.ExtrudeGeometry(inner, { depth: m(10), bevelEnabled: true, bevelThickness: m(2), bevelSize: m(2), bevelSegments: 2, curveSegments: seg(8, 3) })
    .translate(0, hy, -m(16));
  g.add(merged([fGeo.toNonIndexed(), iGeo.toNonIndexed()], mat, true));
  const scr = new Screen(hw + m(6), hh + m(6), screen);
  at(scr.mesh, 0, hy, -m(13), g);
  // chin: black strip with six knobs, a small one and the jack (photo, from the left)
  g.add(at(shadowed(new THREE.Mesh(rgeo(W - m(28), CH - m(6), m(20), m(3)), chinMat)), 0, CH / 2, -m(12)));
  const knobs = [];
  for (const [x, r] of [[-148, 8], [-128, 8], [-108, 8], [-48, 4.5], [8, 9], [58, 9], [108, 9]]) knobs.push(place(new THREE.CylinderGeometry(m(r), m(r * 1.05), m(10), seg(16, 8)).rotateX(Math.PI / 2), m(x), CH / 2, -m(1)));
  knobs.push(place(new THREE.CylinderGeometry(m(3.5), m(3.5), m(4), seg(10, 6)).rotateX(Math.PI / 2), m(146), CH / 2, -m(2)));
  g.add(merged(knobs, knobMat));
  return { group: g, scr, W, D, fz: 0, labelY: CH + m(14) };
}

/* ---------------- the Robik keyboard: 13 units of keys + the four arrows on the right ---------------- */
function layoutRobik() {
  const n = (k) => Array.from({ length: k }, () => ['']);
  const keys = rowsToKeys([
    { z: 0, k: [['', 1, 1], ...n(11), ['', 1, 1]] },
    { z: 1, k: [['', 1.5, 1], ...n(10), ['', 1.5, 1]] },
    { z: 2, k: [['', 1, 1], ...n(11), ['', 1, 1]] },
    { z: 3, k: [['', 1.5, 1], ...n(10), ['', 1.5, 1]] },
    { z: 4, k: [['', 1.5, 1], ['', 1.5, 1], [' ', 8], ['', 1, 1], ['', 1, 1]] },
    { z: 3, x: 15.4, k: [['‹', 1.3, 0, 2], ['^', 1.1, 0], ['›', 1.3, 3, 2]] },
    { z: 4, x: 16.7, k: [['ˇ', 1.1, 0]] },
  ]);
  let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return keys.map(k => (k.kind === 0 && k.w < 2 && k.x < 15 && rnd() < 0.55 ? { ...k, kind: 2 } : k));
}
function arrowLegends(ink) { // the legends are worn off; only the arrow keys still show their chevrons
  return (g, k, x, y, w, h) => {
    const a = { '‹': Math.PI, '›': 0, '^': -Math.PI / 2, 'ˇ': Math.PI / 2 }[k.label];
    if (a === undefined) return true;
    const cx = x + w / 2, cy = y + h * (k.h > 1 ? 0.3 : 0.5), r = Math.min(w, h) * (k.h > 1 ? 0.12 : 0.2);
    g.strokeStyle = ink; g.lineWidth = r * 0.35; g.beginPath();
    g.moveTo(cx + Math.cos(a + 2.2) * r, cy + Math.sin(a + 2.2) * r); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a - 2.2) * r, cy + Math.sin(a - 2.2) * r); g.stroke();
    return true;
  };
}

function makeRobik() {
  const root = new THREE.Group();
  // photo (background #dfe1e4): keyboard case #a49f79, light keys #b9b497, grey keys #9a9781, orange key #c2a76b;
  // monitors: left housing top #899192 (a cool grey; the front is in shadow), right bezel #232217, screens #192016 and
  // #555942 (grey-green mono phosphor). Cream hexes lose saturation, greys lean cool (the room light is warm)
  const kbMat = agedPlastic(0xa6a07e, 0.62);
  const monL = agedPlastic(0x4e5254, 0.6), chin = agedPlastic(0x1e1f1c, 0.5), knob = agedPlastic(0x2c2d2a, 0.45);
  const monR = agedPlastic(0x3e4142, 0.55), monRD = agedPlastic(0x323536, 0.6);
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x3a3f36, emissive: 0x6cff4a, emissiveIntensity: 0, roughness: 0.3 });
  const cord = new THREE.MeshStandardMaterial({ color: 0x2a2a28, roughness: 0.6 });

  // ---------------- keyboard: 414 × 205 mm, 36 → 42 mm (19 mm pitch) ----------------
  const K = pcKeyboard({
    caseMat: kbMat, keys: layoutRobik(), u: m(19), side: m(24), backM: m(14), frontM: m(96), front: m(36), back: m(42), rimH: m(0.8),
    sculpt: {
      keyH: m(11), taper: [0.8, 0.76], row: (k) => Math.floor(k.z + 1e-6),
      profile: [{ h: 1.06, tilt: 0.12 }, { h: 1.02, tilt: 0.06 }, { h: 1, tilt: 0 }, { h: 1, tilt: -0.06 }, { h: 1.04, tilt: -0.1 }],
      colors: { 0: '#c4bfa2', 1: '#8e8c7c', 2: '#c8bc8e', 3: '#d2a454' }, plateColor: '#9c9678', paint: arrowLegends('#6a6656'), roughness: 0.62,
    },
  });
  const kz = 1.15;
  at(K.group, 0, 0, kz, root);
  // speaker slits and the embossed robot logo above the arrows
  const u = m(19), x0 = -K.S.W / 2, zr = K.zc - K.S.D / 2;
  const slits = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) slits.push(place(bgeo(m(2.2), m(1), m(6)), x0 + 16.6 * u + i * m(4), m(1.2), zr + 1.6 * u + r * m(9)));
  slits.push(place(bgeo(m(3.4), m(0.6), m(3.4)), x0 + 16.2 * u + m(52), m(1.2), zr + 1.0 * u)); // power LED window
  K.deck.add(merged(slits, GROOVE));
  at(new THREE.Mesh(new THREE.CylinderGeometry(m(1.4), m(1.4), m(1.2), seg(10, 6)), ledMat), x0 + 16.2 * u + m(52), m(1.4), zr + 1.0 * u, K.deck);
  const L = decalAtlas(128, 96, (g) => { // the embossed logo: a stylised robot and the name, barely darker than the case
    g.strokeStyle = 'rgba(110,100,70,0.55)'; g.lineWidth = 4; g.strokeRect(10, 10, 50, 40); g.strokeRect(24, 50, 22, 26);
    g.beginPath(); g.moveTo(60, 30); g.lineTo(110, 30); g.moveTo(60, 70); g.lineTo(110, 70); g.stroke();
    g.fillStyle = 'rgba(110,100,70,0.55)'; g.font = 'bold 18px Arial'; g.fillText('РОБИК', 64, 58);
  });
  K.deck.add(new THREE.Mesh(L.geo([0, 0, 128, 96], m(36), m(27), x0 + 14.8 * u, m(1.0), zr + 1.4 * u, true), L.mat));

  // ---------------- left: colour monitor ----------------
  const ML = boxMonitor({ mat: monL, chinMat: chin, knobMat: knob,
    screen: { bulge: 0.05, res: [320, 240], pixel: true, offColor: 0x1c241c, glow: 0xc0d0ff, fps: 15, draw: zxScreen(false) } });
  const lg = at(ML.group, -2.35, 0, -0.75, root);
  lg.rotation.y = 0.04;
  // ---------------- right: monochrome monitor, 300 × 235 × 300 mm, straight on the table ----------------
  const MR = crtMonitor({
    mat: monR, footMat: monRD, W: m(300), H: m(232), D: m(300), arch: 0, r: m(26), y0: m(6), fz: m(10), bezelD: m(30),
    hole: [m(232), m(172), m(10)], holeR: m(18), bev: m(10), taper: 0.6, straight: m(60), foot: { r: m(30), h: m(2) }, neck: [m(20), m(20)],
    screen: { bulge: 0.06, res: [320, 240], pixel: true, offColor: 0x4a5040, glow: 0xd0e0c0, fps: 15, draw: zxScreen(true) },
  });
  const rg = at(MR.group, 2.15, 0, -1.0, root);
  rg.rotation.y = -0.05;

  // nameplates: black «электроника» strip (left), silver plate with the logo (right)
  const A = decalAtlas(512, 64, (g) => {
    g.textBaseline = 'middle';
    g.fillStyle = '#101010'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#d8d8d8'; g.font = '600 18px Arial'; g.fillText('электроника', 60, 17);
    g.strokeStyle = '#d8d8d8'; g.lineWidth = 2; g.beginPath(); g.arc(30, 16, 8, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#c9cbcc'; g.fillRect(256, 0, 256, 32); g.fillStyle = '#1a1a1a'; g.font = '700 17px Arial'; g.fillText('ЭЛЕКТРОНИКА', 312, 17);
    g.beginPath(); g.arc(282, 16, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c9cbcc'; g.fillRect(280, 8, 4, 16);
  });
  lg.add(new THREE.Mesh(A.geo([0, 0, 256, 32], m(80), m(10), m(-110), ML.labelY, m(0.4)), A.mat));
  rg.add(new THREE.Mesh(A.geo([256, 0, 256, 32], m(56), m(7), m(-80), m(24), MR.fz + 0.002), A.mat));

  // cables from the monitors to the back of the keyboard
  root.add(cable([[-2.2, 0.15, -4.1], [-1.6, 0.03, -4.3], [-0.6, 0.03, -2.4], [-0.4, 0.2, kz - K.D / 2 + 0.02]], m(3), cord));
  root.add(cable([[2.1, 0.15, -3.9], [1.4, 0.03, -3.6], [0.5, 0.03, -2.2], [0.3, 0.2, kz - K.D / 2 + 0.02]], m(3), cord));

  root.add(contactShadows([
    [0, 0.004, kz, K.W + 0.45, K.D + 0.45],
    [-2.35, 0.004, -0.75 - 1.4, 3.9, 3.9],
    [2.15, 0.004, -1.0 - 1.3, 3.4, 3.4],
  ]));

  const onPower = (on) => { ledMat.emissiveIntensity = on ? 1.4 : 0; ledMat.color.set(on ? 0x6cff4a : 0x3a3f36); };
  return { group: root, screens: [ML.scr, MR.scr], view: { y: 1.5, dist: 12 }, onPower };
}

MUSEUM.mod['lib/exhibits/robik.js'] = { default: makeRobik };
})();
