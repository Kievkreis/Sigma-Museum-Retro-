// lib/exhibits/imac-g3.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'imac-g3' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { canvasTex, plastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, shadowed, rbox, cyl, at, decal, textTex, cable, drawApple, rainbow } = MUSEUM.mod['lib/kit/core.js'];
const { chars, rowsToKeys, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen, crtFx } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// Apple USB Keyboard (iMac G3): half-height F-row, arrows in the main block, numeric keypad
function layoutAppleUSB() {
  const F = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ['F' + (a + i), 1]);
  const z = 0.9, N = 15.5; // first full row, numeric keypad x
  return rowsToKeys([
    { z: 0, h: 0.6, k: [['esc', 1], 0.5, ...F(1, 4), 0.5, ...F(5, 8), 0.5, ...F(9, 12)] },
    { z: 0, h: 0.6, x: N, k: F(13, 15) },
    { z, k: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), ['delete', 2]] },
    { z: z + 1, k: [['tab', 1.5], ...chars('Q W E R T Y U I O P [ ]'), ['\\', 1.5]] },
    { z: z + 2, k: [['caps lock', 1.75], ...chars("A S D F G H J K L ; '"), ['return', 2.25]] },
    { z: z + 3, k: [['shift', 2.25], ...chars('Z X C V B N M , . /'), ['shift', 1.75], ['↑', 1]] },
    { z: z + 4, k: [['ctrl', 1.25], ['option', 1.25], ['⌘', 1.5], ['', 5.5], ['⌘', 1.5], 1, ['←', 1], ['↓', 1], ['→', 1]] },
    { z, x: N, k: chars('clear = / *') },
    { z: z + 1, x: N, k: chars('7 8 9 -') },
    { z: z + 2, x: N, k: chars('4 5 6 +') },
    { z: z + 3, x: N, k: [...chars('1 2 3'), ['enter', 1, 0, 2]] },
    { z: z + 4, x: N, k: [['0', 2], ['.', 1]] },
  ]);
}

