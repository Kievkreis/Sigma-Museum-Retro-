// lib/exhibits/pentium-i.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'pentium-i' (catalog id = file name): export default builder → { group, screens, view, … }.
// Pentium I 200 MMX as the museum shows it: Samsung SyncMaster 550s 15" CRT, 104-key keyboard, ball mouse
// (the system unit is not in the exhibit photo). Matched to docs/exhibits/03-…/photo.webp; desktop kit (lib/kit/desktop.js).
const THREE = MUSEUM.mod['three'];
const { makeCanvas, agedPlastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, cable } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { crtFx } = MUSEUM.mod['lib/kit/screen.js'];
const { crtMonitor, pcKeyboard, ballMouse, winLegends } = MUSEUM.mod['lib/kit/desktop.js'];
const { Q, seg } = MUSEUM.mod['lib/quality.js'];

const m = (mm) => mm / 100;

/* ---------------- Windows 98 on a 15" CRT (800 × 600) ---------------- */
// the waving Windows flag: (u, v) ∈ [0, 1]² of the flag → canvas point; u < 0 continues into the trailing squares
function flagFn(cx, cy, fw, fh) {
  return (u, v) => [cx + (u - 0.5) * fw + (v - 0.5) * fw * 0.18,
    cy + (v - 0.5) * fh * (1 - 0.12 * u) - fh * 0.16 * Math.sin(u * Math.PI) + fh * 0.1 * u];
}
function quad(g, F, u0, v0, u1, v1, n = 6) {
  g.beginPath();
  for (let i = 0; i <= n; i++) g.lineTo(...F(u0 + (u1 - u0) * i / n, v0));
  for (let i = 0; i <= n; i++) g.lineTo(...F(u1, v0 + (v1 - v0) * i / n));
  for (let i = n; i >= 0; i--) g.lineTo(...F(u0 + (u1 - u0) * i / n, v1));
  for (let i = n; i >= 0; i--) g.lineTo(...F(u0, v0 + (v1 - v0) * i / n));
  g.fill();
}
const PANES = ['#ee6232', '#86c440', '#3f86dc', '#f4c52a'];
function drawFlag(g, F) {
  // trailing squares, smaller and paler away from the flag
  for (let c = 1; c <= 6; c++) for (let r = 0; r < 4; r++) {
    const s = 0.16 - c * 0.016, u = -c * 0.2 + 0.02, v = r * 0.25 + 0.06;
    g.globalAlpha = 1 - c * 0.13;
    g.fillStyle = (c + r) % 3 === 0 ? PANES[(r >> 1) * 2 + (c % 2)] : '#111';
    quad(g, F, u, v, u + s, v + s * 1.1, 2);
  }
  g.globalAlpha = 1; g.fillStyle = '#0d0d0d'; quad(g, F, 0, 0, 1, 1, 10);
  [[0.07, 0.07], [0.53, 0.07], [0.07, 0.53], [0.53, 0.53]].forEach(([u, v], i) => { g.fillStyle = PANES[i]; quad(g, F, u, v, u + 0.4, v + 0.4, 6); });
}
// pale sky with clouds (pre-rendered once: it is the background of the splash and the desktop)
function sky(W, H) {
  const c = makeCanvas(Math.round(W * Q.tex), Math.round(H * Q.tex)), g = c.getContext('2d');
  g.scale(Q.tex, Q.tex);
  const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#93b3db'); sg.addColorStop(1, '#dbe6f1');
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W, y = rnd() * H, r = 40 + rnd() * 110, rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(255,255,255,${0.25 + rnd() * 0.3})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  drawFlag(g, flagFn(W * 0.6, H * 0.52, W * 0.27, H * 0.42));
  return c;
}
function desktop(W, H, bg) {
  const c = makeCanvas(Math.round(W * Q.tex), Math.round(H * Q.tex)), g = c.getContext('2d');
  g.scale(Q.tex, Q.tex);
  g.drawImage(bg, 0, 0, W, H);
  const icon = (x, y, label, draw) => {
    draw(x, y);
    g.font = '12px Tahoma, Arial'; g.textAlign = 'center'; g.fillStyle = '#1b2a44'; g.fillText(label, x, y + 30); g.textAlign = 'left';
  };
  const pc = (x, y) => { g.fillStyle = '#d8d4c8'; g.fillRect(x - 14, y - 16, 28, 20); g.fillStyle = '#2b6cb3'; g.fillRect(x - 11, y - 13, 22, 14); g.fillStyle = '#c8c4b8'; g.fillRect(x - 16, y + 6, 32, 6); };
  const folder = (x, y) => { g.fillStyle = '#e8c84a'; g.fillRect(x - 15, y - 10, 30, 20); g.fillRect(x - 15, y - 14, 12, 5); };
  const ie = (x, y) => { g.strokeStyle = '#2a7ad8'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 2, 11, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#e8b030'; g.fillRect(x - 16, y - 4, 32, 4); };
  const net = (x, y) => { pc(x - 6, y - 4); pc(x + 6, y + 2); };
  const bin = (x, y) => { g.fillStyle = '#c8ccd2'; g.fillRect(x - 10, y - 12, 20, 24); g.fillStyle = '#7d8590'; for (let i = -6; i <= 6; i += 6) g.fillRect(x + i - 1, y - 8, 2, 16); };
  const mail = (x, y) => { g.fillStyle = '#f2f2ea'; g.fillRect(x - 14, y - 9, 28, 18); g.strokeStyle = '#3a6ec0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 14, y - 9); g.lineTo(x, y + 2); g.lineTo(x + 14, y - 9); g.stroke(); };
  [['My Computer', pc], ['My Documents', folder], ['Internet Explorer', ie], ['Network', net], ['Recycle Bin', bin], ['Outlook Express', mail]]
    .forEach(([l, d], i) => icon(48, 40 + i * 74, l, d));
  // taskbar
  const bar = (x, y, w, h, up = true) => {
    g.fillStyle = '#c0c0c0'; g.fillRect(x, y, w, h);
    g.fillStyle = up ? '#fff' : '#808080'; g.fillRect(x, y, w, 1.5); g.fillRect(x, y, 1.5, h);
    g.fillStyle = up ? '#404040' : '#fff'; g.fillRect(x, y + h - 1.5, w, 1.5); g.fillRect(x + w - 1.5, y, 1.5, h);
  };
  bar(0, H - 30, W, 30); bar(3, H - 26, 62, 22);
  PANES.forEach((col, i) => { g.fillStyle = col; g.fillRect(9 + (i % 2) * 7, H - 22 + (i >> 1) * 7, 6, 6); });
  g.fillStyle = '#000'; g.font = 'bold 13px Tahoma, Arial'; g.fillText('Start', 27, H - 10);
  [['#2a7ad8'], ['#3a6ec0'], ['#5aa040']].forEach(([col], i) => { g.fillStyle = col; g.fillRect(76 + i * 22, H - 23, 16, 16); });
  bar(W - 84, H - 26, 81, 22, false);
  g.fillStyle = '#000'; g.font = '12px Tahoma, Arial'; g.fillText('10:42 AM', W - 64, H - 10);
  crtFx(g, W, H, { scan: 0.07, vign: 0.35 });
  return c;
}
function win98Screen() {
  let bg = null, desk = null; // built lazily on the first power-on
  return (g, W, H, t) => {
    if (t < 2.2) { // Award BIOS POST
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (t < 0.3) return;
      g.font = '17px "Courier New", monospace'; g.fillStyle = '#c4c4c4';
      const lines = ['Award Modular BIOS v4.51PG, An Energy Star Ally', 'Copyright (C) 1984-97, Award Software, Inc.', '',
        'ASUS TX97-E ACPI BIOS Revision 1004', '', 'Intel Pentium(R)-MMX CPU at 200MHz',
        `Memory Test :  ${Math.min(32768, Math.floor((t - 0.5) * 30000)) | 0}K${t > 1.6 ? ' OK' : ''}`, '',
        t > 1.7 ? 'Award Plug and Play BIOS Extension v1.0A' : '', t > 1.8 ? 'Detecting HDD Primary Master ... QUANTUM FIREBALL ST3.2A' : ''];
      lines.forEach((l, i) => g.fillText(l, 30, 40 + i * 24));
      g.fillStyle = '#e8c840'; g.fillText('Press DEL to enter SETUP', 30, H - 30);
      crtFx(g, W, H, { scan: 0.12, vign: 0.4 });
      return;
    }
    bg ||= sky(W, H);
    if (t < 4.6) { // splash with the moving gradient strip at the bottom
      g.drawImage(bg, 0, 0, W, H);
      g.fillStyle = '#1a1a1a'; g.font = '22px Arial'; g.fillText('Microsoft', W * 0.2, H * 0.2);
      g.font = 'bold 54px Arial'; g.fillText('Windows', W * 0.2, H * 0.29);
      g.fillStyle = '#d0402a'; g.font = 'italic bold 54px Arial'; g.fillText('98', W * 0.2 + g.measureText('Windows ').width + 20, H * 0.29);
      const o = ((t - 2.2) * 400) % (W * 2), sg = g.createLinearGradient(o - W, 0, o + W, 0);
      sg.addColorStop(0, '#0a2a8a'); sg.addColorStop(0.5, '#7ab0f0'); sg.addColorStop(1, '#0a2a8a');
      g.fillStyle = sg; g.fillRect(0, H - 18, W, 18);
      crtFx(g, W, H, { scan: 0.07, vign: 0.35 });
      return;
    }
    desk ||= desktop(W, H, bg);
    g.drawImage(desk, 0, 0, W, H);
  };
}

function makePentiumI() {
  const root = new THREE.Group();
  // photo (warm, underexposed: background #dfe1e4): bezel #65695c, top #84857a — a greenish warm grey; stand #353228;
  // keyboard #82734f (strongly yellowed); mouse #b4b2a8. Hexes start from the photo brightened to the background and
  // lose saturation (warm room light adds it back), then 2 render-compare iterations
  const mon = agedPlastic(0x939a8b, 0.6), monD = agedPlastic(0x6f7367, 0.7), foot = agedPlastic(0x45433b, 0.55);
  const kbMat = agedPlastic(0xb19f74, 0.62), mouseMat = agedPlastic(0xb8b6ac, 0.5);
  const cord = new THREE.MeshStandardMaterial({ color: 0xb4b0a2, roughness: 0.55 });

  // ---------------- Samsung SyncMaster 550s: 362 × 368 × 386 mm ----------------
  const M = crtMonitor({
    mat: mon, footMat: foot, W: m(362), H: m(312), D: m(380), arch: m(9), y0: m(48), fz: m(125), bezelD: m(34),
    hole: [m(284), m(206), m(4.5)], foot: { r: m(104), h: m(20) }, neck: [m(150), m(120)],
    screen: { bulge: 0.07, res: [800, 600], offColor: 0x2c312d, glow: 0xd0dcff, fps: 15, draw: win98Screen() },
  });
  const mg = at(M.group, 0, 0, -1.4, root);
  const fz = M.fz, yb = m(48); // bezel front plane, bezel bottom
  // chin: 8 round buttons and the split rocker in round/oval recesses, power LED, square power button (photo, 0.57 mm/px)
  const darks = [], btns = [];
  const bx = [-104, -80, -57, -33, 37, 60, 84, 108].map(v => m(v - 4)), by = yb + m(20);
  for (const x of bx) {
    darks.push(place(new THREE.CylinderGeometry(m(5.2), m(5.2), m(2), seg(16, 8)), x, by, fz + m(0.3), Math.PI / 2));
    btns.push(place(new THREE.CylinderGeometry(m(3.9), m(4.2), m(3), seg(16, 8)), x, by, fz + m(1.2), Math.PI / 2));
  }
  darks.push(place(rgeo(m(37), m(10.5), m(2), m(5)), m(-2), by, fz + m(0.3)));
  for (const s of [-1, 1]) btns.push(place(rgeo(m(17.4), m(8.6), m(3.4), m(4.2)), m(-2) + s * m(9.1), by, fz + m(1.2)));
  darks.push(place(rgeo(m(17), m(17), m(2), m(1.5)), m(104), by, fz + m(0.3)));
  btns.push(place(rgeo(m(14.5), m(14.5), m(3.6), m(1.2)), m(104), by, fz + m(1.4)));
  mg.add(merged(darks, monD));
  mg.add(merged(btns, mon));
  const led = new THREE.Mesh(new THREE.SphereGeometry(m(2), seg(8, 6), seg(6, 4)), new THREE.MeshStandardMaterial({ color: 0x7cff5a, emissive: 0x3cd02a, emissiveIntensity: 1.2 }));
  at(led, m(88), by, fz, mg);
  // SAMSUNG and SyncMaster 550s printed on the chin
  const A = decalAtlas(512, 128, (g) => {
    g.fillStyle = '#3a3c36'; g.font = '900 44px Arial, sans-serif'; g.textBaseline = 'middle';
    g.letterSpacing = '6px'; g.fillText('SAMSUNG', 8, 34); g.letterSpacing = '0px';
    g.fillStyle = '#3a3c36'; g.font = 'italic 700 36px Arial, sans-serif'; g.fillText('SyncMaster 550s', 8, 96);
  });
  mg.add(merged([
    A.geo([0, 0, 280, 64], m(44), m(10), m(-118), yb + m(36), fz + 0.002),
    A.geo([0, 68, 290, 56], m(46), m(8.9), m(110), yb + m(43), fz + 0.002),
  ], A.mat));

  // ---------------- 104-key keyboard (FCC ID E5XKBM104M…): 470 × 172 mm, 22 → 32 mm high ----------------
  const K = pcKeyboard({
    caseMat: kbMat, u: m(19), side: m(16), backM: m(18), frontM: m(28), front: m(22), back: m(34),
    leds: { labels: ['Num\nLock', 'Caps\nLock', 'Scroll\nLock'], panel: '#c7c0aa', ink: '#4a463c', lamp: '#46523a' },
    sculpt: {
      keyH: m(10.5), taper: [0.8, 0.78],
      row: (k) => (k.z === 0 ? 0 : Math.floor(k.z - 1.5 + 1e-6) + 1),
      profile: [{ h: 1, tilt: 0.06 }, { h: 1.08, tilt: 0.14 }, { h: 1.02, tilt: 0.07 }, { h: 0.98, tilt: 0 }, { h: 1, tilt: -0.07 }, { h: 1.04, tilt: -0.1 }],
      colors: { 0: '#c2ae7c', 1: '#bfab78' }, legendColor: '#66593f', plateColor: '#857652', paint: winLegends('#66593f'),
    },
  });
  at(K.group, m(-5), 0, 0.98, root);

  // ---------------- ball mouse with the blue sticker ----------------
  const MS = ballMouse({ mat: mouseMat, W: m(62), L: m(112), H: m(35) });
  const mouse = at(MS.group, 2.86, 0, 1.12, root);
  mouse.rotation.y = 0.2;
  const S = decalAtlas(64, 64, (g) => {
    g.fillStyle = '#3d6fb8'; g.fillRect(4, 4, 56, 56); g.fillStyle = '#d8e4f4'; g.font = 'bold 26px Arial'; g.fillText('M', 14, 44);
  });
  const sz = m(-34), sx = m(-12), sticker = new THREE.Mesh(S.geo([0, 0, 64, 64], m(10), m(10), 0, 0, 0, true), S.mat);
  sticker.rotation.x = 0.35; at(sticker, sx, MS.surf(sx, sz) + 0.002, sz, mouse);

  // ---------------- cables ----------------
  root.add(cable([[2.66, 0.05, 0.56], [2.55, 0.04, 0.2], [2.25, 0.03, -0.3], [2.05, 0.03, -1.8], [2.3, 0.03, -3.4]], m(1.8), cord));
  root.add(cable([[0.7, 0.9, -3.6], [1.05, 0.5, -3.75], [1.3, 0.03, -3.7], [2.4, 0.03, -3.3]], m(3.5), cord));

  root.add(contactShadows([
    [0, 0.004, -1.4, 2.6, 2.6],
    [m(-5), 0.004, 0.98, K.W + 0.45, K.D + 0.45],
    [2.86, 0.004, 1.12, 0.95, 1.45],
  ]));

  return { group: root, screens: [M.scr], view: { y: 1.7, dist: 10.5 } };
}

MUSEUM.mod['lib/exhibits/pentium-i.js'] = { default: makePentiumI };
})();
