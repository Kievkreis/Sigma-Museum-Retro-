// lib/exhibits/orel-bk08.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'orel-bk08' (catalog id = file name): export default builder → { group, screens, view, onPower }.
// Orel BK-08 (Dnipro Machine-Building Plant, 1993), a ZX Spectrum clone in a keyboard case: a sloped front section with
// a 64-key keyboard (Cyrillic + Latin legends, cream and yellowed keys, grey modifiers, L-shaped Enter) and a raised
// back block with two red buttons, a power LED and vent slots. No TV in the photo — none in 3D; POWER lights the LED.
// Matched to docs/exhibits/11-…/photo.webp; keyboard via pcKeyboard (lib/kit/desktop.js).
const THREE = MUSEUM.mod['three'];
const { agedPlastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, shadowed, bakeAO, aoFloor } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pcKeyboard } = MUSEUM.mod['lib/kit/desktop.js'];
const { rowsToKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const m = (mm) => mm / 100;

// layout from the photo, 16 units wide; label 'Cyr\nLat' (dark keys: Russian name over the English one)
function layoutOrel() {
  const L = (s) => s.split(' ').map(p => [p[0] + p.slice(1).replace('_', '\n')]);
  const keys = rowsToKeys([
    { z: 0, k: [['', 1.25, 1], ...L('!_1 @_2 #_3 $_4 %_5 &_6 \'_7 (_8 )_9 __0 =_- +_='), ['ВШ\nBS', 1.75, 1], ['ГРАФ\ngraph', 1, 1]] },
    { z: 1, k: [['ТАБ\nTAB', 1.75, 1], ...L('Й_Q Ц_W У_E К_R Е_T Н_Y Г_U Ш_I Щ_O З_P Х_[ Ъ_]'), ['↵', 1.25, 1, 2], ['НОРМ\ntrue', 1, 1]] },
    { z: 2, k: [['УПР\nCTRL', 1, 1], ['ЗГЛ\nCAPS', 1, 1], ...L('Ф_A Ы_S В_D А_F П_G Р_H О_J Л_K Д_L Ж_; Э_\''), ['', 0.75, 1], 1.25, ['ИНВ\ninv', 1, 1]] },
    { z: 3, k: [['РЕГ\nSHIFT', 1.75, 1], ...L('|_\\ Я_Z Ч_X С_C М_V И_B Т_N Ь_M Б_, Ю_. Ё_/'), ['РЕГ\nSHIFT', 1.25, 1], ['▲', 1, 1], ['РЕД\nedit', 1, 1]] },
    { z: 4, k: [['АЛТ\nALT', 1.75, 1], ['РУС', 1, 1], ['Р/Л', 1, 1], ['', 8.25], ['Р/Л', 1, 1], ['◀', 1, 1], ['▼', 1, 1], ['▶', 1, 1]] },
  ]);
  // the light keys aged unevenly: about half turned yellow (a fixed pattern, so every build looks the same)
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return keys.map(k => (k.kind === 0 && k.w < 2 && rnd() < 0.5 ? { ...k, kind: 2 } : k));
}
// legends: big Cyrillic top-left, small Latin bottom-right; digits: symbol on top, digit below
function orelLegends(ink) {
  return (g, k, x, y, w, h) => {
    if (!k.label) return true;
    g.fillStyle = ink; g.textBaseline = 'alphabetic';
    if (['▲', '▼', '◀', '▶', '↵'].includes(k.label)) { // arrows drawn as outlined chevrons
      g.strokeStyle = ink; g.lineWidth = h * 0.05; const cx = x + w / 2, cy = y + h / 2, r = h * 0.2;
      const a = { '▲': -Math.PI / 2, '▼': Math.PI / 2, '◀': Math.PI, '▶': 0, '↵': Math.PI }[k.label];
      g.beginPath(); g.moveTo(cx + Math.cos(a + 2.3) * r, cy + Math.sin(a + 2.3) * r); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a - 2.3) * r, cy + Math.sin(a - 2.3) * r); g.stroke();
      return true;
    }
    const [a, b = ''] = k.label.split('\n');
    const big = a.length <= 2 ? 0.34 : 0.22;
    g.font = `700 ${h * big}px Arial, sans-serif`; g.fillText(a, x + w * 0.1, y + h * (0.12 + big));
    if (b) { g.font = `600 ${h * 0.17}px Arial, sans-serif`; const tw = g.measureText(b).width; g.fillText(b, b.length === 1 && /\d/.test(b) ? x + w * 0.12 : x + w * 0.9 - tw, y + h * 0.86); }
    return true;
  };
}

