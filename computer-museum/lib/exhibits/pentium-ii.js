// lib/exhibits/pentium-ii.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'pentium-ii' (catalog id = file name): export default builder → { group, screens, view, onPower }.
// Pentium II 400 as the museum shows it: Samsung SyncMaster 550b 15" CRT (the site says 550s, the bezel says 550b),
// black SVEN Comfort 3235 multimedia keyboard, small beige ball mouse and a Hyundai P5000M midi tower with an LG DVD
// writer. Matched to docs/exhibits/04-…/photo.webp; desktop kit (lib/kit/desktop.js).
const THREE = MUSEUM.mod['three'];
const { makeCanvas, agedPlastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, cable, shadowed, bakeAO, smooth01 } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { crtFx } = MUSEUM.mod['lib/kit/screen.js'];
const { crtMonitor, pcKeyboard, ballMouse, winLegends } = MUSEUM.mod['lib/kit/desktop.js'];
const { Q, seg } = MUSEUM.mod['lib/quality.js'];

const m = (mm) => mm / 100;

/* ---------------- Windows XP on a 15" CRT (800 × 600, classic taskbar as in the photo) ---------------- */
const PANES = ['#f0532a', '#7cc242', '#2a8be0', '#fbc015'];
function xpFlag(g, cx, cy, s) { // four panes leaning and waving a little
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j], n) => {
    g.save(); g.translate(cx + i * s * 0.53, cy + j * s * 0.53 + i * s * 0.06); g.transform(1, -0.08, 0.06, 1, 0, 0);
    g.fillStyle = PANES[n]; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * 0.18); g.fill(); g.restore();
  });
}
function bliss(W, H) { // blue sky, clouds and the green hill (pre-rendered once)
  const c = makeCanvas(Math.round(W * Q.tex), Math.round(H * Q.tex)), g = c.getContext('2d');
  g.scale(Q.tex, Q.tex);
  const sg = g.createLinearGradient(0, 0, 0, H * 0.7); sg.addColorStop(0, '#2f6fd0'); sg.addColorStop(1, '#a8cbef');
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W, y = H * (0.08 + rnd() * 0.5), r = 25 + rnd() * 80, rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(255,255,255,${0.35 + rnd() * 0.4})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.beginPath(); g.moveTo(0, H * 0.66); g.bezierCurveTo(W * 0.3, H * 0.5, W * 0.65, H * 0.56, W, H * 0.7); g.lineTo(W, H); g.lineTo(0, H); g.closePath();
  const hg = g.createLinearGradient(0, H * 0.52, 0, H); hg.addColorStop(0, '#6cb83a'); hg.addColorStop(0.4, '#3d9424'); hg.addColorStop(1, '#1d6512');
  g.fillStyle = hg; g.fill();
  return c;
}
function xpDesktop(W, H, bg) {
  const c = makeCanvas(Math.round(W * Q.tex), Math.round(H * Q.tex)), g = c.getContext('2d');
  g.scale(Q.tex, Q.tex);
  g.drawImage(bg, 0, 0, W, H);
  // icons in columns, as the museum's desktop is full of them
  const names = ['Мой компьютер', 'Мои документы', 'Корзина', 'Internet Explorer', 'Сетевое окружение', 'Outlook Express',
    'Total Commander', 'WinAmp', 'Far', 'Nero', 'ACDSee', 'Word', 'Excel', 'Quake', 'Heroes III', 'StarCraft',
    'Diablo', 'Doom', 'Fallout', 'Age of Empires', 'Paint', 'NFS', 'Civilization', 'Worms', 'Lines', 'BASIC', 'Jazz Jackrabbit', 'Volkov', 'Pascal', 'Блокнот'];
  const cols = ['#e8c84a', '#4a8ad8', '#c84a3a', '#5aa040', '#d8d4c8', '#8a5ad0', '#e07a2a', '#3ab0b0'];
  names.forEach((n, i) => {
    const col = Math.floor(i / 6), row = i % 6, x = 56 + col * 76, y = 34 + row * 74;
    g.fillStyle = cols[(i * 5) % cols.length]; g.fillRect(x - 14, y - 14, 28, 28);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x - 14, y - 14, 28, 8);
    g.font = '11px Tahoma, Arial'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillText(n, x + 1, y + 29);
    g.fillStyle = '#fff'; g.fillText(n, x, y + 28); g.textAlign = 'left';
  });
  const bar = (x, y, w, h, up = true) => {
    g.fillStyle = '#d4d0c8'; g.fillRect(x, y, w, h);
    g.fillStyle = up ? '#fff' : '#808080'; g.fillRect(x, y, w, 1.5); g.fillRect(x, y, 1.5, h);
    g.fillStyle = up ? '#404040' : '#fff'; g.fillRect(x, y + h - 1.5, w, 1.5); g.fillRect(x + w - 1.5, y, 1.5, h);
  };
  bar(0, H - 30, W, 30); bar(3, H - 26, 62, 22);
  xpFlag(g, 15, H - 15, 6);
  g.fillStyle = '#000'; g.font = 'bold 13px Tahoma, Arial'; g.fillText('Пуск', 26, H - 10);
  ['#2a7ad8', '#e8a030', '#5aa040'].forEach((col, i) => { g.fillStyle = col; g.fillRect(74 + i * 22, H - 23, 16, 16); });
  bar(W - 84, H - 26, 81, 22, false);
  g.fillStyle = '#000'; g.font = '12px Tahoma, Arial'; g.fillText('14:07', W - 56, H - 10);
  crtFx(g, W, H, { scan: 0.07, vign: 0.35 });
  return c;
}
function xpScreen() {
  let bg = null, desk = null; // built lazily on the first power-on
  return (g, W, H, t) => {
    if (t < 2.4) { // Award BIOS POST of the ASUS P2B
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (t < 0.3) return;
      g.font = '17px "Courier New", monospace'; g.fillStyle = '#c4c4c4';
      const lines = ['Award Medallion BIOS v6.0, An Energy Star Ally', 'Copyright (C) 1984-98, Award Software, Inc.', '',
        'ASUS P2B ACPI BIOS Revision 1014', '', 'Intel Pentium(R) II 400MHz Processor',
        `Memory Test :  ${Math.min(131072, Math.floor((t - 0.5) * 110000)) | 0}K${t > 1.7 ? ' OK' : ''}`, '',
        t > 1.8 ? 'Detecting IDE Primary Master  ... FUJITSU MPD3084AT' : '',
        t > 2.0 ? 'Detecting IDE Secondary Master... HL-DT-ST DVDRAM GSA-H10N' : ''];
      lines.forEach((l, i) => g.fillText(l, 30, 40 + i * 24));
      g.fillStyle = '#e8c840'; g.fillText('Press DEL to enter SETUP', 30, H - 30);
      crtFx(g, W, H, { scan: 0.12, vign: 0.4 });
      return;
    }
    if (t < 5.4) { // black boot screen: logo and the three blue blocks running through the bar
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      const cx = W * 0.4, cy = H * 0.4;
      xpFlag(g, cx - 70, cy - 18, 26);
      g.fillStyle = '#fff'; g.font = '16px Arial'; g.fillText('Microsoft®', cx - 30, cy - 34);
      g.font = 'bold 52px Arial'; g.fillText('Windows', cx - 32, cy + 12);
      g.fillStyle = '#f07a1a'; g.font = 'italic bold 30px Arial'; g.fillText('xp', cx + 194, cy - 14);
      const bx = W / 2 - 62, by = H * 0.62;
      g.strokeStyle = '#b8b8b8'; g.lineWidth = 2; g.beginPath(); g.roundRect(bx, by, 124, 16, 5); g.stroke();
      g.save(); g.beginPath(); g.rect(bx + 2, by + 2, 120, 12); g.clip();
      const o = ((t - 2.4) * 90) % 160 - 36;
      for (let i = 0; i < 3; i++) { const gx = bx + o + i * 12; const gg = g.createLinearGradient(0, by, 0, by + 16); gg.addColorStop(0, '#9cc0ff'); gg.addColorStop(1, '#1a4ac8'); g.fillStyle = gg; g.fillRect(gx, by + 3, 9, 10); }
      g.restore();
      g.fillStyle = '#7a7a7a'; g.font = '12px Arial'; g.fillText('Copyright © Microsoft Corporation', 24, H - 24);
      crtFx(g, W, H, { scan: 0.1, vign: 0.4 });
      return;
    }
    bg ||= bliss(W, H);
    desk ||= xpDesktop(W, H, bg);
    g.drawImage(desk, 0, 0, W, H);
  };
}

