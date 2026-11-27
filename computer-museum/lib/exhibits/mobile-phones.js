// lib/exhibits/mobile-phones.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'mobile-phones' (museum exhibit 26, a group photo of 8 handsets). Phones are built one by one from lite specs
// (device-specs/_procedure-lite.md) in lib/phones/<model>.js and stood on acrylic easels on one pedestal.
// So far: Samsung GT-E1200 (top row #1) and HTC Desire (bottom row #1). The Nokia 5110, Siemens A55 and RAZR V3 of the photo are their own exhibits.
const THREE = MUSEUM.mod['three'];
const { contactShadows } = MUSEUM.mod['lib/kit/core.js'];
const { pedestal, easel } = MUSEUM.mod['lib/kit/handheld.js'];
const { buildE1200 } = MUSEUM.mod['lib/phones/samsung-e1200.js'];
const { buildDesire } = MUSEUM.mod['lib/phones/htc-desire.js'];

const S = 3.6 / 100; // shown 3.6× life size, as the Siemens A55
// phones in photo order; x: the easel's place on the pedestal. Keys go to the phone touched last (the first by default).
const PHONES = [
  { build: buildE1200, W: 45, L: 108, x: -1.5 },
  { build: buildDesire, W: 60, L: 119, x: 1.55 },
];

function makeMobilePhones() {
  const root = new THREE.Group();
  const TOPY = pedestal(root, { w: 6.4, d: 3.6 });
  const shadows = [[0, 0.004, 0.1, 6.9, 4.1]];
  const phones = PHONES.map(({ build, W, L, x }) => {
    const g = new THREE.Group(); g.position.x = x; root.add(g);
    const { dev, back } = easel(g, { W: W * S, L: L * S, top: TOPY, tilt: 1.0, fz: 0.95 });
    shadows.push([x, TOPY + 0.003, (0.95 + back.z) / 2, W * S * 1.3, 0.95 - back.z + 0.4]);
    return build(dev, S, dev);
  });
  root.add(contactShadows(shadows));
  let active = 0, gest = -1;
  return {
    group: root, screens: phones.flatMap((p) => p.screens),
    touchMesh: phones[1].touchMesh,
    view: { y: 2.3, dist: 12.5 },
    hint: 'click a display to power on · tap the HTC screen and buttons · keys go to the phone touched last',
    keys: [['0–9 * #', 'dial'], ['Q · W', 'soft keys (Samsung)'], ['← ↑ → ↓', 'navigation'], ['Space / Enter', 'OK'], ['E', 'end'], ['H · B · M · S', 'HTC: home, back, menu, search'], ['Backspace', 'clear']],
    onPower: (on) => phones.forEach((p) => p.onPower(on)),
    tick: (now, dt) => phones.map((p) => p.tick(dt)).some(Boolean),
    onPointer(type, pick) {
      if (type === 'down') {
        for (let i = 0; i < phones.length; i++) {
          const r = phones[i].onPointer('down', pick);
          if (r) { active = gest = i; return r; }
        }
        return false;
      }
      if (gest >= 0) { phones[gest].onPointer(type, pick); if (type === 'up') gest = -1; }
    },
    onKey: (e, down) => phones[active].onKey(e, down),
  };
}

MUSEUM.mod['lib/exhibits/mobile-phones.js'] = { default: makeMobilePhones };
})();
