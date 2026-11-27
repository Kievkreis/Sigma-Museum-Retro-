// journey.js — the scroll story on the main site: a retro-striped road through a synthwave night, a wedge coupe
// driving it, and a camera that changes angle from chapter to chapter. Runs in an iframe; the parent page sends
// the scroll progress (0..1), the pointer position and "boost" clicks.
(async function () {
'use strict';
try {
  await MUSEUM.load('lib/kit/core.js'); // pulls in three.js
  const THREE = MUSEUM.mod['three'];
  if (document.fonts && document.fonts.load) { try { await document.fonts.load('700 40px PixelBold'); } catch (e) {} }
  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a1a5c, 120, 620);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 3000);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const STRIPES = ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'];

  /* ---------- sky, sun, stars, ground, mountains ---------- */
  const skyT = tex(8, 512, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); [[0, '#070a1c'], [0.3, '#151238'], [0.42, '#3a1766'], [0.47, '#8a2383'], [0.495, '#e0507a'], [0.5, '#f9a257'], [0.52, '#2a1650'], [1, '#120a2c']].forEach((s) => r.addColorStop(s[0], s[1])); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(sky);
  const sunT = tex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createLinearGradient(0, 40, 0, 472); r.addColorStop(0, '#fff3a8'); r.addColorStop(0.35, '#ffd76a'); r.addColorStop(0.62, '#ff8a4e'); r.addColorStop(1, '#e8457c'); g.fillStyle = r; g.beginPath(); g.arc(256, 256, 216, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = 262 + i * 26 - i * i * 0.4; g.fillRect(0, y, w, 5 + i * 2.6); } });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshBasicMaterial({ map: sunT, transparent: true, fog: false, depthWrite: false, toneMapped: false })); scene.add(sun);
  const glowT = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.3)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const glow = (color, size, opacity) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity: opacity == null ? 0.6 : opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(size, size, 1); return s; };
  const sunGlow = glow(0xff8a5a, 1500, 0.55); scene.add(sunGlow);
  { const n = 1400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.3 + 0.08, r = 2000; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff1d6, size: 5, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85 }))); }
  const gridT = tex(256, 256, (g) => { g.fillStyle = '#140a30'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ff4fb0'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,79,176,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); });
  gridT.wrapS = gridT.wrapT = THREE.RepeatWrapping; gridT.repeat.set(160, 160); gridT.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4800, 4800), new THREE.MeshBasicMaterial({ map: gridT })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -14, -500); scene.add(ground);
  scene.add(new THREE.HemisphereLight(0xffc9a0, 0x2a1650, 1.1));
  const key = new THREE.DirectionalLight(0xffb070, 2.2); key.position.set(0, 60, -400); scene.add(key);
  const back = new THREE.DirectionalLight(0x6a8cff, 0.8); back.position.set(60, 40, 300); scene.add(back);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  { const mm = new THREE.MeshStandardMaterial({ color: 0x24104a, roughness: 1, flatShading: true }), edge = new THREE.MeshBasicMaterial({ color: 0xff4fb0, wireframe: true, transparent: true, opacity: 0.18 });
    for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, x = side * (120 + rnd() * 420), z = 200 - rnd() * 1300, h = 30 + rnd() * 110, r = 30 + rnd() * 70, geo = new THREE.ConeGeometry(r, h, 5 + (i % 3), 1);
      const m = new THREE.Mesh(geo, mm); m.position.set(x, -14 + h / 2, z); m.rotation.y = rnd() * 3; scene.add(m); const w = new THREE.Mesh(geo, edge); w.position.copy(m.position); w.rotation.copy(m.rotation); scene.add(w); } }

  /* ---------- the road: seven parallel stripes along a banked 3D curve ---------- */
  const CTRL = [[0, 0, 60], [0, 0, -40], [26, 5, -115], [62, 15, -160], [62, 24, -235], [22, 12, -300], [-42, 3, -345], [-74, 8, -415], [-44, 18, -485], [0, 7, -550], [0, 0, -640], [0, 0, -820]].map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(CTRL, false, 'catmullrom', 0.5), N = 700, BW = 0.62, frames = [];
  { const up0 = new THREE.Vector3(0, 1, 0); let prevT = null;
    for (let i = 0; i <= N; i++) { const t = i / N, P = curve.getPointAt(t), T = curve.getTangentAt(t).normalize();
      let bank = 0; if (prevT) { const turn = prevT.clone().cross(T).y; bank = clamp(turn * 90, -0.5, 0.5); } prevT = T.clone();
      const B = new THREE.Vector3().crossVectors(T, up0).normalize(), Nn = new THREE.Vector3().crossVectors(B, T).normalize();
      frames.push({ P, T, B, N: Nn, bank }); }
    for (let k = 0; k < 6; k++) for (let i = 1; i < N; i++) frames[i].bank = (frames[i - 1].bank + frames[i].bank * 2 + frames[i + 1].bank) / 4;
    for (const f of frames) { f.B.applyAxisAngle(f.T, -f.bank); f.N.applyAxisAngle(f.T, -f.bank); } }
  const frameAt = (t, out) => { const x = clamp(t, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)), f = x - i, a = frames[i], b = frames[i + 1]; out.P.lerpVectors(a.P, b.P, f); out.T.lerpVectors(a.T, b.T, f).normalize(); out.B.lerpVectors(a.B, b.B, f).normalize(); out.N.lerpVectors(a.N, b.N, f).normalize(); return out; };
  { const pos = [], col = [], idx = []; let v = 0; const c = new THREE.Color();
    for (let s = 0; s < 7; s++) { c.set(STRIPES[s]); const o0 = (s - 3.5) * BW, o1 = o0 + BW;
      for (let i = 0; i <= N; i++) { const f = frames[i]; pos.push(f.P.x + f.B.x * o0, f.P.y + f.B.y * o0, f.P.z + f.B.z * o0, f.P.x + f.B.x * o1, f.P.y + f.B.y * o1, f.P.z + f.B.z * o1); col.push(c.r, c.g, c.b, c.r, c.g, c.b); if (i < N) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v += 2; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })));
    // slim supports so the road reads as a structure in the air
    const pm = new THREE.MeshStandardMaterial({ color: 0x1a1040, roughness: 0.8 }); for (let i = 20; i < N; i += 28) { const f = frames[i], h = f.P.y + 14; if (h < 1.5) continue; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, h, 8), pm); m.position.set(f.P.x, f.P.y - h / 2 - 0.1, f.P.z); scene.add(m); } }

  /* ---------- chapter gates and floating objects ---------- */
  const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o || {})), lit = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const box = (par, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); par.add(o); return o; };
  const CH = [{ t: 0.14, label: '1987', color: '#f08a2a' }, { t: 0.37, label: 'THE 90s', color: '#7fb2c8' }, { t: 0.6, label: 'THE 2000s', color: '#e5512a' }, { t: 0.8, label: 'TODAY', color: '#f3d3a6' }];
  const spinners = [], tmp = { P: new THREE.Vector3(), T: new THREE.Vector3(), B: new THREE.Vector3(), N: new THREE.Vector3() };
  function place(obj, t, side, up, fwd) { const f = frameAt(t, tmp); obj.position.copy(f.P).addScaledVector(f.B, side || 0).addScaledVector(f.N, up || 0).addScaledVector(f.T, fwd || 0); const m = new THREE.Matrix4().makeBasis(f.B, f.N, f.T.clone().negate()); obj.quaternion.setFromRotationMatrix(m); scene.add(obj); return obj; }
  CH.forEach((c, n) => { const g = new THREE.Group(), m = lit(c.color);
    box(g, 0.35, 7, 0.35, m, -4.2, 3.5, 0); box(g, 0.35, 7, 0.35, m, 4.2, 3.5, 0); box(g, 8.75, 0.35, 0.35, m, 0, 7, 0);
    const st = tex(512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#0b0f24'; x.fillRect(0, 0, w, h); x.fillStyle = c.color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 84px PixelBold, monospace'; x.fillText(c.label, w / 2, h / 2 + 4); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: st, toneMapped: false, side: THREE.DoubleSide })); sg.position.set(0, 8.4, 0); g.add(sg);
    const gl = glow(c.color, 26, 0.35); gl.position.set(0, 7, 0); g.add(gl); place(g, c.t);
    // one floating object per chapter
    const o = new THREE.Group();
    if (n === 0) { const b = mat(0xd9cdb0); box(o, 2.6, 2.2, 2.2, b, 0, 1.6, 0); box(o, 2.0, 1.5, 0.1, lit(0x52ae32), 0, 1.7, 1.12); box(o, 3.2, 0.6, 2.6, mat(0xc4b796), 0, 0.2, 0); box(o, 3.0, 0.2, 1.0, b, 0, -0.4, 1.9); }
    else if (n === 1) { box(o, 3, 3.1, 0.25, mat(0x2f4f9f), 0, 0, 0); box(o, 1.5, 1.0, 0.3, mat(0xd6dbe6, { metalness: 0.7, roughness: 0.3 }), 0.1, 1.05, 0); box(o, 2.2, 1.4, 0.3, mat(0xf3ead8), 0, -0.8, 0); box(o, 0.35, 0.7, 0.32, mat(0x2f4f9f), 0.45, 1.1, 0); }
    else if (n === 2) { box(o, 1.4, 3.4, 0.5, mat(0x2f3f66, { roughness: 0.35 }), 0, 0, 0); box(o, 1.0, 0.9, 0.1, lit(0x9db36a), 0, 0.9, 0.26); for (let i = 0; i < 12; i++) box(o, 0.24, 0.2, 0.1, mat(0xc9ccd4), -0.34 + (i % 3) * 0.34, -0.1 - Math.floor(i / 3) * 0.36, 0.26); }
    else { const b = mat(0xcdb8f0); box(o, 0.6, 4.4, 0.6, b, -1.6, 0, 0); box(o, 0.6, 4.4, 0.6, b, 1.6, 0, 0); box(o, 3.8, 0.6, 0.6, b, 0, 2.5, 0); box(o, 2.6, 4.2, 0.1, lit(0xffd98a), 0, -0.1, 0); }
    o.scale.setScalar(1.25); place(o, c.t + 0.012, n % 2 ? -8.5 : 8.5, 4.5); const og = glow(c.color, 16, 0.4); o.add(og); spinners.push(o); });
  // roadside lights, alternating colours
  for (let i = 12; i < N - 10; i += 14) { const f = frames[i], s = (i / 14) % 2 ? 1 : -1, c = STRIPES[(i / 14 | 0) % 7], p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), lit(c)); p.position.copy(f.P).addScaledVector(f.B, s * 2.7).addScaledVector(f.N, 0.55); scene.add(p); }
  // the finish: a big neon title over the road
  { const g = new THREE.Group(), t2 = tex(1024, 200, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff1d6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 150px PixelBold, monospace'; x.shadowColor = '#f08a2a'; x.shadowBlur = 24; x.fillText('OLD BUT GOLD', w / 2, h / 2 + 6); });
    box(g, 31.5, 0.5, 0.5, lit('#f08a2a'), 0, 12, 0); box(g, 31.5, 0.25, 0.25, lit('#7fb2c8'), 0, 11, 0); // the title itself is the page's own text, shown over the scene
    box(g, 0.5, 12, 0.5, lit('#f08a2a'), -15.5, 6, 0); box(g, 0.5, 12, 0.5, lit('#f08a2a'), 15.5, 6, 0); place(g, 0.965); }

  /* ---------- scenery that belongs to the chapters ---------- */
  // reflections for the car paint: the same sunset sky, baked once
  { const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide })));
    const s2 = new THREE.Mesh(new THREE.CircleGeometry(10, 32), new THREE.MeshBasicMaterial({ color: 0xffc070 })); s2.position.set(0, 5, -48); es.add(s2);
    const s3 = new THREE.Mesh(new THREE.PlaneGeometry(60, 3), new THREE.MeshBasicMaterial({ color: 0xff5fa8 })); s3.position.set(0, -1, -46); es.add(s3);
    scene.environment = pm.fromScene(es, 0.02).texture; pm.dispose(); }
  // late 80s: floppies drifting beside the road
  { const blue = mat(0x2f4f9f), steel = mat(0xd6dbe6, { metalness: 0.8, roughness: 0.25 }), paper = mat(0xf3ead8);
    for (let i = 0; i < 16; i++) { const o = new THREE.Group(); box(o, 1.5, 1.55, 0.12, i % 3 ? blue : mat([0xe5512a, 0x52ae32, 0xf7a918][i % 3 ? 0 : (i / 3 | 0) % 3]), 0, 0, 0); box(o, 0.75, 0.5, 0.15, steel, 0.05, 0.52, 0); box(o, 1.1, 0.7, 0.15, paper, 0, -0.4, 0);
      place(o, 0.185 + i * 0.0085, (i % 2 ? 1 : -1) * (4.5 + rnd() * 7), 1 + rnd() * 6.5); o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); spinners.push(o); } }
  // the 90s: a tunnel of neon rings, driven through from the roof camera
  const rings = []; for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.11, 8, 56), lit(STRIPES[1 + (i % 6)])); place(r, 0.388 + i * 0.0052, 0, 2.3); rings.push(r); }
  // the 2000s: phone-screen billboards
  { const scr = (label, c) => tex(256, 320, (x, w, h) => { x.fillStyle = '#0b0f24'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.fillRect(14, 14, w - 28, h - 28); x.fillStyle = '#0b0f24'; x.textAlign = 'center'; x.font = '700 44px PixelBold, monospace'; label.forEach((l, n) => x.fillText(l, w / 2, 120 + n * 56)); x.fillRect(40, 250, w - 80, 10); });
    [['1 NEW', 'MESSAGE'], ['SNAKE', 'HI 0420'], ['LOW', 'BATTERY'], ['MP3', '128 MB'], ['NO', 'SIGNAL']].forEach((l, i) => { const g = new THREE.Group(), c = ['#9db36a', '#7fb2c8', '#f3d3a6', '#f08a2a', '#9db36a'][i];
      box(g, 3.6, 6.6, 0.5, mat(0x2a2f4a, { roughness: 0.4 }), 0, 0, 0); const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.75), new THREE.MeshBasicMaterial({ map: scr(l, c), toneMapped: false })); p.position.set(0, 1, 0.27); g.add(p);
      for (let k = 0; k < 9; k++) box(g, 0.7, 0.42, 0.1, mat(0xc9ccd4), -0.95 + (k % 3) * 0.95, -1.5 - (k / 3 | 0) * 0.62, 0.27); box(g, 0.3, 9, 0.3, mat(0x1a1040), 0, -7.8, 0);
      place(g, 0.625 + i * 0.03, (i % 2 ? -1 : 1) * 7.5, 6.5); g.rotateY((i % 2 ? 1 : -1) * 0.55); }); }
  // today: a pixel city on both sides of the last straight
  { const winT = (c) => { const t = tex(64, 128, (x, w, h) => { x.fillStyle = '#120a2c'; x.fillRect(0, 0, w, h); for (let yy = 4; yy < h; yy += 8) for (let xx = 4; xx < w; xx += 8) { const v = rnd(); if (v > 0.45) { x.fillStyle = v > 0.9 ? '#7fd6ff' : v > 0.8 ? '#ff5fa8' : c; x.fillRect(xx, yy, 4, 5); } } }); t.magFilter = THREE.NearestFilter; return t; };
    const tx = [winT('#ffd98a'), winT('#f08a2a'), winT('#f3d3a6')];
    for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, w = 12 + rnd() * 14, h = 26 + rnd() * 80, x = side * (40 + rnd() * 95), z = -610 - rnd() * 330;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshBasicMaterial({ map: tx[i % 3] })); m.position.set(x, -14 + h / 2, z); scene.add(m);
      if (i % 4 === 0) { const a = box(scene, 0.4, 9, 0.4, lit('#ff2a4a'), x, -14 + h + 4.5, z); a.userData.b = 1; } } }

  /* ---------- gold coins to pick up by steering ---------- */
  const coins = [], LANE = 1.45, coinM = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: 0.22, emissive: 0x7a4a00, envMapIntensity: 2.5 });
  [[0.07, 0], [0.105, 1], [0.165, -1], [0.215, 1], [0.255, 0], [0.3, -1], [0.345, 1], [0.47, 0], [0.5, -1], [0.535, 1], [0.575, 0], [0.655, -1], [0.7, 1], [0.745, 0], [0.84, -1], [0.875, 1], [0.905, 0]].forEach((c) => { const g = new THREE.Group(), d = new THREE.Group(); g.add(d);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.1, 28), coinM); m.rotation.x = Math.PI / 2; d.add(m); const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 8, 28), coinM); d.add(r);
    box(d, 0.2, 0.42, 0.14, lit('#fff1b0'), 0, 0, 0); const gl = glow(0xffc83a, 3.2, 0.5); g.add(gl); place(g, c[0], c[1] * LANE, 1.0); coins.push({ t: c[0], lane: c[1] * LANE, g, d, got: false, pop: 0 }); });
  const burst = glow(0xfff1b0, 1, 0); scene.add(burst); let burstT = 9, score = 0;

  /* ---------- the car: an original 80s wedge coupe ---------- */
  const car = new THREE.Group(), body = new THREE.Group(); car.add(body); scene.add(car);
  { const shape = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); return s; };
    // every extruded part gets the same taper: narrower at the nose, the tail and towards the roof
    const tp = (x, y) => (1 - 0.13 * sm(0.9, 2.1, x)) * (1 - 0.05 * sm(-1.3, -2.05, x)) * (1 - 0.17 * sm(0.84, 1.24, y));
    const ext = (pts, width, m, bevel) => { const g = new THREE.ExtrudeGeometry(shape(pts), { depth: width, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 }); g.translate(0, 0, -width / 2);
      const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * tp(p.getX(i), p.getY(i))); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); body.add(o); return o; };
    const paint = mat(0xf2efe8, { roughness: 0.18, metalness: 0.55, envMapIntensity: 2.6 }), glass = mat(0x0a1430, { roughness: 0.04, metalness: 0.9, envMapIntensity: 3 }), black = mat(0x0f0c14, { roughness: 0.55 }), chrome = mat(0xe6e9f2, { roughness: 0.12, metalness: 1, envMapIntensity: 2.5 }), gold = mat(0xf2b63a, { roughness: 0.25, metalness: 1, envMapIntensity: 2.2 });
    // hull, with extra points so the taper bends smoothly
    ext([[-2.0, 0.3], [-2.05, 0.5], [-2.03, 0.7], [-1.9, 0.85], [-1.2, 0.88], [-0.4, 0.88], [0.5, 0.87], [1.1, 0.84], [1.5, 0.74], [1.9, 0.6], [2.1, 0.47], [2.1, 0.36], [2.02, 0.3]], 1.5, paint, 0.06);
    // cabin: a long fastback
    ext([[-1.55, 0.86], [-0.95, 1.06], [-0.35, 1.23], [0.48, 1.23], [0.82, 1.05], [1.14, 0.86]], 1.34, paint, 0.04);
    ext([[-0.42, 0.92], [-0.3, 1.17], [0.44, 1.17], [0.74, 1.02], [0.95, 0.9]], 1.4, glass, 0.012);   // side windows
    ext([[-1.25, 0.93], [-0.52, 1.14], [-0.52, 0.93]], 1.4, glass, 0.012);                               // rear quarter windows
    const ws = box(body, 0.72, 0.02, 1.12, glass, 0.845, 1.075, 0); ws.rotation.z = -0.523;              // windscreen
    for (let i = 0; i < 7; i++) { const l = box(body, 0.13, 0.03, 1.06 + i * 0.03, black, -0.52 - i * 0.145, 1.215 - i * 0.046, 0); l.rotation.z = 0.2; } // rear louvres
    // sunset stripes along the flanks, a black sill, splitter and bumpers
    ['#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'].forEach((c, i) => ext([[-1.98, 0.6 - i * 0.05], [1.84, 0.6 - i * 0.05], [1.84, 0.55 - i * 0.05], [-1.98, 0.55 - i * 0.05]], 1.612, mat(c, { roughness: 0.35, metalness: 0.2 }), 0.004));
    ext([[-1.95, 0.2], [-1.95, 0.33], [2.0, 0.33], [2.16, 0.24], [2.16, 0.2]], 1.56, black, 0.03);
    ext([[1.98, 0.3], [2.13, 0.3], [2.13, 0.4], [1.98, 0.4]], 1.5, black, 0.02); ext([[-2.08, 0.32], [-1.98, 0.32], [-1.98, 0.46], [-2.08, 0.46]], 1.5, black, 0.02);
    // wheel wells
    for (const x of [1.28, -1.22]) { const wv = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.615, 28), black); wv.rotation.x = Math.PI / 2; wv.position.set(x, 0.38, 0); body.add(wv); }
    // nose: slim light bar, pop-up lamps, bonnet vents
    box(body, 0.05, 0.05, 1.18, lit(0xfff3c4), 2.115, 0.445, 0);
    for (const z of [-0.47, 0.47]) { const pod = box(body, 0.34, 0.1, 0.4, paint, 1.62, 0.76, z); pod.rotation.z = -0.3; box(body, 0.04, 0.085, 0.34, lit(0xfff7d8), 1.79, 0.72, z);
      const hg = glow(0xfff3c4, 2.4, 0.75); hg.position.set(1.95, 0.7, z); body.add(hg);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.7, 11, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.rotation.z = Math.PI / 2; cone.position.set(7.3, 0.55, z); body.add(cone); }
    for (let i = 0; i < 3; i++) { const v = box(body, 0.3, 0.02, 0.5, black, 1.15 + i * 0.05, 0.853 - i * 0.004, 0); v.position.x = 1.2 + i * 0.12; v.scale.x = 0.25; }
    // tail: full-width light bar in segments, wing, twin exhausts, plate
    box(body, 0.05, 0.16, 1.36, black, -2.06, 0.64, 0); for (let i = 0; i < 9; i++) box(body, 0.05, 0.1, 0.12, lit(i === 4 ? 0xffb040 : 0xff2a4a), -2.075, 0.64, -0.6 + i * 0.15);
    const tg = glow(0xff2a4a, 3.4, 0.75); tg.position.set(-2.2, 0.64, 0); body.add(tg);
    box(body, 0.03, 0.12, 0.4, mat(0xf3ead8), -2.092, 0.44, 0);
    for (const z of [-0.5, 0.5]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12), chrome); e.rotation.z = Math.PI / 2; e.position.set(-2.05, 0.3, z); body.add(e); box(body, 0.07, 0.2, 0.05, black, -1.72, 0.97, z * 1.25); }
    const wing = box(body, 0.36, 0.035, 1.5, paint, -1.76, 1.08, 0); wing.rotation.z = -0.1; for (const z of [-0.76, 0.76]) box(body, 0.42, 0.14, 0.03, black, -1.76, 1.05, z);
    // mirrors, door lines, handles
    for (const z of [-0.78, 0.78]) { box(body, 0.14, 0.09, 0.14, paint, 0.78, 0.95, z); box(body, 0.012, 0.5, 0.012, black, 0.72, 0.62, z * 1.035); box(body, 0.012, 0.52, 0.012, black, -0.5, 0.63, z * 1.035); box(body, 0.12, 0.025, 0.012, chrome, -0.32, 0.78, z * 1.035); }
    // glow under the car and light trails behind it
    const ug = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.7), new THREE.MeshBasicMaterial({ map: glowT, color: 0xff4fb0, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); ug.rotation.x = -Math.PI / 2; ug.position.y = 0.05; car.add(ug);
    const trT = tex(256, 8, (x, w, h) => { const r = x.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,42,74,0)'); r.addColorStop(1, 'rgba(255,60,90,1)'); x.fillStyle = r; x.fillRect(0, 0, w, h); });
    car.trails = []; for (const z of [-0.55, 0.55]) for (const flat of [0, 1]) { const tr = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.11), new THREE.MeshBasicMaterial({ map: trT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); tr.position.set(-6.6, 0.64, z); if (flat) tr.rotation.x = Math.PI / 2; body.add(tr); car.trails.push(tr); }
    // wheels: tyre, gold five-spoke rim
    car.wheels = []; const tyre = mat(0x09080c, { roughness: 0.85 });
    for (const [x, z] of [[1.28, 0.74], [1.28, -0.74], [-1.22, 0.74], [-1.22, -0.74]]) { const w = new THREE.Group(), s = z > 0 ? 1 : -1; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.3, 28), tyre); t.rotation.x = Math.PI / 2; w.add(t);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 24), gold); rim.position.z = s * 0.15; w.add(rim); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), gold); hub.rotation.x = Math.PI / 2; hub.position.z = s * 0.155; w.add(hub);
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 20), black); dish.rotation.x = Math.PI / 2; dish.position.z = s * 0.13; w.add(dish);
      for (let k = 0; k < 5; k++) { const sp = box(w, 0.24, 0.045, 0.02, gold, 0, 0, s * 0.15); sp.rotation.z = k * Math.PI * 0.4; sp.translateX(0.12); }
      w.position.set(x, 0.37, z); body.add(w); car.wheels.push(w); }
    car.flames = []; for (const z of [-0.5, 0.5]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.8, 10), new THREE.MeshBasicMaterial({ color: 0x7fd6ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.rotation.z = Math.PI / 2; f.position.set(-3.0, 0.3, z); f.visible = false; body.add(f); car.flames.push(f); } }
  const carLight = new THREE.PointLight(0xffd0a0, 14, 14, 1.6); scene.add(carLight);

  /* ---------- camera shots: offsets in the car's own frame, plus lens and roll ---------- */
  const SHOTS = [
    { p: 0.0, back: 12, up: 6.5, side: 9, ahead: 4, fov: 42, roll: 0 },        // establishing, high three-quarter
    { p: 0.07, back: 7.2, up: 1.5, side: 0.8, ahead: 12, fov: 52, roll: 0 },   // low chase towards the first gate
    { p: 0.15, back: -7.5, up: 0.85, side: 2.6, ahead: -3, fov: 36, roll: -0.07 }, // in front of the nose, looking back
    { p: 0.24, back: 0.6, up: 1.15, side: -9.5, ahead: 0.6, fov: 28, roll: 0 },  // long-lens side tracking
    { p: 0.3, back: 4.5, up: 2.4, side: -3.5, ahead: 9, fov: 46, roll: 0.05 },  // swing in behind the shoulder
    { p: 0.355, back: -0.55, up: 1.5, side: 0, ahead: 30, fov: 66, roll: 0 },   // on the roof, through the rings
    { p: 0.415, back: -0.55, up: 1.5, side: 0, ahead: 30, fov: 70, roll: 0 },
    { p: 0.48, back: 2, up: 17, side: 0.5, ahead: 3, fov: 42, roll: 0.5 },      // straight from above, turning
    { p: 0.565, back: 5, up: 0.7, side: -2.5, ahead: 10, fov: 50, roll: 0.09 }, // wheel-level chase
    { p: 0.65, back: -6.5, up: 1.9, side: -5.5, ahead: 0, fov: 36, roll: -0.04 }, // front quarter, billboards behind
    { p: 0.75, back: -2, up: 5.5, side: 10.5, ahead: 0, fov: 40, roll: 0 },     // high orbit from the other side
    { p: 0.86, back: 9, up: 2.8, side: 0, ahead: 40, fov: 48, roll: 0 },        // behind, down the last straight into the city
    { p: 1.0, back: 17, up: 5.5, side: -3.5, ahead: 120, fov: 40, roll: 0 },    // pull back: car small, sun large
  ];
  const KEYS = ['back', 'up', 'side', 'ahead', 'fov', 'roll'], shot = {};
  function shotAt(p) { let i = 0; while (i < SHOTS.length - 2 && p > SHOTS[i + 1].p) i++; const a = SHOTS[i], b = SHOTS[i + 1], k = sm(a.p, b.p, p); for (const key of KEYS) shot[key] = a[key] + (b[key] - a[key]) * k; return shot; }

  const F = { P: new THREE.Vector3(), T: new THREE.Vector3(), B: new THREE.Vector3(), N: new THREE.Vector3() }, basis = new THREE.Matrix4(), camPos = new THREE.Vector3(), look = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), camUp = new THREE.Vector3(), clock = new THREE.Clock();
  let P = 0, shown = 0, active = true, mx = 0, my = 0, smx = 0, smy = 0, boost = 0, W = 1, H = 1, steer = false, lane = 0, laneV = 0, prevT = 0.03, speed = 0;
  function size() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.max(0.001, Math.min(clock.getDelta(), 0.05)), now = clock.elapsedTime;
    if (!active) return;
    shown += (P - shown) * Math.min(1, dt * 5); smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06; boost = Math.max(0, boost - dt * 1.1);
    const p = shown, t = 0.03 + p * 0.93 + boost * 0.006; frameAt(t, F);
    speed += (Math.min(1, Math.abs(t - prevT) / dt * 9) - speed) * Math.min(1, dt * 6);
    // steering: the pointer picks the lane; with no pointer (touch) the car heads for the next coin by itself
    let want = clamp(mx * 1.5, -1, 1) * LANE; if (!steer) { want = 0; for (const c of coins) if (!c.got && c.t > t - 0.004) { want = c.lane; break; } }
    const l0 = lane; lane += (want - lane) * Math.min(1, dt * 4.5); laneV += ((lane - l0) / dt - laneV) * Math.min(1, dt * 10);
    for (const c of coins) { if (!c.got && ((prevT <= c.t && t >= c.t) || (prevT >= c.t && t <= c.t) || Math.abs(t - c.t) < 0.0025) && Math.abs(lane - c.lane) < 0.8) { c.got = true; c.pop = 1; score++; burst.position.copy(c.g.position); burstT = 0; parent.postMessage({ museumJourneyScore: score, total: coins.length }, '*'); }
      if (c.got) { if (c.pop > 0) { c.pop = Math.max(0, c.pop - dt * 3.5); c.g.position.addScaledVector(UP, dt * 5); c.g.scale.setScalar(c.pop); c.g.visible = c.pop > 0; } } else { c.d.rotation.y = now * 2.6 + c.t * 40; c.d.position.y = Math.sin(now * 2 + c.t * 60) * 0.12; } }
    if (burstT < 1) { burstT += dt * 2.6; burst.scale.setScalar(2 + burstT * 12); burst.material.opacity = Math.max(0, 0.9 * (1 - burstT)); }
    prevT = t;
    basis.makeBasis(F.T, F.N, F.B); car.quaternion.setFromRotationMatrix(basis); car.position.copy(F.P).addScaledVector(F.N, 0.03).addScaledVector(F.B, lane);
    body.position.y = Math.sin(now * 9) * 0.01 * (0.4 + speed); body.rotation.set(clamp(laneV * 0.035, -0.09, 0.09), clamp(-laneV * 0.07, -0.2, 0.2), boost * 0.045);
    const dist = t * curve.getLength(); for (const w of car.wheels) w.rotation.z = -dist / 0.37;
    for (const f of car.flames) { f.visible = boost > 0.05; f.scale.set(1, 0.4 + boost * (0.9 + Math.sin(now * 60) * 0.25), 1); }
    for (const tr of car.trails) tr.material.opacity = clamp(speed * 0.55 + boost * 0.5, 0, 0.9);
    carLight.position.copy(car.position).addScaledVector(F.N, 3.2).addScaledVector(F.T, 1.5);
    const s = shotAt(p), wide = camera.aspect < 1 ? 1.45 : 1, onRoof = Math.abs(s.side) < 0.4 && s.up < 2 && Math.abs(s.back) < 1.5;
    camPos.copy(F.P).addScaledVector(F.T, -s.back * wide).addScaledVector(F.N, s.up * (onRoof ? 1 : wide) + smy * -0.6).addScaledVector(F.B, s.side * wide + smx * 1.1 + lane * (onRoof ? 1 : 0.35));
    if (camPos.y < -12) camPos.y = -12;
    look.copy(F.P).addScaledVector(F.T, s.ahead).addScaledVector(F.N, 0.7).addScaledVector(F.B, lane * (onRoof ? 1 : 0.6));
    camera.position.copy(camPos); camUp.copy(F.N).lerp(UP, onRoof ? 0.35 : 0.75).normalize(); camera.up.copy(camUp); camera.lookAt(look); camera.rotateZ(s.roll + laneV * 0.006);
    camera.fov = s.fov * (camera.aspect < 1 ? 1.3 : 1) + boost * 9 + speed * 3; camera.updateProjectionMatrix();
    sun.position.set(0, 150, -2300); sun.quaternion.copy(camera.quaternion); sunGlow.position.copy(sun.position);
    sky.position.copy(camera.position); for (const o of spinners) o.rotateY(dt * 0.6);
    for (let i = 0; i < rings.length; i++) rings[i].scale.setScalar(1 + Math.sin(now * 2.2 - i * 0.7) * 0.035);
    renderer.render(scene, camera);
  }
  addEventListener('message', (e) => { const d = e.data; if (!d || typeof d.museumJourney !== 'number') return; P = clamp(d.museumJourney, 0, 1); active = d.active !== false; if (typeof d.mx === 'number') { mx = d.mx; my = d.my; } if (d.steer) steer = true; if (d.boost) boost = 1; });
  frame(); parent.postMessage({ museumJourneyReady: true, total: coins.length }, '*');
} catch (err) {
  console.error(err);
  parent.postMessage({ museumJourneyFail: true }, '*');
}
})();