/* ---------------- Hyundai P5000M midi tower: 190 × 420 × 430 mm ---------------- */
// Front bezel with two recessed bay panels (5.25": empty bay, LG DVD writer, blank cover; 3.5": floppy, blank cover,
// square POWER button), HYUNDAI badge, a strip of cells (key lock, RESET, SLEEP, LEDs) with icons under it, six
// vent grooves at the bottom. Origin = centre of the footprint on the floor; the front faces +z.
// Measured on the photo's front face (260 px = 190 mm → 0.73 mm/px).
function makeTower({ mat, edge, light, drive, floppy, leds }) {
  const g = new THREE.Group(), TW = m(190), TH = m(420), TD = m(430), BD = m(26);
  const caseGeo = rgeo(TW - m(4), TH - m(4), TD - BD, m(3), 2);
  bakeAO(caseGeo, (x, y) => 0.7 + 0.3 * smooth01(-TH / 2, -TH / 2 + 0.6, y));
  at(shadowed(new THREE.Mesh(caseGeo, mat)), 0, TH / 2, -BD / 2 + m(1), g);
  const bezGeo = rgeo(TW, TH, BD, m(7), 3);
  bakeAO(bezGeo, (x, y) => 0.72 + 0.28 * smooth01(-TH / 2, -TH / 2 + 0.5, y));
  at(shadowed(new THREE.Mesh(bezGeo, mat)), 0, TH / 2, TD / 2 - BD / 2, g);
  const fz = TD / 2; // front plane
  // (left, top) mm on the front face → centre of a w × h part
  const P = (geo, l, t, w, h, z) => place(geo, m(l + w / 2 - 95), m(420 - t - h / 2), fz + z);
  const darks = [], edges = [], beige = [], lit = [];
  const frame = (l, t, w, h, k = 1.4) => { // a groove outline: the panel inside reads as recessed
    edges.push(P(bgeo(m(w), m(k), m(1)), l, t, w, k, 0), P(bgeo(m(w), m(k), m(1)), l, t + h - k, w, k, 0),
      P(bgeo(m(k), m(h), m(1)), l, t, k, h, 0), P(bgeo(m(k), m(h), m(1)), l + w - k, t, k, h, 0));
  };
  // 5.25" panel: dark well, the empty top bay stays dark
  darks.push(P(bgeo(m(149), m(131), m(2)), 22.5, 12.5, 149, 131, -m(0.6)));
  frame(18, 9, 158, 138, 1.8);
  g.add(merged([P(rgeo(m(146), m(41), m(6), m(0.8)), 24, 58, 146, 41, -m(2.2))], drive)); // LG DVD writer, silver
  lit.push(P(rgeo(m(146), m(42), m(4), m(1.2)), 24, 100, 146, 42, -m(0.8))); // blank cover, lighter plastic
  // 3.5" panel: floppy drive, blank cover, POWER button
  edges.push(P(bgeo(m(102), m(52), m(2)), 20, 150, 102, 52, -m(0.6)));
  frame(17, 147, 158, 61, 1.8);
  g.add(merged([P(rgeo(m(100), m(25), m(5), m(0.8)), 21, 151, 100, 25, -m(1.6))], floppy));
  lit.push(P(rgeo(m(100), m(24), m(4), m(1.2)), 21, 177.5, 100, 24, -m(0.8)));
  edges.push(P(rgeo(m(27), m(27), m(2), m(1)), 135.5, 167, 27, 27, -m(0.4)));
  beige.push(P(rgeo(m(23), m(23), m(5), m(1.2)), 137.5, 169, 23, 23, m(0.6)));
  // cells: key lock | RESET | SLEEP | LEDs
  edges.push(P(bgeo(m(148), m(25), m(2)), 18.5, 247.5, 148, 25, -m(0.6)));
  [[19.5, 24], [44.5, 22.5], [68, 22.5], [91.5, 74]].forEach(([l, w]) => beige.push(P(rgeo(m(w), m(23), m(4), m(1)), l, 248.5, w, 23, -m(0.4))));
  const lock = new THREE.CylinderGeometry(m(6.5), m(7), m(3), seg(20, 10)).rotateX(Math.PI / 2);
  g.add(merged([P(lock, 25, 253.5, 13, 13, m(2)), P(new THREE.BoxGeometry(m(1.6), m(7), m(1)), 30.7, 256.5, 1.6, 7, m(3.6))], drive));
  // dots of the RESET / SLEEP buttons
  for (const l of [55.5, 79]) darks.push(P(new THREE.CylinderGeometry(m(0.9), m(0.9), m(1), seg(8, 6)).rotateX(Math.PI / 2), l, 259, 1.8, 1.8, m(1.6)));
  // vents: six grooves across the bottom
  for (let i = 0; i < 6; i++) darks.push(P(bgeo(m(186), m(1.8), m(1)), 2, 368 + i * 5.1, 186, 1.8, 0));
  g.add(merged(darks, GROOVE));
  g.add(merged(edges, edge));
  g.add(merged(beige, mat));
  g.add(merged(lit, light));
  // LEDs: power (green), turbo (green), HDD (amber) — lit while the computer is on
  for (const [l, k] of [[101, 0], [124, 0], [145, 1]]) {
    const led = new THREE.Mesh(new THREE.CylinderGeometry(m(1.5), m(1.5), m(1.5), seg(10, 6)).rotateX(Math.PI / 2), leds[k]);
    at(led, m(l + 1.5 - 95), m(420 - 260), fz + m(1.4), g);
  }
  // printed parts: drive faces, badge, labels and icons (one atlas)
  const A = decalAtlas(1024, 512, (c) => {
    c.textBaseline = 'middle';
    // DVD writer face 0..584 × 0..164 (146 × 41 mm, 4 px/mm)
    c.fillStyle = '#5a5e64'; c.fillRect(0, 106, 584, 3); // tray seam
    c.font = 'bold 30px Arial'; c.fillStyle = '#4a4e54'; c.fillText('LG', 300, 40);
    c.beginPath(); c.arc(280, 40, 11, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#4a4e54'; c.stroke();
    c.font = 'italic bold 20px Arial'; c.fillText('Super Multi', 70, 40); c.strokeRect(190, 26, 34, 26); c.font = 'bold 14px Arial'; c.fillText('DL', 197, 40);
    c.font = 'bold 20px Arial'; c.fillText('DVD', 470, 30); c.fillText('RW', 474, 52); c.strokeRect(520, 22, 46, 36);
    c.font = 'bold 12px Arial'; c.fillText('ReWritable', 522, 40);
    c.fillStyle = '#6a6e74'; c.beginPath(); c.roundRect(492, 126, 50, 22, 6); c.fill(); // eject button
    c.fillStyle = '#4b9a3a'; c.beginPath(); c.arc(330, 136, 5, 0, Math.PI * 2); c.fill();
    // floppy face 0..400 × 180..280 (100 × 25 mm)
    c.fillStyle = '#2a2822'; c.fillRect(60, 196, 290, 12); // slot
    c.fillStyle = '#b8b29a'; c.fillRect(170, 214, 120, 38); // shutter door
    c.fillStyle = '#7a7660'; c.fillRect(300, 232, 46, 18); // eject
    c.fillStyle = '#3a6a3a'; c.fillRect(100, 236, 20, 6); // LED
    // HYUNDAI badge 600..1000 × 180..240
    c.fillStyle = '#c03028'; c.fillRect(604, 204, 12, 12);
    c.fillStyle = '#2a3a6a'; c.font = '900 44px Arial'; c.letterSpacing = '8px'; c.fillText('HYUNDAI', 622, 212); c.letterSpacing = '0px';
    c.fillStyle = '#3a4a7a'; c.fillRect(870, 192, 126, 40); c.fillStyle = '#d6dbe6'; c.font = 'italic bold 28px Arial'; c.fillText('P5000M', 876, 213);
    // POWER label 600..760 × 250..290
    c.fillStyle = '#5a5848'; c.font = '600 26px Arial'; c.fillText('POWER', 610, 270);
    // icons under the cells 0..1024 × 300..360: key, lock, RESET, SLEEP, power, turbo, HDD
    c.strokeStyle = '#5a5848'; c.fillStyle = '#5a5848'; c.lineWidth = 3; c.font = '600 22px Arial';
    c.beginPath(); c.arc(30, 330, 9, 0, Math.PI * 1.6); c.stroke(); c.fillRect(42, 324, 4, 14);
    c.strokeRect(100, 328, 18, 14); c.beginPath(); c.arc(109, 326, 6, Math.PI, 0); c.stroke();
    c.fillText('RESET', 230, 332); c.fillText('SLEEP', 440, 332);
    c.beginPath(); c.arc(660, 326, 9, 0, Math.PI * 2); c.stroke(); c.fillRect(656, 336, 8, 6);
    c.beginPath(); c.moveTo(800, 316); c.lineTo(814, 330); c.lineTo(806, 330); c.lineTo(806, 342); c.lineTo(794, 342); c.lineTo(794, 330); c.lineTo(786, 330); c.closePath(); c.stroke();
    c.beginPath(); c.ellipse(950, 322, 10, 4, 0, 0, Math.PI * 2); c.stroke(); c.strokeRect(940, 322, 20, 18);
  });
  const D = (rect, l, t, w, h, z) => A.geo(rect, m(w), m(h), m(l + w / 2 - 95), m(420 - t - h / 2), fz + z);
  g.add(merged([
    D([0, 0, 584, 164], 24, 58, 146, 41, m(0.9)),
    D([0, 180, 400, 100], 21, 151, 100, 25, m(1.0)),
    D([600, 180, 400, 60], 22, 214, 92, 13.8, m(0.2)),
    D([600, 250, 160, 40], 138, 197, 22, 5.5, m(0.2)),
    D([0, 300, 1024, 60], 20, 279, 146, 8.6, m(0.2)),
  ], A.mat));
  return { group: g, W: TW, D: TD, H: TH };
}

function makePentiumII() {
  const top = new THREE.Group(), root = at(new THREE.Group(), -0.35, 0, 0, top); // the set is wider to the right: centre it
  // photo (background #dfe1e4 — nearly neutral, so the colours are honest, just underexposed by ~12 %):
  // monitor bezel #a9afb7 (a cool light grey, unlike the yellowed 550s), tower front #a19c80, its blank covers #abad9a,
  // DVD #98a2aa, keyboard #111117, mouse #c0b7a4. agedPlastic renders ~20 % lighter than the hex under the warm room
  // light, so the photo values are used nearly as they are and lose some saturation
  const mon = agedPlastic(0x9ca3ab, 0.55), monD = agedPlastic(0x7b828a, 0.65), foot = agedPlastic(0x91979c, 0.55);
  const tower = agedPlastic(0xa6a28a, 0.62), towerD = agedPlastic(0x5e5a48, 0.7), towerL = agedPlastic(0xaeae9e, 0.58), floppy = agedPlastic(0x9a957c, 0.6);
  const drive = new THREE.MeshStandardMaterial({ color: 0xa4aab0, metalness: 0.45, roughness: 0.4 });
  const kbMat = agedPlastic(0x18181b, 0.5), mouseMat = agedPlastic(0xbdb6a4, 0.5);
  const cord = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.55 });
  const cordL = new THREE.MeshStandardMaterial({ color: 0xb4b0a2, roughness: 0.55 });
  const ledMat = (c) => new THREE.MeshStandardMaterial({ color: 0x3a3f36, emissive: c, emissiveIntensity: 0, roughness: 0.3 }); // dark lens while off
  const ledG = ledMat(0x6cff4a), ledA = ledMat(0xffa21a), monLed = new THREE.MeshStandardMaterial({ color: 0xffb030, emissive: 0xd08a10, emissiveIntensity: 0.9 });

  // ---------------- Samsung SyncMaster 550b: 362 × 368 × 386 mm (photo: 437 px → 0.83 mm/px) ----------------
  const M = crtMonitor({
    mat: mon, footMat: foot, W: m(362), H: m(315), D: m(380), arch: m(4), y0: m(50), fz: m(125), bezelD: m(34),
    hole: [m(286), m(212), m(15)], foot: { r: m(104), h: m(20) }, neck: [m(150), m(120)],
    screen: { bulge: 0.07, res: [800, 600], offColor: 0x2e3336, glow: 0xd0dcff, fps: 15, draw: xpScreen() },
  });
  const mg = at(M.group, -1.55, 0, -1.3, root);
  const fz = M.fz, yb = m(50); // bezel front plane, bezel bottom
  // chin, centred: round button, split oval rocker, round button; LED and square power button on the right
  const darks = [], btns = [], by = yb + m(28);
  for (const x of [-30, 29]) {
    darks.push(place(new THREE.CylinderGeometry(m(5), m(5), m(2), seg(16, 8)), m(x), by, fz + m(0.3), Math.PI / 2));
    btns.push(place(new THREE.CylinderGeometry(m(3.6), m(3.9), m(3), seg(16, 8)), m(x), by, fz + m(1.2), Math.PI / 2));
  }
  darks.push(place(rgeo(m(40), m(10.5), m(2), m(5)), m(1.5), by, fz + m(0.3)));
  for (const s of [-1, 1]) btns.push(place(rgeo(m(18.6), m(8.4), m(3.4), m(4.1)), m(1.5) + s * m(9.7), by, fz + m(1.2)));
  darks.push(place(rgeo(m(17), m(17), m(2), m(1.5)), m(114), by, fz + m(0.3)));
  btns.push(place(rgeo(m(14.5), m(14.5), m(3.6), m(1.2)), m(114), by, fz + m(1.4)));
  // the lighter lip under the bezel with its little feet
  darks.push(place(rgeo(m(320), m(4), m(24), m(1.5)), 0, yb - m(5), fz - m(16)));
  mg.add(merged(darks, monD));
  mg.add(merged(btns, mon));
  mg.add(merged([place(rgeo(m(340), m(6), m(26), m(2)), 0, yb - m(1.5), fz - m(15))], foot));
  at(new THREE.Mesh(new THREE.SphereGeometry(m(1.8), seg(8, 6), seg(6, 4)), monLed), m(98), by, fz, mg);
  // labels, button icons and the two stickers (TCO round seal, TV-tested)
  const A = decalAtlas(512, 256, (g) => {
    g.textBaseline = 'middle';
    g.fillStyle = '#3a3e44'; g.font = '900 40px Arial, sans-serif'; g.letterSpacing = '6px'; g.fillText('SAMSUNG', 8, 32); g.letterSpacing = '0px';
    g.font = '600 32px "Times New Roman", serif'; g.fillText('SyncMaster 550b', 8, 92);
    g.strokeStyle = '#5a5e64'; g.lineWidth = 3; // icons under the buttons: menu, −, +, select
    g.strokeRect(14, 140, 22, 16); g.fillRect(64, 146, 20, 4); g.fillRect(114, 146, 20, 4); g.fillRect(122, 138, 4, 20);
    g.beginPath(); g.arc(174, 148, 9, 0, Math.PI * 2); g.stroke();
    // TCO seal 256..384 × 128..256
    g.fillStyle = '#e8e6e0'; g.beginPath(); g.arc(320, 192, 60, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 6; g.beginPath(); g.arc(320, 192, 54, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(320, 192, 32, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#2a2a2a'; g.font = 'bold 26px Arial'; g.fillText('TCO', 295, 194);
    // TV sticker 400..470 × 128..240
    g.fillStyle = '#f2c230'; g.fillRect(400, 128, 70, 112); g.fillStyle = '#2a5ab0'; g.fillRect(400, 128, 70, 52);
    g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.fillText('TV', 414, 156); g.fillStyle = '#2a5ab0'; g.font = 'bold 14px Arial'; g.fillText('tested', 410, 210);
  });
  mg.add(merged([
    A.geo([0, 0, 260, 64], m(46), m(11.3), m(-120), yb + m(44), fz + 0.002),
    A.geo([0, 64, 300, 60], m(46), m(9.2), m(124), yb + m(47), fz + 0.002),
    A.geo([0, 128, 200, 40], m(60), m(12), m(0), yb + m(14), fz + 0.002),
    A.geo([256, 128, 128, 128], m(25), m(25), m(126), yb + m(300), fz + 0.002),
    A.geo([400, 128, 70, 112], m(12), m(19), m(158), yb + m(296), fz + 0.002),
  ], A.mat));

  // ---------------- SVEN Comfort 3235: 465 × 180 mm, slim, a row of 12 multimedia buttons ----------------
  const K = pcKeyboard({
    caseMat: kbMat, u: m(18.6), side: m(13), backM: m(34), frontM: m(26), front: m(17), back: m(28), rimH: m(2),
    sculpt: {
      keyH: m(8), taper: [0.86, 0.84],
      row: (k) => (k.z === 0 ? 0 : Math.floor(k.z - 1.5 + 1e-6) + 1),
      profile: [{ h: 1, tilt: 0.04 }, { h: 1.04, tilt: 0.1 }, { h: 1, tilt: 0.05 }, { h: 0.98, tilt: 0 }, { h: 1, tilt: -0.05 }, { h: 1.02, tilt: -0.08 }],
      colors: { 0: '#1c1c20', 1: '#1a1a1e' }, legendColor: '#a8a8ac', plateColor: '#0c0c0e', paint: winLegends('#a8a8ac'), roughness: 0.5,
    },
  });
  const kx = -1.62, kz = 1.0;
  at(K.group, kx, 0, kz, root);
  // multimedia buttons on the deck behind the F-row (photo, 0.73 mm/px from the keyboard centre) + their captions
  const zb = -K.D / 2 + m(13), mm = [], caps = [];
  const MB = [['Power', -97], ['Sleep', -78], ['Media', -48], ['Play/Pause', -29], ['Stop', -11], ['Previous', 7], ['Next', 25],
    ['Volume -', 43], ['Volume +', 60], ['Mute', 78], ['WWW', 111], ['E-Mail', 126]];
  const C = decalAtlas(512, 256, (g) => {
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#9a9aa0'; g.font = '600 18px Arial';
    MB.forEach(([s], i) => g.fillText(s, 64 + (i % 4) * 128, 20 + Math.floor(i / 4) * 40));
    g.textAlign = 'left'; g.fillStyle = '#b0b0b6'; g.font = 'italic 900 40px Arial'; g.fillText('SVEN', 8, 160);
    g.fillStyle = '#3a8a3a'; for (let i = 0; i < 3; i++) g.fillRect(200 + i * 60, 150, 26, 10); // Num / Caps / Scroll windows
  }, { roughness: 0.5 });
  MB.forEach(([, x], i) => {
    mm.push(place(rgeo(m(13), m(4), m(6), m(2)), m(x), m(2), zb));
    caps.push(C.geo([(i % 4) * 128, Math.floor(i / 4) * 40, 128, 40], m(15), m(4.7), m(x), m(2.3), zb - m(7), true));
  });
  caps.push(C.geo([0, 135, 130, 50], m(26), m(10), m(-192), m(2.3), zb, true));
  caps.push(C.geo([190, 140, 200, 30], m(42), m(6.3), m(196), m(2.3), zb, true));
  K.deck.add(merged(mm, kbMat));
  K.deck.add(merged(caps, C.mat));

  // ---------------- small beige ball mouse ----------------
  const MS = ballMouse({ mat: mouseMat, W: m(58), L: m(100), H: m(33) });
  const mouse = at(MS.group, 1.15, 0, 1.15, root);
  mouse.rotation.y = 0.12;
  const S = decalAtlas(64, 32, (g) => { g.fillStyle = '#2a5aa8'; g.fillRect(2, 2, 60, 28); g.fillStyle = '#d8e4f4'; g.font = 'bold 18px Arial'; g.fillText('MS', 14, 23); });
  const sz = m(-36), sticker = new THREE.Mesh(S.geo([0, 0, 64, 32], m(11), m(5.5), 0, 0, 0, true), S.mat);
  sticker.rotation.x = 0.4; at(sticker, 0, MS.surf(0, sz) + 0.002, sz, mouse);

  // ---------------- tower ----------------
  const T = makeTower({ mat: tower, edge: towerD, light: towerL, drive, floppy, leds: [ledG, ledA] });
  const tg = at(T.group, 3.25, 0, -1.2, root);
  tg.rotation.y = -0.06;

  // ---------------- cables (to the back of the tower) ----------------
  root.add(cable([[kx, 0.14, kz - K.D / 2 + 0.02], [kx + 0.4, 0.03, kz - K.D / 2 - 0.5], [0.6, 0.03, -0.6], [2.2, 0.03, -2.6], [3.2, 0.4, -3.45]], m(2), cord));
  root.add(cable([[1.15, 0.04, 0.62], [1.1, 0.03, 0.2], [1.6, 0.03, -0.9], [2.4, 0.03, -2.9], [3.35, 0.45, -3.45]], m(1.6), cordL));
  root.add(cable([[-1.55, 0.9, -3.5], [-0.8, 0.4, -3.75], [0.5, 0.03, -3.8], [2.5, 0.03, -3.7], [3.1, 0.9, -3.42]], m(3.5), cordL));

  root.add(contactShadows([
    [-1.55, 0.004, -1.3, 2.6, 2.6],
    [kx, 0.004, kz, K.W + 0.4, K.D + 0.4],
    [1.15, 0.004, 1.15, 0.9, 1.3],
    [3.25, 0.004, -1.2, T.W + 0.5, T.D + 0.5],
  ]));

  const onPower = (on) => { ledG.emissiveIntensity = ledA.emissiveIntensity = on ? 1.4 : 0; ledG.color.set(on ? 0x6cff4a : 0x3a3f36); ledA.color.set(on ? 0xffa21a : 0x3a3f36); monLed.color.set(on ? 0x7cff5a : 0xffb030); monLed.emissive.set(on ? 0x3cd02a : 0xd08a10); };
  return { group: top, screens: [M.scr], view: { y: 2.0, dist: 13.2 }, onPower };
}

MUSEUM.mod['lib/exhibits/pentium-ii.js'] = { default: makePentiumII };
})();
