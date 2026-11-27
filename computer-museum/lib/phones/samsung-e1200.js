// lib/phones/samsung-e1200.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Samsung GT-E1200, black (exhibit 26 "Mobile phones", top row #1). Lite spec:
// device-specs/samsung-gt-e1200-black/spec.md — plan and colours from the museum photo (3.42 px/mm, near orthographic).
// Built in millimetres inside a group scaled by S: origin = middle of the bottom edge, face up (+y), top toward −z,
// so a point t mm down from the top edge is at z = t − 108.
// Body: soap bar 45 × 108 × 13.5 with elliptical corners — a flat-faced front shell (1.6 mm edge round) fused with a
// domed back (3 × 3.5 mm round); the waist between them reads as the parting seam. Satin-silver 4-way ring round a
// dark OK key, four wing keys with strokes, a flat 3 × 4 grid; 128 × 128 colour LCD with idle / menu grid / dialling.
const THREE = MUSEUM.mod['three'];
const { plastic, GROOVE, shadowed, roundRect, merged } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { keyPad } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];
const { PhoneOS, phoneInput, clock, date } = MUSEUM.mod['lib/kit/phone.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

const W = 45, L = 108, H = 13.5;
const T = (t) => t - L;                       // mm down from the top edge → z

// plan outline inset by d: straight sides, elliptical corners (top rx 14 × ry 10, bottom 13 × 10); shape y = −z
function soap(d) {
  const s = new THREE.Shape(), x0 = -W / 2 + d, x1 = W / 2 - d, y0 = d, y1 = L - d, P = Math.PI;
  const [tx, ty] = [14 - d, 10 - d], [bx, by] = [13 - d, 10 - d];
  s.moveTo(x0 + bx, y0); s.lineTo(x1 - bx, y0);
  s.absellipse(x1 - bx, y0 + by, bx, by, -P / 2, 0, false);
  s.lineTo(x1, y1 - ty); s.absellipse(x1 - tx, y1 - ty, tx, ty, 0, P / 2, false);
  s.lineTo(x0 + tx, y1); s.absellipse(x0 + tx, y1 - ty, tx, ty, P / 2, P, false);
  s.lineTo(x0, y0 + by); s.absellipse(x0 + bx, y0 + by, bx, by, P, P * 1.5, false);
  return s;
}
// extruded shell y = y0 … y1 with a rounded edge (bt high, bs in)
function shell(y0, y1, bt, bs) {
  return new THREE.ExtrudeGeometry(soap(bs), { depth: y1 - y0 - 2 * bt, bevelEnabled: true, bevelThickness: bt, bevelSize: bs,
    bevelSegments: seg(5, 2), curveSegments: seg(10, 4) }).translate(0, 0, y0 + bt).rotateX(-Math.PI / 2);
}

/* ---- screen: 128 × 128 colour CSTN ---- */
const MENU = ['Call log', 'Contacts', 'Messages', 'Alarms', 'Applications', 'Tools', 'Profiles', 'Settings', 'SIM menu'];
const ICON = ['#e8743b', '#3bb273', '#4a90d9', '#d9a441', '#9b59b6', '#5d6d7e', '#e84a6f', '#7f8c8d', '#2e86ab'];
function drawScreen(g, w, h, os) {
  const font = (s, wt = 700) => { g.font = `${wt} ${s}px Arial, sans-serif`; };
  const text = (t, x, y, s, al = 'center', col = '#fff', wt = 700) => { font(s, wt); g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const sky = () => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a2f66'); gr.addColorStop(0.6, '#2f7cc4'); gr.addColorStop(1, '#8fd0f0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
  const soft = (l, r, light = false) => {
    g.fillStyle = light ? '#d8dde3' : 'rgba(0,0,0,0.55)'; g.fillRect(0, h - 15, w, 15);
    const c = light ? '#111' : '#fff'; text(l, 3, h - 7, 10, 'left', c); text(r, w - 3, h - 7, 10, 'right', c);
  };
  const status = (dark = false) => {
    g.fillStyle = dark ? '#222' : '#fff';
    for (let i = 0; i < 5; i++) g.fillRect(2 + i * 3, 9 - i * 1.6, 2, 1 + i * 1.6);
    g.fillRect(108, 3, 16, 7); g.fillRect(124, 5, 2, 3);
    g.fillStyle = dark ? '#fff' : '#2f7cc4'; g.fillRect(109, 4, 14, 5);
    g.fillStyle = '#3bb273'; g.fillRect(110, 5, 10, 3);
  };
  if (os.mode === 'boot') { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); text('SAMSUNG', w / 2, h / 2, 17, 'center', '#e8eef5', 800); return; }
  if (os.mode === 'idle') {
    sky(); status();
    text(clock(), w / 2, 46, 30); text(date(), w / 2, 68, 10, 'center', '#e6f2ff', 500); text('MUSEUM', w / 2, 84, 10, 'center', '#cfe6ff', 600);
    soft('Menu', 'Contacts'); return;
  }
  if (os.mode === 'dial') {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); status(true);
    const n = os.num, s = n.length > 9 ? 15 : 22;
    text(n.length > 12 ? '…' + n.slice(-11) : n, w - 4, 64, s, 'right', '#111'); soft('Options', 'Clear', true); return;
  }
  if (os.mode === 'call') {
    sky(); status(); text('Calling…', w / 2, 34, 12); text(os.num, w / 2, 58, 13, 'center', '#fff', 600);
    const s = Math.max(0, os.sec); text(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, w / 2, 80, 11, 'center', '#e6f2ff', 500);
    soft('', 'End'); return;
  }
  if (os.mode === 'menu') {
    g.fillStyle = '#10223d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f7cc4'; g.fillRect(0, 0, w, 15); text(MENU[os.sel], w / 2, 8, 10);
    for (let i = 0; i < 9; i++) {
      const cx = 22 + (i % 3) * 42, cy = 33 + Math.floor(i / 3) * 31;
      if (i === os.sel) { g.fillStyle = '#f0a020'; g.fillRect(cx - 17, cy - 13, 34, 27); }
      g.fillStyle = ICON[i]; g.beginPath(); g.roundRect(cx - 12, cy - 10, 24, 21, 4); g.fill();
      text(MENU[i][0], cx, cy + 1, 13, 'center', '#fff', 800);
    }
    soft('Select', 'Back'); return;
  }
  if (os.mode === 'item') {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f7cc4'; g.fillRect(0, 0, w, 15); text(os.item, w / 2, 8, 10);
    text('A museum piece:', w / 2, 52, 10, 'center', '#222', 500); text('look, don’t touch :)', w / 2, 68, 10, 'center', '#222', 500);
    soft('', 'Back', true);
  }
}

