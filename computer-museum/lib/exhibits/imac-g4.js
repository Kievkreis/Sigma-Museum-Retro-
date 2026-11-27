// lib/exhibits/imac-g4.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'imac-g4' (catalog id = file name): export default builder → { group, screens, view, … }.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { canvasTex, grainMap, plastic, RUBBER, CHROME, contactShadows, shadowed, rbox, cyl, at, decal, cable, drawApple } = MUSEUM.mod['lib/kit/core.js'];
const { layoutFull, buildSculptedKeys } = MUSEUM.mod['lib/kit/keyboard.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

function macOSXScreen(g, W, H, t) {
  if (t < 2) {
    g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, W, H);
    if (t > 0.3) {
      drawApple(g, W / 2, H / 2 - 20, 90, '#8a8a8a');
      const n = 12, a0 = t * 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        g.strokeStyle = `rgba(60,60,60,${((i + Math.floor(a0)) % n) / n})`;
        g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
        g.moveTo(W / 2 + Math.cos(a) * 8, H / 2 + 60 + Math.sin(a) * 8);
        g.lineTo(W / 2 + Math.cos(a) * 15, H / 2 + 60 + Math.sin(a) * 15); g.stroke();
      }
    }
    return;
  }
  // Aqua desktop
  const lg = g.createLinearGradient(0, 0, W, H);
  lg.addColorStop(0, '#0f3d8f'); lg.addColorStop(0.5, '#2e74cf'); lg.addColorStop(1, '#6fb2ef');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.08 + i * 0.03})`; g.lineWidth = 30 - i * 3;
    g.beginPath(); g.ellipse(W * 0.75, H * 1.25, W * (0.7 + i * 0.06), H * (0.75 + i * 0.05), -0.4, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
  }
  g.fillStyle = 'rgba(250,250,250,0.88)'; g.fillRect(0, 0, W, 24);
  drawApple(g, 20, 12, 16, '#2a6fd6');
  g.fillStyle = '#111'; g.font = 'bold 14px "Lucida Grande", Helvetica, Arial'; g.textBaseline = 'middle';
  g.fillText('Finder', 40, 12);
  g.font = '14px "Lucida Grande", Helvetica, Arial';
  ['File', 'Edit', 'View', 'Go', 'Window', 'Help'].reduce((x, s) => { g.fillText(s, x, 12); return x + g.measureText(s).width + 18; }, 104);
  g.fillText('Mon 9:41 AM', W - 110, 12);
  // HD icon
  g.fillStyle = '#d5d9e0'; g.fillRect(W - 76, 48, 46, 30); g.fillStyle = '#9aa3b0'; g.fillRect(W - 76, 72, 46, 6);
  g.fillStyle = '#fff'; g.font = '12px "Lucida Grande", Arial'; g.textAlign = 'center'; g.fillText('Macintosh HD', W - 53, 92); g.textAlign = 'left';
  // dock
  const icons = ['#3d8ff2', '#e9e9e9', '#5ac85a', '#f2b33d', '#8f5fe0', '#e5533d', '#56c6e0', '#bfbfbf'];
  const dw = icons.length * 46 + 16, dx = (W - dw) / 2, dy = H - 58;
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(dx, dy, dw, 54);
  icons.forEach((c, i) => {
    const x = dx + 12 + i * 46, y = dy + 6;
    const gr = g.createLinearGradient(0, y, 0, y + 40); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, c); gr.addColorStop(1, c);
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, 40, 40, 9); g.fill();
  });
  if (t > 2.6) {
    const x = 60, y = 70, w = 300, h = 170;
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 6, y + 8, w, h);
    g.fillStyle = '#f2f2f2'; g.fillRect(x, y, w, h);
    const tb = g.createLinearGradient(0, y, 0, y + 22); tb.addColorStop(0, '#f6f6f6'); tb.addColorStop(1, '#c9c9c9');
    g.fillStyle = tb; g.fillRect(x, y, w, 22);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 14 + i * 20, y + 11, 6, 0, Math.PI * 2); g.fill(); });
    drawApple(g, x + w / 2, y + 60, 46, '#999');
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = 'bold 16px "Lucida Grande", Arial';
    g.fillText('Mac OS X', x + w / 2, y + 108);
    g.font = '12px "Lucida Grande", Arial'; g.fillStyle = '#555';
    g.fillText('Version 10.2  ·  PowerPC G4', x + w / 2, y + 130); g.textAlign = 'left';
  }
}

// iMac G4, matched to the exhibit photo. Fresh plastic (no agedPlastic): matte grained white with the dome's
// perforation around the neck, a polished clear rim that catches warm light, aluminium Apple Keyboard
// (docs/ARCHITECTURE.md «Реализм экспоната»)
let domeMap = null; // drawn on the first build, not at page load (startup long task)
const makeDomeMap = () => canvasTex(512, 256, (g) => { // sphere UV: canvas top = pole
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(110,105,95,${Math.random() * 0.07})`; g.fillRect(Math.random() * 512, Math.random() * 256, 2, 2); }
  g.fillStyle = 'rgba(70,72,76,0.45)';
  for (let y = 10; y < 72; y += 7) for (let x = 3; x < 512; x += 7) { g.beginPath(); g.arc(x + (y % 14 ? 3.5 : 0), y, 1.4, 0, Math.PI * 2); g.fill(); }
});
function makeIMacG4() {
  const root = new THREE.Group();
  const matte = { color: 0xd3d2cd, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 };
  const domeMat = new THREE.MeshPhysicalMaterial({ ...matte, map: (domeMap ||= makeDomeMap()) });
  const white = new THREE.MeshPhysicalMaterial({ ...matte, map: grainMap });
  const rim = new THREE.MeshPhysicalMaterial({ color: 0xe2d1ad, metalness: 0.8, roughness: 0.07, clearcoat: 1, transparent: true, opacity: 0.85 });
  const alu = new THREE.MeshStandardMaterial({ color: 0xcfcfcb, metalness: 0.75, roughness: 0.38 });

  // dome base
  const dome = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, seg(64, 8), seg(32, 6), 0, Math.PI * 2, 0, Math.PI / 2), domeMat));
  dome.scale.set(1.25, 0.8, 1.25); at(dome, 0, 0.03, 0, root);
  at(cyl(1.24, 1.2, 0.04, RUBBER, 64), 0, 0.02, 0, root);
  { // apple logo on the dome: bluish chrome
    const el = 0.45, p = new THREE.Vector3(0, 0.03 + 0.8 * Math.sin(el), 1.25 * Math.cos(el));
    const n = new THREE.Vector3(0, Math.sin(el) / 0.8, Math.cos(el) / 1.25).normalize();
    const logo = decal(canvasTex(128, 128, (g) => drawApple(g, 64, 64, 120, '#4f6f99')), 0.3, 0.3, { metalness: 0.6, roughness: 0.3 });
    logo.position.copy(p).addScaledVector(n, 0.004); logo.lookAt(p.clone().add(n)); root.add(logo);
  }
  // chrome neck
  at(cyl(0.17, 0.2, 0.1, CHROME, 40), 0, 0.84, 0, root);
  const a = new THREE.Vector3(0, 0.86, 0), b = new THREE.Vector3(0, 2.25, -0.34);
  const arm = cyl(0.055, 0.055, a.distanceTo(b), CHROME, 24);
  arm.position.copy(a).lerp(b, 0.5); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  root.add(arm);
  at(shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.1, seg(24, 8), seg(16, 6)), CHROME)), b.x, b.y, b.z, root);

  // floating display: matte white frame inside a polished clear rim
  const disp = at(new THREE.Group(), 0, 2.4, -0.12, root);
  disp.rotation.x = -0.08;
  at(rbox(3.0, 2.38, 0.24, 0.12, white, 5), 0, 0, -0.06, disp);
  at(rbox(3.1, 2.48, 0.1, 0.14, rim, 5), 0, 0, -0.03, disp);
  const mount = cyl(0.32, 0.32, 0.06, white, 40); mount.rotation.x = Math.PI / 2; at(mount, 0, -0.1, -0.2, disp);
  const scr = new Screen(2.62, 1.97, { offColor: 0x15171a, res: [640, 480], glow: 0xaecbff, draw: macOSXScreen });
  scr.mat.clearcoat = 0.2; scr.mat.roughness = 0.35;
  at(scr.mesh, 0, 0.02, 0.062, disp);

  // aluminium Apple Keyboard with keypad: white flat keys, all one mesh
  const u = 0.145, S = buildSculptedKeys({
    keys: layoutFull({ apple: true, fnH: 0.6 }), u, keyH: 0.03, taper: [0.96, 0.95], gap: 0.13,
    colors: { 0: '#efefec', 1: '#efefec' }, legendColor: '#7a7a7a', plateColor: '#c6c6c2',
    font: 'Helvetica, Arial, sans-serif', PPU: 72, roughness: 0.45,
  });
  const KW = S.W + 0.14, KD = S.D + 0.14, KH = 0.05;
  const kb = at(new THREE.Group(), -0.1, 0.005, 2.25, root);
  kb.rotation.x = 0.04;
  at(rbox(KW, KH, KD, 0.02, alu, 2), 0, KH / 2, 0, kb);
  at(S.plate, 0, KH + 0.001, 0, kb);
  at(S.keys, 0, KH + 0.001, 0, kb);
  // Mighty Mouse: a white oval
  const mouse = at(new THREE.Group(), 2.35, 0, 2.25, root);
  const mIn = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, seg(40, 8), seg(16, 6), 0, Math.PI * 2, 0, Math.PI / 2), white));
  mIn.scale.set(0.21, 0.13, 0.35); at(mIn, 0, 0.005, 0, mouse);
  const cord = plastic(0xeeeeee, 0.4);
  root.add(cable([[2.35, 0.04, 1.9], [2.2, 0.03, 1.55], [1.8, 0.03, 1.55], [1.6, 0.06, 1.75]], 0.014, cord));
  root.add(cable([[-0.1, 0.06, 1.75], [0, 0.03, 1.25], [0.4, 0.06, 0.95]], 0.014, cord));

  root.add(contactShadows([
    [0, 0.004, 0, 2.9, 2.9],
    [-0.1, 0.004, 2.25, KW + 0.35, KD + 0.35],
    [2.35, 0.004, 2.25, 0.6, 0.9],
  ]));

  return { group: root, screens: [scr], view: { y: 1.6, dist: 11.2 } };
}

MUSEUM.mod['lib/exhibits/imac-g4.js'] = { default: makeIMacG4 };
})();