function macOS8Screen(g, W, H, t) {
  if (t < 1.6) { // happy mac
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, W, H);
    if (t > 0.4) {
      const cx = W / 2, cy = H / 2;
      g.fillStyle = '#ddd'; g.fillRect(cx - 26, cy - 34, 52, 64);
      g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(cx - 26, cy - 34, 52, 64);
      g.fillStyle = '#fff'; g.fillRect(cx - 18, cy - 26, 36, 28); g.strokeRect(cx - 18, cy - 26, 36, 28);
      g.fillStyle = '#000'; g.fillRect(cx - 9, cy - 20, 3, 6); g.fillRect(cx + 6, cy - 20, 3, 6);
      g.fillRect(cx - 9, cy - 8, 18, 3); g.fillRect(cx - 12, cy - 11, 3, 3); g.fillRect(cx + 9, cy - 11, 3, 3);
      g.fillRect(cx - 16, cy + 18, 14, 3);
    }
    crtFx(g, W, H, { scan: 0.1, vign: 0.45 }); return;
  }
  // desktop
  g.fillStyle = '#5f5fa3'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 0; y < H; y += 4) for (let x = (y / 4) % 2 * 2; x < W; x += 4) g.fillRect(x, y, 2, 2);
  // menubar
  g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, W, 26); g.fillStyle = '#000'; g.fillRect(0, 26, W, 1);
  drawApple(g, 22, 13, 18, rainbow);
  g.fillStyle = '#000'; g.font = 'bold 14px Charcoal, Geneva, Arial, sans-serif'; g.textBaseline = 'middle';
  ['File', 'Edit', 'View', 'Special', 'Help'].reduce((x, s) => { g.fillText(s, x, 14); return x + g.measureText(s).width + 20; }, 46);
  g.fillText('10:42 AM', W - 80, 14);
  // disk icon
  const icon = (x, y, label, drawIcon) => {
    drawIcon(x, y);
    g.font = '12px Geneva, Arial, sans-serif'; g.textAlign = 'center';
    g.fillStyle = '#fff'; g.fillRect(x - 40, y + 30, 80, 15);
    g.fillStyle = '#000'; g.fillText(label, x, y + 38); g.textAlign = 'left';
  };
  icon(W - 60, 60, 'Macintosh HD', (x, y) => {
    g.fillStyle = '#ccc'; g.fillRect(x - 22, y - 8, 44, 24); g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(x - 22, y - 8, 44, 24);
    g.fillStyle = '#3a3'; g.fillRect(x + 12, y + 8, 5, 3);
  });
  icon(W - 60, H - 70, 'Trash', (x, y) => {
    g.fillStyle = '#ddd'; g.fillRect(x - 14, y - 14, 28, 36); g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(x - 14, y - 14, 28, 36);
    g.fillRect(x - 18, y - 18, 36, 4);
  });
  // window
  if (t > 2.4) {
    const x = 70, y = 90, w = 360, h = 190;
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 4, y + 4, w, h);
    g.fillStyle = '#dcdcdc'; g.fillRect(x, y, w, h); g.strokeStyle = '#000'; g.lineWidth = 1; g.strokeRect(x, y, w, h);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#bbb' : '#eee'; g.fillRect(x + 4, y + 5 + i * 2, w - 8, 1); }
    g.fillStyle = '#dcdcdc'; g.fillRect(x + w / 2 - 80, y + 2, 160, 14);
    g.fillStyle = '#000'; g.font = 'bold 13px Charcoal, Geneva, Arial'; g.textAlign = 'center';
    g.fillText('About This Computer', x + w / 2, y + 10);
    g.fillStyle = '#fff'; g.fillRect(x + 8, y + 22, w - 16, h - 30);
    drawApple(g, x + 44, y + 60, 40, rainbow);
    g.textAlign = 'left'; g.fillStyle = '#000'; g.font = 'bold 18px Charcoal, Geneva, Arial';
    g.fillText('Mac OS 8.5', x + 80, y + 52);
    g.font = '13px Geneva, Arial';
    g.fillText('Built-in Memory:    256 MB', x + 24, y + 110);
    g.fillText('Processor:  PowerPC G3 266 MHz', x + 24, y + 132);
    g.fillText('© Apple Computer, Inc. 1983-1998', x + 24, y + 160);
  }
  crtFx(g, W, H, { scan: 0.08, vign: 0.4 });
}
// iMac G3 Tangerine, matched to the exhibit photo. Fresh plastic (no agedPlastic): smoky translucent bezel
// with fine vertical pinstripes, tangerine only on the back shell, speakers and foot
// (docs/ARCHITECTURE.md «Реализм экспоната»)
const pinstripeMap = canvasTex(128, 128, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) { g.fillStyle = 'rgba(70,80,90,0.1)'; g.fillRect(x, 0, 3, 128); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(90,90,90,${Math.random() * 0.06})`; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 1); }
});
pinstripeMap.wrapS = pinstripeMap.wrapT = THREE.RepeatWrapping; pinstripeMap.repeat.set(4, 1);
function makeIMacG3() {
  const root = new THREE.Group();
  const bezel = new THREE.MeshPhysicalMaterial({ color: 0x9a9ea0, map: pinstripeMap, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const tangerine = new THREE.MeshPhysicalMaterial({
    color: 0xff6a10, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.8,
  });
  const ember = new THREE.MeshPhysicalMaterial({ // the darker tangerine of the speaker grilles
    color: 0xa8400e, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, transparent: true, opacity: 0.92,
  });
  const core = new THREE.MeshStandardMaterial({ color: 0x3a3634, roughness: 0.6, metalness: 0.3 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0c, roughness: 0.3, clearcoat: 1 });
  const BLACK = GROOVE;

  const cy = 1.78;
  // back shell: translucent tangerine dome with the electronics visible inside
  const domeGeo = new THREE.SphereGeometry(1, seg(64, 8), seg(32, 6), 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = shadowed(new THREE.Mesh(domeGeo, tangerine));
  dome.rotation.x = -Math.PI / 2; dome.scale.set(1.5, 1.75, 1.45);
  at(dome, 0, cy, -0.05, root);
  const inner = new THREE.Mesh(domeGeo, core);
  inner.rotation.x = -Math.PI / 2; inner.scale.set(1.08, 1.3, 1.02);
  at(inner, 0, cy, -0.06, root);
  at(rbox(0.9, 0.08, 0.35, 0.04, GROOVE), 0, cy + 1.38, -0.75, root); // handle slot on top
  // tangerine rim only just shows behind the bezel; the bezel itself is smoky grey
  at(rbox(3.13, 2.94, 0.3, 0.3, tangerine, 6), 0, cy, -0.02, root);
  at(rbox(3.08, 2.98, 0.42, 0.28, bezel, 6), 0, cy, 0.12, root);
  // foot
  at(rbox(1.3, 0.3, 0.9, 0.1, tangerine), 0, 0.16, -0.25, root);
  at(rbox(1.5, 0.05, 1.0, 0.02, bezel), 0, 0.025, -0.25, root);

  const fz = 0.33;
  at(rbox(2.56, 2.02, 0.05, 0.1, black), 0, cy + 0.27, fz, root);
  const scr = new Screen(2.38, 1.84, { bulge: 0.08, offColor: 0x2b2f2e, glow: 0xb9c3ff, draw: macOS8Screen });
  at(scr.mesh, 0, cy + 0.27, fz + 0.012, root);
  at(decal(canvasTex(128, 128, (g) => drawApple(g, 64, 64, 120, '#8a8c8e')), 0.13, 0.13), 0, cy + 1.36, fz + 0.002, root);
  at(decal(textTex('iMac', { w: 256, h: 96, font: '58px Georgia, "Times New Roman", serif', color: '#55585a' }), 0.32, 0.12), 0, cy - 0.9, fz + 0.002, root);

  // CD tray with its orange button, power button
  const by = cy - 1.12;
  root.add(merged([place(rgeo(1.1, 0.14, 0.03, 0.03), 0, by, fz - 0.004)], plastic(0xc9cbcc, 0.4)));
  root.add(merged([place(bgeo(1.0, 0.01, 0.01), 0, by - 0.04, fz + 0.012)], BLACK));
  root.add(merged([place(rgeo(0.14, 0.035, 0.02, 0.015), 0, by + 0.005, fz + 0.012)], ember));
  root.add(merged([
    place(new THREE.CylinderGeometry(0.06, 0.06, 0.03, seg(24, 6)), 0.72, by, fz + 0.01, Math.PI / 2),
  ], plastic(0xd5e6c3, 0.35)));
  // speakers: dark tangerine ovals with a perforated grille (one texture for both), jacks on the right one
  const grille = new THREE.MeshStandardMaterial({
    map: canvasTex(128, 96, (g) => {
      g.fillStyle = 'rgba(30,10,0,0.55)';
      for (let y = 8; y < 96; y += 8) for (let x = 8; x < 128; x += 8) { g.beginPath(); g.arc(x, y, 1.8, 0, Math.PI * 2); g.fill(); }
    }), transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  });
  const ovalGeo = new THREE.CircleGeometry(0.16, seg(32, 8)).scale(1.4, 0.85, 1);
  for (const sx of [-1, 1]) {
    const sp = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, seg(32, 6)), ember));
    sp.rotation.x = Math.PI / 2; sp.scale.set(1.45, 1, 0.9);
    at(sp, sx * 1.12, by, fz - 0.005, root);
    at(new THREE.Mesh(ovalGeo, grille), sx * 1.12, by, fz + 0.019, root);
  }
  root.add(merged([0.05, -0.05].map(dy => place(new THREE.CylinderGeometry(0.03, 0.03, 0.01, seg(16, 6)), 1.02, by + dy, fz + 0.022, Math.PI / 2)), BLACK));

  // Apple USB keyboard: black keys in a frosted case, all keys one mesh
  const u = 0.15, S = buildSculptedKeys({
    keys: layoutAppleUSB(), u, keyH: 0.055, taper: [0.9, 0.88], gap: 0.1,
    colors: { 0: '#161719', 1: '#161719' }, legendColor: '#cfd0d2', plateColor: '#55585b',
    font: 'Helvetica, Arial, sans-serif', PPU: 72, roughness: 0.32,
  });
  const KW = S.W + 0.2, KD = S.D + 0.32, KH = 0.08;
  const kb = at(new THREE.Group(), 0, 0.01, 2.05, root);
  kb.rotation.x = 0.05;
  at(rbox(KW, KH, KD, 0.04, bezel, 3), 0, KH / 2, 0, kb);
  at(S.plate, 0, KH + 0.001, 0.06, kb);
  at(S.keys, 0, KH + 0.001, 0.06, kb);
  const pk = cyl(0.05, 0.05, 0.012, bezel, 20); pk.castShadow = false;
  at(pk, 0.62, KH + 0.006, -KD / 2 + 0.07, kb); // power key on the frame

  // Apple Pro Mouse: a frosted oval
  const mouse = at(new THREE.Group(), 2.15, 0, 2.05, root);
  const shell = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, seg(40, 8), seg(16, 6), 0, Math.PI * 2, 0, Math.PI / 2), bezel));
  shell.scale.set(0.25, 0.14, 0.37); at(shell, 0, 0.005, 0, mouse);
  const cord = plastic(0xeeeeee, 0.4);
  root.add(cable([[2.15, 0.04, 1.68], [2.1, 0.03, 1.45], [1.75, 0.03, 1.4], [1.5, 0.08, 1.62]], 0.016, cord));
  root.add(cable([[-1.3, 0.08, 1.6], [-1.35, 0.03, 1.0], [-0.9, 0.03, 0.6], [-0.6, 0.15, 0.3]], 0.02, cord));

  root.add(contactShadows([
    [0, 0.004, -0.25, 1.9, 1.4],
    [0, 0.004, 2.05, KW + 0.4, KD + 0.4],
    [2.15, 0.004, 2.05, 0.75, 1.0],
  ]));

  return { group: root, screens: [scr], view: { y: 1.6, dist: 10 } };
}

MUSEUM.mod['lib/exhibits/imac-g3.js'] = { default: makeIMacG3 };
})();