/* ---- the phone ---- */
// dev: the easel frame (origin = the bottom edge, face up); S: mm → scene units; root: pick target
function buildE1200(dev, S, root) {
  const ph = new THREE.Group(); ph.scale.setScalar(S); dev.add(ph);
  // spec materials: glossy black body, dark keys, satin-silver ring (photo medians → albedo; low env: the hall's
  // bright RoomEnvironment greys dark dielectrics, as on the A55). All of the plastic() kind → no new programs.
  const body = plastic(0x0b0b0c, 0.3, { envMapIntensity: 0.3 });
  const ring = plastic(0x5a5d62, 0.45, { metalness: 0.55, envMapIntensity: 0.45 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x060708, roughness: 0.08 }); // GROOVE's kind

  // body: front shell (face at H, 1.6 mm round) + domed back (3 × 3.5 mm) reaching into it; the waist = seam
  const front = shadowed(new THREE.Mesh(shell(6.5, H, 1.6, 1.6), body));
  const back = shadowed(new THREE.Mesh(shell(0, 10, 3, 3.5), body));
  ph.add(front, back);

  const darks = [];
  // key plate: the dark gaps round every key, sunk into the face (spec: 41 × 46 at t 77.3)
  darks.push(new THREE.ExtrudeGeometry(roundRect(41, 46, 6), { depth: 0.35, bevelEnabled: false, curveSegments: seg(8, 3) })
    .rotateX(-Math.PI / 2).translate(0, H - 0.3, T(77.3)));
  // port cover on the right side (white E1200R references; ±2 mm)
  darks.push(new THREE.BoxGeometry(0.3, 2.6, 9).translate(W / 2 - 0.05, 10, T(25)));

  // display window: black glass, the LCD under it
  ph.add(new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(29.8, 28.8, 1), { depth: 0.12, bevelEnabled: false, curveSegments: 4 })
    .rotateX(-Math.PI / 2).translate(0, H - 0.05, T(30.9)), glass));
  const os = new PhoneOS({ menu: MENU, cols: 3 });
  const scr = new Screen(26.5, 26.5, { res: [128, 128], pixel: true, fps: 1, offColor: 0x050607, draw: (g, w, h) => drawScreen(g, w, h, os) });
  scr.mesh.rotation.x = -Math.PI / 2; scr.mesh.position.set(0, H + 0.08, T(30.9)); ph.add(scr.mesh);

  // nav ring (satin silver, 17 × 12.6, hole for OK): a bevelled extrusion; picks → direction
  const rs = new THREE.Shape(); roundRect(16.5, 12.1, 3.8, 0, 0, rs);
  rs.holes.push(roundRect(12.8, 8.4, 2.9, 0, 0, new THREE.Path()));
  const navRing = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: seg(3, 1), curveSegments: seg(8, 3) })
    .rotateX(-Math.PI / 2), ring);
  navRing.position.set(0, H - 0.2, T(62.1)); ph.add(navRing);

  /* keys: one keyPad. Spec: digits outer 11.8 / middle 14.6 × 6.6, cols x ∓14 / 0, rows t 73.4 … 95.8; wings 11.7 × 7.0 */
  const KC = '#0c0d0e', INK = '#d8dadc', keys = [], Y = H - 0.25;
  const digit = (big, small) => (g, w, h) => {
    g.fillStyle = INK; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = `800 ${h * 0.6}px Arial, sans-serif`; const bw = g.measureText(big).width;
    g.font = `600 ${h * 0.3}px Arial, sans-serif`; const sw = small ? g.measureText(small).width + 4 : 0;
    const x0 = (w - bw - sw) / 2;
    g.font = `800 ${h * 0.6}px Arial, sans-serif`; g.fillText(big, x0, h * 0.54);
    if (small) { g.font = `600 ${h * 0.3}px Arial, sans-serif`; g.fillText(small, x0 + bw + 4, h * 0.56); }
  };
  const ROWS = [73.4, 80.7, 88.0, 95.8], COLS = [-14, 0, 14];
  const LEG = [['1', 'oo'], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', '⌂'], ['0', '+'], ['#', '♪']];
  LEG.forEach(([d, s], i) => {
    const c = i % 3, r = Math.floor(i / 3), w = c === 1 ? 14.6 : 11.8;
    keys.push({ name: d, x: COLS[c], z: T(ROWS[r]), y: Y, w, d: 6.6, h: 0.85, r: r === 3 && c !== 1 ? 3 : 1.4, color: KC, paint: digit(d, s) });
  });
  // wing keys: a light stroke ⁀ over the soft keys, ‿ under call / end (mirrored on the right); ⏻ on END
  const stroke = (up, flip, power = false) => (g, w, h) => {
    g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); }
    g.strokeStyle = INK; g.lineWidth = h * 0.075; g.lineCap = 'round'; g.beginPath();
    if (up) { g.moveTo(w * 0.14, h * 0.5); g.quadraticCurveTo(w * 0.5, h * 0.36, w * 0.8, h * 0.46); }
    else { g.moveTo(w * 0.14, h * 0.4); g.quadraticCurveTo(w * 0.42, h * 0.68, w * 0.8, h * 0.66); }
    g.stroke(); g.restore();
    if (power) { const cx = flip ? w * 0.3 : w * 0.7, cy = h * 0.8, R = h * 0.1; g.lineWidth = h * 0.04; g.beginPath(); g.arc(cx, cy, R, -Math.PI * 0.3, Math.PI * 1.3); g.stroke(); g.beginPath(); g.moveTo(cx, cy - R * 1.3); g.lineTo(cx, cy - R * 0.2); g.stroke(); }
  };
  keys.push({ name: 'SOFTL', x: -14.3, z: T(58.5), y: Y, w: 11.7, d: 7, h: 0.85, r: 2, color: KC, paint: stroke(true, false) });
  keys.push({ name: 'SOFTR', x: 14.3, z: T(58.5), y: Y, w: 11.7, d: 7, h: 0.85, r: 2, color: KC, paint: stroke(true, true) });
  keys.push({ name: 'CALL', x: -14.3, z: T(65.8), y: Y, w: 11.7, d: 7, h: 0.85, r: 2, color: KC, paint: stroke(false, false) });
  keys.push({ name: 'END', x: 14.3, z: T(65.8), y: Y, w: 11.7, d: 7, h: 0.85, r: 2, color: KC, paint: stroke(false, true, true) });
  keys.push({ name: 'OK', x: 0, z: T(62.1), y: Y + 0.1, w: 11.7, d: 7.3, h: 0.85, r: 2.5, color: '#1a1b1d',
    paint: (g, w, h) => { g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h * 0.4}px Arial, sans-serif`; g.fillText('OK', w / 2, h * 0.52); } });
  const pad = keyPad(keys, { cols: 6, cw: 128, ch: 76, bev: 0.22, depth: 0.35, roughness: 0.4, envMapIntensity: 0.2, shade: 0.08 });
  ph.add(pad.mesh);

  // print: SAMSUNG (light grey), the earpiece dot grille, and on the back the tone-on-tone wordmark + grip grooves
  const A = decalAtlas(512, 192, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fit = (t, y, wd) => { const tw = g.measureText(t).width; g.save(); g.translate(256, y); g.scale(wd / tw, 1); g.fillText(t, 0, 0); g.restore(); }; // stretch to the measured width
    g.fillStyle = '#d6d8da'; g.font = '800 46px Arial, sans-serif'; fit('SAMSUNG', 30, 470);
    g.fillStyle = '#060606'; g.beginPath(); g.roundRect(16, 70, 480, 40, 20); g.fill();         // earpiece pill
    g.fillStyle = '#8d9094'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(46 + i * 16.8, 90, 5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#2a2c2f'; g.font = '800 40px Arial, sans-serif'; fit('SAMSUNG', 150, 460);
  }, { opacity: 0.95 });
  ph.add(new THREE.Mesh(A.geo([20, 6, 472, 48], 19.5, 3.4, 0, H + 0.02, T(50.3), true), A.mat));
  ph.add(new THREE.Mesh(A.geo([16, 70, 480, 40], 18.4, 1.55, 0, H + 0.02, T(10.2), true), A.mat));
  // back: flat area inside the 3.5 mm dome; the wordmark and five grooves (drawn: shallow, seen only from behind)
  ph.add(new THREE.Mesh(A.geo([20, 126, 472, 48], 17, 1.7, 0, 0, 0, true).rotateZ(Math.PI).translate(0, -0.02, T(20)), A.mat));
  for (let i = 0; i < 5; i++) darks.push(new THREE.BoxGeometry(32, 0.12, 0.7).translate(0, -0.03, T(64 + i * 6.5)));
  ph.add(merged(darks, GROOVE)); // key plate, port cover, back grooves: one mesh

  const input = phoneInput({ pad, scr, os, root, resolve: (hit) => {
    if (hit.object !== navRing) return null;
    const p = navRing.worldToLocal(hit.point.clone()), ax = p.x / 8.5, az = p.z / 6.3;
    return Math.abs(ax) > Math.abs(az) ? (ax > 0 ? 'RIGHT' : 'LEFT') : (az > 0 ? 'DOWN' : 'UP');
  } });
  return { screens: [scr], ...input, W: W * S, L: L * S };
}

MUSEUM.mod['lib/phones/samsung-e1200.js'] = { buildE1200 };
})();
