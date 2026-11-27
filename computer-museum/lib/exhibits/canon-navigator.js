// lib/exhibits/canon-navigator.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'canon-navigator' (catalog id = file name): export default builder → { group, screens, view, onPower }.
// Canon Navigator HD-40 (1990): a black all-in-one with a telephone handset docked on the left of a 9" grayscale
// touchscreen, the thermal printer under the top lid ("Canon"), speaker, 1.44 MB floppy and LED in the base strip,
// a light grey Genius keyboard. Matched to docs/exhibits/12-…/photo.webp; keyboard via pcKeyboard (lib/kit/desktop.js).
const THREE = MUSEUM.mod['three'];
const { agedPlastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, shadowed, bakeAO, smooth01, aoFloor, roundRect, cable, coilCable } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { Screen, crtFx } = MUSEUM.mod['lib/kit/screen.js'];
const { pcKeyboard, winLegends } = MUSEUM.mod['lib/kit/desktop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const m = (mm) => mm / 100;

/* ---------------- Navigator shell on a 640 × 350 grayscale EGA screen ---------------- */
function navScreen() {
  return (g, W, H, t) => {
    if (t < 2.4) { // boot: Canon logo, then NAVIGATOR fading in
      g.fillStyle = '#0c0d0c'; g.fillRect(0, 0, W, H);
      if (t > 0.4) { g.fillStyle = '#c8d0d0'; g.font = 'italic 900 64px Georgia, serif'; g.textAlign = 'center'; g.fillText('Canon', W / 2, H * 0.45); }
      if (t > 1.2) { g.globalAlpha = Math.min(1, (t - 1.2) * 1.5); g.font = '600 26px Arial'; g.fillText('N A V I G A T O R', W / 2, H * 0.62); g.globalAlpha = 1; }
      g.textAlign = 'left'; crtFx(g, W, H, { scan: 0.1, vign: 0.35 });
      return;
    }
    g.fillStyle = '#b4c4c4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7c8888'; g.fillRect(8, 8, 26, 22);
    g.fillStyle = '#202424'; g.font = '14px "Courier New", monospace'; g.textAlign = 'right';
    const s = Math.floor(t) % 60;
    g.fillText(`Tue 01/01/80 01:${String(23 + Math.floor(t / 60)).padStart(2, '0')}:${String(s).padStart(2, '0')} a.m.`, W - 12, 22); g.textAlign = 'left';
    // the touch menu: one row lights up as if pressed
    const rows = ['Display', 'Print', 'Phone', 'Fax'], sel = Math.floor((t - 2.4) / 1.6) % rows.length;
    rows.forEach((r, i) => {
      const y = 70 + i * 52;
      g.fillStyle = i === sel ? '#7c8a8a' : '#b4c4c4'; g.fillRect(100, y, 440, 34);
      g.strokeStyle = '#2a3030'; g.lineWidth = 2; g.strokeRect(100, y, 440, 34); g.strokeRect(96, y - 4, 448, 42);
      g.fillStyle = '#1a1e1e'; g.font = '18px "Courier New", monospace'; g.fillText(r, 120, y + 23);
      g.fillStyle = '#3a4242'; g.fillRect(470, y + 10, 52, 14);
    });
    g.fillStyle = '#2a3030'; g.font = '13px "Courier New", monospace'; g.fillText('Touch a box to select.', 100, H - 26);
    crtFx(g, W, H, { scan: 0.08, vign: 0.3 });
  };
}

/* ---------------- the all-in-one: 340 × 307 × 360 mm (photo front: 560 px → 0.607 mm/px) ---------------- */
// (left, top) mm on the front, measured from the photo; t = 0 at the top of the lid band
function makeUnit({ mat, dark, light, ledMat, screen }) {
  const g = new THREE.Group(), W = m(340), D = m(360), fz = D / 2;
  const P = (geo, l, t, w, h, z) => place(geo, m(l + w / 2 - 170), m(307 - t - h / 2), fz + z);
  // printer lid band (t 0–36), main box (36–282), recessed plinth (282–307)
  const lid = rgeo(W + m(4), m(36), D + m(2), m(6), 3); bakeAO(lid, aoFloor(m(36), 0.03, 0.85));
  at(shadowed(new THREE.Mesh(lid, mat)), 0, m(307 - 18), m(1), g);
  const body = rgeo(W, m(246), D, m(5), 3); bakeAO(body, (x, y) => 0.7 + 0.3 * smooth01(-m(123), -m(60), y));
  at(shadowed(new THREE.Mesh(body, mat)), 0, m(25 + 123), 0, g);
  at(shadowed(new THREE.Mesh(rgeo(m(290), m(26), D - m(40), m(4), 2), dark)), 0, m(13), -m(18), g);
  // monitor bezel: a frame sloping down to the glass, standing out of the front
  const bw = m(264), bh = m(205), bev = m(14), hw = m(186), hh = m(131), hy = m(-12);
  const shape = roundRect(bw - 2 * bev, bh - 2 * bev, m(10));
  shape.holes.push(new THREE.Path(roundRect(hw + 2 * bev, hh + 2 * bev, m(6) + bev, 0, hy).getPoints(seg(10, 4))));
  const bez = new THREE.ExtrudeGeometry(shape, { depth: m(4), bevelEnabled: true, bevelThickness: m(10), bevelSize: bev, bevelSegments: 3, curveSegments: seg(10, 4) });
  bakeAO(bez, (x, y) => 0.75 + 0.25 * smooth01(-bh / 2, -bh / 2 + 0.3, y));
  at(shadowed(new THREE.Mesh(bez, mat)), m(74 + 132 - 170), m(307 - 36 - 102.5), fz + m(4), g);
  const scr = new Screen(hw + m(4), hh + m(4), screen);
  at(scr.mesh, m(74 + 132 - 170), m(307 - 36 - 102.5) + hy, fz + m(5), g);
  // handset niche, speaker slats, floppy recess and slot, lid seam
  const darks = [];
  darks.push(P(rgeo(m(66), m(200), m(2), m(8)), 5, 39, 66, 200, m(0.4)));
  for (let i = 0; i < 8; i++) darks.push(P(bgeo(m(82), m(1.6), m(1)), 85, 249 + i * 2.8, 82, 1.6, m(0.6)));
  darks.push(P(rgeo(m(88), m(23), m(2), m(2)), 211, 248, 88, 23, m(0.4)));
  g.add(merged(darks, dark));
  const lights = [P(bgeo(m(70), m(2.4), m(1)), 220, 258, 70, 2.4, m(1.6)), P(rgeo(m(12), m(5), m(2), m(1)), 284, 263, 12, 5, m(1.6))];
  g.add(merged(lights, GROOVE));
  at(new THREE.Mesh(new THREE.CylinderGeometry(m(1.8), m(1.8), m(2), seg(10, 6)).rotateX(Math.PI / 2), ledMat), m(314 - 170), m(307 - 257), fz + m(0.8), g);
  // the handset: a flat bar with the earpiece and mouthpiece bulging forward
  const hs = [rgeo(m(46), m(196), m(30), m(14), 3).translate(0, 0, 0),
    rgeo(m(50), m(48), m(34), m(14), 3).translate(0, m(70), m(3)), rgeo(m(50), m(48), m(34), m(14), 3).translate(0, -m(70), m(3))];
  const hGeo = merged(hs, mat, true); hGeo.geometry.translate(m(37.5 - 170), m(307 - 140), fz + m(17));
  g.add(hGeo);
  // printed: Canon on the lid (embossed, light), NAVIGATOR on the bezel
  const A = decalAtlas(256, 64, (c) => {
    c.textBaseline = 'middle'; c.fillStyle = '#7c7c78'; c.font = 'italic 900 34px Georgia, serif'; c.fillText('Canon', 6, 32);
    c.fillStyle = '#a8a8a4'; c.font = '600 15px Arial'; c.letterSpacing = '2px'; c.fillText('NAVIGATOR', 136, 34);
  });
  g.add(merged([A.geo([0, 8, 120, 48], m(40), m(16), m(48 - 170), m(307 - 20), fz + m(2.1)),
    A.geo([130, 20, 126, 28], m(40), m(8.9), m(279 - 170), m(307 - 233), fz + m(18.2))], A.mat));
  return { group: g, scr, W, D, H: m(307), fz, handsetBottom: [m(37.5 - 170), m(307 - 238), fz + m(24)] };
}

function makeCanonNavigator() {
  const root = new THREE.Group();
  // photo (background #dfe1e4): lid band #41413d, bezel #272521, handset #21201d, base #0f100d — black plastic, matte,
  // the lid lit from above; screen #9eb2b4 (grey-blue phosphor). Keyboard case #c2b39b, keys #b2a591 in shade,
  // modifiers #c4c9cb (a cooler grey). Black needs a lifted hex in the warm room light (agedPlastic renders ~20 % lighter)
  const black = agedPlastic(0x262729, 0.5), dark = agedPlastic(0x141516, 0.6);
  const kbMat = agedPlastic(0xc8c2b2, 0.6);
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x3a3f36, emissive: 0x9cff3a, emissiveIntensity: 0, roughness: 0.3 });
  const coilMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.45 });
  const beige = new THREE.MeshStandardMaterial({ color: 0xc8c2b0, roughness: 0.55 });

  // ---------------- unit ----------------
  const U = makeUnit({ mat: black, dark, light: kbMat, ledMat,
    screen: { bulge: 0.05, res: [640, 350], offColor: 0x3a4240, glow: 0xd0e0e0, fps: 10, draw: navScreen() } });
  const uz = -1.15;
  at(U.group, 0, 0, uz, root);

  // ---------------- Genius 104-key keyboard: 455 × 170 mm ----------------
  const K = pcKeyboard({
    caseMat: kbMat, u: m(18.8), side: m(14), backM: m(22), frontM: m(26), front: m(20), back: m(32), rimH: m(2),
    leds: { labels: ['Num\nLock', 'Caps\nLock', 'Scroll\nLock'], panel: '#d4d0c4', ink: '#3a5a9a', lamp: '#4a5a4a' },
    sculpt: {
      keyH: m(9.5), taper: [0.82, 0.78],
      row: (k) => (k.z === 0 ? 0 : Math.floor(k.z - 1.5 + 1e-6) + 1),
      profile: [{ h: 1, tilt: 0.06 }, { h: 1.06, tilt: 0.12 }, { h: 1.02, tilt: 0.06 }, { h: 0.98, tilt: 0 }, { h: 1, tilt: -0.06 }, { h: 1.03, tilt: -0.09 }],
      colors: { 0: '#d2ccbc', 1: '#c6cacc' }, legendColor: '#3a5a9a', plateColor: '#a8a294', paint: winLegends('#3a5a9a'),
    },
  });
  const kz = uz + U.D / 2 + 0.35 + K.D / 2;
  at(K.group, 0, 0, kz, root);
  const B = decalAtlas(128, 32, (g) => { g.fillStyle = '#3a6ac0'; g.font = 'italic 900 24px Arial'; g.textBaseline = 'middle'; g.fillText('Genius', 6, 17); });
  K.deck.add(new THREE.Mesh(B.geo([0, 0, 100, 32], m(24), m(7.7), -K.W / 2 + m(32), m(2.3), -K.D / 2 + m(11), true), B.mat));

  // ---------------- the coiled handset cord and the keyboard cable ----------------
  const [hx, hy, hz] = U.handsetBottom;
  root.add(coilCable([[hx, hy, uz + hz - 0.1], [hx - 0.1, hy - 0.6, uz + hz + 0.1], [hx - 0.4, 0.06, uz + hz + 0.25], [-2.4, 0.06, kz - 0.9],
    [-3.6, 0.06, kz - 0.6], [-4.1, 0.06, kz + 0.4], [-3.6, 0.06, kz + 1.0], [-3.0, 0.06, kz + 0.3], [-2.7, 0.06, kz - 0.3], [-2.1, 0.06, kz - 0.75]],
    { turns: 110, R: m(5.5), r: m(1.6), mat: coilMat }));
  root.add(cable([[0.2, 0.2, kz - K.D / 2 + 0.02], [0.5, 0.03, kz - K.D / 2 - 0.25], [1.1, 0.03, uz + U.D / 2 + 0.15], [0.6, 0.15, uz + U.D / 2 + 0.05], [0.3, 0.3, uz + U.D / 2 - 0.1]], m(2.5), beige));

  root.add(contactShadows([
    [0, 0.004, uz, U.W + 0.5, U.D + 0.5],
    [0, 0.004, kz, K.W + 0.4, K.D + 0.4],
  ]));

  const onPower = (on) => { ledMat.emissiveIntensity = on ? 1.4 : 0; ledMat.color.set(on ? 0x9cff3a : 0x3a3f36); };
  return { group: root, screens: [U.scr], view: { y: 1.5, dist: 12.5 }, onPower };
}

MUSEUM.mod['lib/exhibits/canon-navigator.js'] = { default: makeCanonNavigator };
})();