function makeOrel() {
  const root = new THREE.Group();
  // photo (background #dfe2e4, neutral): case #777972 (palm rest in light) / #888a89 (back block), dark keys #858583,
  // light keys #babab6, yellowed keys #bab39a, red buttons #8b3334. A cool grey with a hint of green; the hexes start
  // from the photo (agedPlastic renders ~20 % lighter in the room light)
  const caseMat = agedPlastic(0x5c6466, 0.66), red = agedPlastic(0xa8383a, 0.5);
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x5a1a18, emissive: 0xff3020, emissiveIntensity: 0, roughness: 0.3 });

  // ---------------- front section with the keyboard: 415 × 171 mm, 22 → 30 mm (19 mm key pitch) ----------------
  const u = m(19), side = (m(415) - 16 * u) / 2;
  const K = pcKeyboard({
    caseMat, keys: layoutOrel(), u, side, backM: m(14), frontM: m(62), front: m(22), back: m(30), rimH: m(2.5),
    sculpt: {
      keyH: m(10), taper: [0.8, 0.76], row: (k) => Math.floor(k.z + 1e-6),
      profile: [{ h: 1.06, tilt: 0.12 }, { h: 1.02, tilt: 0.06 }, { h: 1, tilt: 0 }, { h: 1, tilt: -0.06 }, { h: 1.04, tilt: -0.1 }],
      colors: { 0: '#c6c8c4', 1: '#7e8384', 2: '#c9bf98' }, legendColor: '#4a4a44', plateColor: '#3a3c38',
      paint: orelLegends('#4a4a44'), roughness: 0.62,
    },
  });
  const kz = 0.55;
  at(K.group, 0, 0, kz, root);
  // on the deck: ribbed grilles left and right of the keys, the groove framing the palm rest
  const deckD = [], zk = K.zc; // keys' centre on the deck
  for (const sx of [-1, 1]) for (let i = 0; i < 14; i++) deckD.push(place(bgeo(m(40), m(0.8), m(1.6)), sx * (K.W / 2 - m(26)), m(2.7), zk - m(32) + i * m(5)));
  const gz = K.D / 2 - m(9);
  deckD.push(place(bgeo(K.W - m(16), m(0.8), m(1.4)), 0, m(2.7), gz));
  for (const sx of [-1, 1]) deckD.push(place(bgeo(m(1.4), m(0.8), m(60)), sx * (K.W / 2 - m(8)), m(2.7), gz - m(30)));
  K.deck.add(merged(deckD, GROOVE));

  // ---------------- back block: 330 × 80 × 64 mm ----------------
  const BW = m(330), BD = m(80), BH = m(64), bz = kz - K.D / 2 - BD / 2 + m(4);
  const block = rgeo(BW, BH, BD, m(7), 3);
  bakeAO(block, aoFloor(BH, 0.1, 0.6));
  at(shadowed(new THREE.Mesh(block, caseMat)), 0, BH / 2, bz, root);
  const ty = BH, darks = [], parts = [];
  // vent slots (parallel to the front edge): narrow on the left, wide on the right
  for (let i = 0; i < 13; i++) darks.push(place(bgeo(m(18), m(1), m(1.6)), m(-153), ty, bz - m(30) + i * m(5)));
  for (let i = 0; i < 15; i++) darks.push(place(bgeo(m(70), m(1), m(1.7)), m(127), ty, bz - m(33) + i * m(4.6)));
  // the outlined strip along the back edge: small square, long lid, button panel
  const zs = bz - m(26), outline = (x0, x1, d = m(22)) => {
    const w = x1 - x0, cx = (x0 + x1) / 2;
    darks.push(place(bgeo(w, m(1), m(1)), cx, ty, zs - d / 2), place(bgeo(w, m(1), m(1)), cx, ty, zs + d / 2),
      place(bgeo(m(1), m(1), d), x0, ty, zs), place(bgeo(m(1), m(1), d), x1, ty, zs));
  };
  outline(m(-145), m(-120)); outline(m(-120), m(-20)); outline(m(-20), m(90));
  // red buttons in their slots, the LED
  for (const x of [8, 32]) {
    darks.push(place(rgeo(m(19), m(1.4), m(10), m(1.5)), m(x), ty, zs));
    parts.push(place(rgeo(m(17), m(4), m(8), m(3)), m(x), ty + m(1), zs));
  }
  darks.push(place(new THREE.CylinderGeometry(m(2.4), m(2.4), m(1.2), seg(12, 8)), m(71), ty, zs));
  root.add(merged(darks, GROOVE));
  root.add(merged(parts, red));
  at(new THREE.Mesh(new THREE.SphereGeometry(m(1.7), seg(10, 6), seg(6, 4)), ledMat), m(71), ty + m(0.4), zs, root);
  // the factory sticker (worn: ОРЕЛ БК-08 on a silver label)
  const A = decalAtlas(256, 96, (g) => {
    g.fillStyle = '#c8ccd2'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#9aa0aa'; g.fillRect(0, 0, 256, 6); g.fillRect(0, 90, 256, 6);
    g.fillStyle = '#2a3a6a'; g.font = '900 30px Arial'; g.textBaseline = 'middle'; g.fillText('ОРЕЛ', 70, 32);
    g.font = '700 22px Arial'; g.fillText('БК-08', 92, 66);
    g.fillStyle = '#3a4a7a'; g.beginPath(); g.moveTo(14, 70); g.lineTo(40, 20); g.lineTo(58, 70); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,120,110,0.35)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 256, Math.random() * 96, 6 + Math.random() * 20, 2);
  });
  root.add(new THREE.Mesh(A.geo([0, 0, 256, 96], m(42), m(15), m(-124), ty + 0.002, bz + m(5), true), A.mat));

  root.add(contactShadows([[0, 0.004, kz, K.W + 0.45, K.D + 0.45], [0, 0.004, bz, BW + 0.4, BD + 0.4]]));

  const onPower = (on) => { ledMat.emissiveIntensity = on ? 1.6 : 0; ledMat.color.set(on ? 0xff4a3a : 0x5a1a18); };
  return { group: root, screens: [], view: { y: 0.25, dist: 7.4 }, onPower };
}

MUSEUM.mod['lib/exhibits/orel-bk08.js'] = { default: makeOrel };
})();
