// rooms.js — the walk-through museum. The building (lobby, three halls, two tunnels) is modelled and lit in Blender;
// its light is baked into museum/lightmap.jpg and the geometry is in museum/museum.json. The exhibits are the same
// procedural models as in the viewer, built here at LOW quality; clicking one opens it at HIGH quality.
(async function () {
'use strict';
const $ = (id) => document.getElementById(id);
{ const u = new URL(location.href); if (u.searchParams.get('q') !== 'low') { u.searchParams.set('q', 'low'); history.replaceState(null, '', u); } }
try {
  const { CATALOG } = await MUSEUM.load('lib/catalog.js');
  const { Q } = await MUSEUM.load('lib/quality.js');
  const { fillAO } = await MUSEUM.load('lib/kit/core.js');
  const THREE = MUSEUM.mod['three'];
  const { RoomEnvironment } = MUSEUM.mod['three/addons/environments/RoomEnvironment.js'];
  const getJSON = (url) => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('GET', url); x.onload = () => { try { res(JSON.parse(x.responseText)); } catch (e) { rej(e); } }; x.onerror = rej; x.send(); });
  const fade = $('fade'), bar = $('bar').firstElementChild; bar.style.width = '8%';
  const data = await getJSON('museum/museum.json'); const S = data.S, EYE = 1.6 * S;
  bar.style.width = '25%';

  const HALLS = [
    { id: 'L', name: 'Lobby', years: 'Welcome in', accent: '#f7a918', y0: -2, y1: 6.2, start: [0, 1.6] },
    { id: 'A', name: 'The Beige Age', years: '1977 — 1989', accent: '#f7a918', y0: 6.2, y1: 22.5, start: [0, 7.6], hemi: [0xfff0dc, 0x8a6f5a, 1.15], key: [0xffe2c0, 1.7] },
    { id: 'B', name: 'The Arcade', years: '1990 — 1999', accent: '#ff4fa8', y0: 22.5, y1: 40.0, start: [0, 25.8], hemi: [0x9a8cff, 0x2a1f4a, 0.75], key: [0xffb0e0, 1.25] },
    { id: 'C', name: 'Pocket', years: '2000 — today', accent: '#3fd8ff', y0: 40.0, y1: 60, start: [0, 42.5], hemi: [0xffffff, 0xbfb8ac, 1.25], key: [0xfff6ea, 1.5] },
  ];
  HALLS[0].hemi = HALLS[1].hemi; HALLS[0].key = HALLS[1].key;
  // where a visitor may walk (metres, Blender x/y): rooms, doorways and tunnels
  // doorways and tunnels reach well into the rooms on both sides, so there is never a gap between two walkable areas
  const WALK = [[-4, 0, 4, 6], [-1.2, -1.4, 1.2, 0.9], [-1.45, 5.2, 1.45, 7.2], [-8, 6.35, 8, 20.35], [-1.35, 19.5, 1.35, 25.5], [-9, 24.65, 9, 38.65], [-1.35, 37.8, 1.35, 42.5], [-8, 41.65, 8, 55.65]];
  const BLOCKS = data.blocks, RAD = 0.36;
  const free = (x, y) => { let ok = false; for (const a of WALK) if (x > a[0] + RAD && x < a[2] - RAD && y > a[1] + RAD * (a[3] - a[1] < 1.5 ? -1 : 1) && y < a[3] - RAD * (a[3] - a[1] < 1.5 ? -1 : 1)) { ok = true; break; }
    if (!ok) { // doorways and tunnels are narrow: only shrink them sideways
      for (const a of WALK) if (a[2] - a[0] < 3.2 && x > a[0] + RAD * 0.6 && x < a[2] - RAD * 0.6 && y >= a[1] && y <= a[3]) { ok = true; break; } }
    if (!ok) return false; for (const b of BLOCKS) if (x > b[0] - RAD && x < b[2] + RAD && y > b[1] - RAD && y < b[3] + RAD) return false; return true; };

  const canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.dpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0808);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(62, 1, 0.4, 900);
  function size() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 76 : 62; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  const P3 = (x, y, z) => new THREE.Vector3(x * S, z * S, -y * S);   // Blender metres (x, y, z-up) to this scene
  const facing = (fx, fy) => Math.atan2(fx, -fy);

  /* ---------- surface textures: fine detail that the baked light is multiplied with ---------- */
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } return t; };
  const grain = (g, w, h, n, lo, hi, sz) => { for (let i = 0; i < n; i++) { const v = lo + rnd() * (hi - lo) | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * w, rnd() * h, sz ? sz * (0.5 + rnd()) : 1, sz ? sz * (0.5 + rnd()) : 1); } };
  const TEX = {
    flat: tex(4, 4, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); }),
    plaster: tex(256, 256, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); grain(g, w, h, 2600, 236, 252, 3); }, true),
    carpet: tex(256, 256, (g, w, h) => { g.fillStyle = '#ececec'; g.fillRect(0, 0, w, h); grain(g, w, h, 16000, 205, 255, 1.4); }, true),
    wood: tex(256, 256, (g, w, h) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { const v = 205 + rnd() * 50 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 2, h); } }, true),
    panel: tex(128, 128, (g, w, h) => { g.fillStyle = '#eee'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); }, true),
    herring: tex(512, 512, (g, w, h) => { g.fillStyle = '#6b4a30'; g.fillRect(0, 0, w, h); const pw = 32, pl = 128; // basket-weave parquet
      for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) { const vert = (bx + by) % 2; for (let k = 0; k < 4; k++) { const t = 0.86 + rnd() * 0.28, r = 196 * t | 0, gg = 148 * t | 0, b = 100 * t | 0; g.fillStyle = `rgb(${r},${gg},${b})`;
        if (vert) g.fillRect(bx * pl + k * pw + 1, by * pl + 1, pw - 2, pl - 2); else g.fillRect(bx * pl + 1, by * pl + k * pw + 1, pl - 2, pw - 2);
        g.fillStyle = 'rgba(60,35,15,.12)'; for (let s = 0; s < 5; s++) { if (vert) g.fillRect(bx * pl + k * pw + 3 + rnd() * (pw - 6), by * pl + 2, 1, pl - 4); else g.fillRect(bx * pl + 2, by * pl + k * pw + 3 + rnd() * (pw - 6), pl - 4, 1); } } } }, true),
    terrazzo: tex(512, 512, (g, w, h) => { g.fillStyle = '#ded8cd'; g.fillRect(0, 0, w, h); const cs = ['#b9aea0', '#f4efe6', '#8f8a86', '#d8a27a', '#7f9aa8', '#c7b9a6', '#5a5560'];
      for (let i = 0; i < 1500; i++) { g.fillStyle = cs[rnd() * cs.length | 0]; g.beginPath(); const x = rnd() * w, y = rnd() * h, r = 1.5 + rnd() * 5; g.moveTo(x + r, y); for (let k = 1; k < 6; k++) { const a = k * 1.05, rr = r * (0.6 + rnd() * 0.5); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } }, true),
  };
  const lmLoaded = new Promise((res, rej) => new THREE.TextureLoader().load('museum/lightmap.jpg', res, undefined, rej));
  const lm = await lmLoaded; lm.colorSpace = THREE.SRGBColorSpace; lm.anisotropy = 4; bar.style.width = '45%';
  const GAIN = 1.5;
  const baked = (map, tint) => new THREE.ShaderMaterial({ uniforms: { map: { value: map }, lm: { value: lm }, tint: { value: new THREE.Color(tint) }, gain: { value: GAIN } },
    vertexShader: 'attribute vec2 uvl; varying vec2 vA; varying vec2 vL; void main(){ vA = uv; vL = uvl; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; uniform sampler2D lm; uniform vec3 tint; uniform float gain; varying vec2 vA; varying vec2 vL;\nvoid main(){ vec3 a = texture2D(map, vA).rgb * tint; vec3 l = texture2D(lm, vL).rgb; gl_FragColor = vec4(a * l * gain, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', toneMapped: false });
  const world = new THREE.Group(); scene.add(world);
  for (const name in data.groups) {
    const g = data.groups[name], m = data.mats[name], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); geo.setAttribute('uvl', new THREE.Float32BufferAttribute(g.uv1, 2)); geo.setIndex(g.idx);
    let mat;
    if (m.emit) { const c = new THREE.Color(m.color); if (/^scr/.test(name)) c.multiplyScalar(0.55); mat = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); }
    else if (m.tex === 'herring' || m.tex === 'terrazzo') mat = baked(TEX[m.tex], m.tex === 'terrazzo' ? '#ffffff' : '#fff6ea');
    else mat = baked(TEX[m.tex] || TEX.flat, m.color);
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; world.add(mesh);
  }
  // soft halos on the coloured tubes of the arcade and the tunnels, where bare colour would look flat
  const glowT = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.3)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const halo = (color, size, p, opacity) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.scale.set(size, size, 1); sp.position.copy(p); scene.add(sp); return sp; };

  /* ---------- lettering on the walls ---------- */
  for (const s of data.signs) {
    const W = 1024, H = Math.max(32, Math.round(1024 * s.h / s.w)), fam = s.font === 'mono' ? 'PixelMono, monospace' : 'PixelBold, monospace';
    const t = tex(W, H, (g) => { g.clearRect(0, 0, W, H); let px = H * s.size; g.font = `${s.font === 'mono' ? 400 : 700} ${px}px ${fam}`; const mw = g.measureText(s.text).width; if (mw > W * 0.96) { px *= W * 0.96 / mw; g.font = `${s.font === 'mono' ? 400 : 700} ${px}px ${fam}`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = s.color; if (s.glow) { g.shadowColor = s.color; g.shadowBlur = H * 0.22; g.fillText(s.text, W / 2, H / 2); g.shadowBlur = H * 0.08; g.fillStyle = '#fff'; g.globalAlpha = 0.75; } g.fillText(s.text, W / 2, H / 2); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w * S * (s.glow ? 1.0 : 1), s.h * S), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: !s.glow, depthWrite: false }));
    m.position.copy(P3(s.x + s.fx * 0.02, s.y + s.fy * 0.02, s.z)); m.rotation.y = facing(s.fx, s.fy); m.renderOrder = 2; scene.add(m);
  }
  /* ---------- little pictures for the arcade and telly screens (still images: nothing blinks) ---------- */
  const PX = (g, s, pts, col) => { g.fillStyle = col; for (const [x, y, w, h] of pts) g.fillRect(x * s, y * s, (w || 1) * s, (h || 1) * s); };
  const ART = [
    (g) => { g.fillStyle = '#05061a'; g.fillRect(0, 0, 64, 48); for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) PX(g, 1, [[8 + c * 7, 6 + r * 7, 5, 3], [9 + c * 7, 5 + r * 7, 3, 1], [8 + c * 7, 9 + r * 7, 1, 1], [12 + c * 7, 9 + r * 7, 1, 1]], ['#5cff8a', '#3fd8ff', '#ff4fa8'][r]); PX(g, 1, [[28, 42, 9, 2], [31, 40, 3, 2], [32, 30, 1, 4]], '#fff'); },
    (g) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 64, 48); PX(g, 1, [[4, 14, 2, 12], [58, 24, 2, 12], [38, 20, 2, 2]], '#fff'); for (let y = 2; y < 48; y += 6) PX(g, 1, [[31, y, 1, 3]], '#888'); g.fillStyle = '#fff'; g.font = '700 9px monospace'; g.fillText('3', 20, 11); g.fillText('7', 40, 11); },
    (g) => { g.fillStyle = '#0b0f24'; g.fillRect(0, 0, 64, 48); g.fillStyle = '#1c2348'; g.fillRect(20, 2, 24, 44); const cs = ['#3fd8ff', '#ffb040', '#ff4fa8', '#5cff8a', '#9a5cff', '#ff5040']; const rows = ['..XX....', 'XXXX.XX.', 'XX.XXXXX', 'XXXXXX.X', 'XXXXXXXX']; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') PX(g, 3, [[20 / 3 + x, 31 / 3 + y]], cs[(x * 3 + y * 5) % 6]); })); PX(g, 3, [[9, 3], [10, 3], [10, 4], [11, 4]], '#ffb040'); },
    (g) => { g.fillStyle = '#9db36a'; g.fillRect(0, 0, 64, 48); PX(g, 2, [[5, 6, 9, 1], [13, 6, 1, 7], [13, 12, 9, 1], [21, 12, 1, 6], [14, 17, 8, 1]], '#28351c'); PX(g, 2, [[26, 8]], '#28351c'); g.strokeStyle = '#28351c'; g.strokeRect(2.5, 2.5, 59, 43); },
    (g) => { g.fillStyle = '#05061a'; g.fillRect(0, 0, 64, 48); g.strokeStyle = '#3f6fd1'; g.lineWidth = 2; for (const [x, y, w, h] of [[4, 4, 56, 40], [12, 12, 16, 8], [36, 12, 16, 8], [12, 28, 16, 8], [36, 28, 16, 8]]) g.strokeRect(x, y, w, h); for (let x = 8; x < 58; x += 5) PX(g, 1, [[x, 8], [x, 24], [x, 40]], '#ffd98a'); PX(g, 1, [[30, 22, 5, 5]], '#ffd23a'); PX(g, 1, [[48, 22, 5, 5]], '#ff5040'); },
    (g) => { const r = g.createLinearGradient(0, 0, 0, 24); r.addColorStop(0, '#2a1650'); r.addColorStop(1, '#f9a257'); g.fillStyle = r; g.fillRect(0, 0, 64, 24); g.fillStyle = '#1a1030'; g.fillRect(0, 24, 64, 24); g.fillStyle = '#3a3050'; g.beginPath(); g.moveTo(30, 24); g.lineTo(34, 24); g.lineTo(60, 48); g.lineTo(4, 48); g.fill(); PX(g, 1, [[31.5, 27, 1, 3], [31, 34, 2, 5], [30.5, 43, 3, 5]], '#fff'); PX(g, 1, [[36, 36, 10, 5], [38, 33, 6, 3]], '#ff4fa8'); g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(32, 22, 8, Math.PI, 0); g.fill(); },
  ].map((d) => { const t = tex(64, 48, (g) => d(g)); t.magFilter = THREE.NearestFilter; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); });
  for (const s of data.screens) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w * S, s.h * S), ART[s.kind]); m.position.copy(P3(s.x + s.fx * 0.006, s.y + s.fy * 0.006, s.z)); m.rotation.y = facing(s.fx, s.fy); scene.add(m); }
  for (const [x, y, z, c, sz] of [[0, 21.2, 1.6, 0xf08a2a, 46], [0, 23.6, 1.6, 0x2f6f9f, 46], [0, 39.3, 1.6, 0xe5512a, 46], [0, 41.0, 1.6, 0x7fb2c8, 46]]) halo(c, sz, P3(x, y, z), 0.22);

  /* ---------- light for the exhibits themselves (the building needs none: its light is baked) ---------- */
  const hemi = new THREE.HemisphereLight(0xfff0dc, 0x8a6f5a, 1.15); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe2c0, 1.7); key.position.set(0.3, 1, 0.4); scene.add(key);
  const cA = new THREE.Color(), cB = new THREE.Color();
  function hallAt(y) { for (let i = 0; i < HALLS.length; i++) if (y < HALLS[i].y1) return i; return HALLS.length - 1; }

  /* ---------- exhibits ---------- */
  const SPOTS = data.spots, exhibits = [], proxies = [], loader = new THREE.TextureLoader();
  const plaque = (m) => { const t = tex(512, 160, (g) => { g.fillStyle = '#1a110c'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#f7a918'; g.font = '700 54px PixelBold, monospace'; g.fillText(m.year, 24, 66); g.fillStyle = '#e9d1b2'; g.font = (m.name.length > 26 ? 26 : 34) + 'px PixelMono, monospace'; g.fillText(m.name.length > 34 ? m.name.slice(0, 33) + '…' : m.name, 24, 122); });
    return new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.31), new THREE.MeshBasicMaterial({ map: t })); };
  const clock = new THREE.Clock();
  async function place(i) {
    const sp = SPOTS[i], meta = CATALOG[i]; if (!meta || !sp) return;
    const mod = await MUSEUM.load('lib/exhibits/' + meta.id + '.js'), ex = mod.default(); fillAO(ex.group);
    if (ex.lid) ex.lid.obj.rotation.x = ex.lid.open;
    const slot = new THREE.Group(), bb = new THREE.Box3().setFromObject(ex.group), sz = bb.getSize(new THREE.Vector3()), ct = bb.getCenter(new THREE.Vector3());
    const niche = sp.x < -8.1, table = sp.hall === 'C' && Math.abs(sp.x) > 4, k = Math.min(1, (niche ? 13 : 8.8) / Math.max(sz.x, 0.01), 7.6 / Math.max(sz.z, 0.01), niche ? 16 / Math.max(sz.y, 0.01) : 9);
    ex.group.scale.setScalar(k); ex.group.position.set(-ct.x * k, 0.04 - bb.min.y * k, -ct.z * k); slot.add(ex.group);
    const front = niche ? 0.43 : table ? 0.61 : sp.hall === 'B' && sp.x !== 0 ? 0.49 : sp.hall === 'C' ? 0.51 : sp.hall === 'A' && Math.abs(sp.x) < 2 ? 0.51 : 0.535;
    const pq = plaque(meta); pq.position.set(0, -0.3 * S, front * S + 0.02); slot.add(pq);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(sz.x * k, 5) + 1.5, sz.y * k + 4.5, Math.max(sz.z * k, 5) + 1.5), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = sz.y * k / 2 - 1.2; hit.userData.n = exhibits.length; slot.add(hit); proxies.push(hit);
    slot.position.copy(P3(sp.x, sp.y, sp.z)); slot.rotation.y = facing(sp.fx, sp.fy); scene.add(slot);
    ex.powered = true; if (ex.onPower) ex.onPower(true); for (const s of ex.screens) s.setPower(true, clock.elapsedTime);
    exhibits.push({ ex, meta, slot, sp });
  }
  for (const f of data.frames) { const base = f.hall === 'A' ? 0 : f.hall === 'B' ? 10 : 20, meta = CATALOG[base + f.n]; if (!meta) continue;
    loader.load('img/thumbs/' + meta.id + '.jpg', (tx) => { tx.colorSpace = THREE.SRGBColorSpace; const iw = tx.image.width || 4, ih = tx.image.height || 3, fw = f.w * S, fh = fw * ih / iw;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.8, fh + 0.8, 0.3), new THREE.MeshBasicMaterial({ color: 0x1a110c })), pic = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshBasicMaterial({ map: tx, color: 0xd8d0c4 }));
      fr.position.copy(P3(f.x + f.fx * 0.016, f.y + f.fy * 0.016, f.z)); fr.rotation.y = facing(f.fx, f.fy); pic.position.copy(P3(f.x + f.fx * 0.034, f.y + f.fy * 0.034, f.z)); pic.rotation.y = fr.rotation.y; scene.add(fr, pic); }, undefined, () => {}); }

  /* ---------- on the walls: photos from the real museum under picture lights, and short wall texts ---------- */
  const barM = new THREE.MeshBasicMaterial({ color: 0xffe6b8, toneMapped: false }), frameM = new THREE.MeshBasicMaterial({ color: 0x1a110c }), mountM = new THREE.MeshBasicMaterial({ color: 0xe9e2d4 });
  const washT = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 0, 0, 32, 0, 60); r.addColorStop(0, 'rgba(255,225,170,.75)'); r.addColorStop(1, 'rgba(255,225,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  function hang(file, x, y, z, fx, fy, w, ratio) {
    const g = new THREE.Group(), fw = w * S, fh = fw / (ratio || 1.5);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(fw + 1.3, fh + 1.3, 0.28), frameM), mt = new THREE.Mesh(new THREE.PlaneGeometry(fw + 0.9, fh + 0.9), mountM); mt.position.z = 0.15;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshBasicMaterial({ color: 0x3a3340 })); pic.position.z = 0.17;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.55, 0.14, 0.5), barM); bar.position.set(0, fh / 2 + 1.5, 0.5);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(fw * 1.5, fh * 1.25), new THREE.MeshBasicMaterial({ map: washT, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); wash.position.set(0, fh / 2 + 1.4 - fh * 0.62, 0.19); wash.renderOrder = 3;
    g.add(fr, mt, pic, bar, wash); g.position.copy(P3(x + fx * 0.02, y + fy * 0.02, z)); g.rotation.y = facing(fx, fy); scene.add(g);
    loader.load('../api/media/file/' + file + '.webp', (tx) => { tx.colorSpace = THREE.SRGBColorSpace; const a = tx.image.width / tx.image.height, want = ratio || 1.5; if (a > want) { tx.repeat.x = want / a; tx.offset.x = (1 - tx.repeat.x) / 2; } else { tx.repeat.y = a / want; tx.offset.y = (1 - tx.repeat.y) / 2; } tx.anisotropy = renderer.capabilities.getMaxAnisotropy(); pic.material.map = tx; pic.material.color.set(0xf2ece2); pic.material.needsUpdate = true; }, undefined, () => {});
  }
  function wallText(head, lines, x, y, z, fx, fy, w, dark) {
    const W = 768, H = 150 + lines.length * 62, t = tex(W, H, (g) => { g.clearRect(0, 0, W, H); g.fillStyle = dark ? '#f3ead8' : '#261b16'; g.font = '700 64px PixelBold, sans-serif'; g.fillText(head, 8, 70); g.fillStyle = '#f7a918'; g.fillRect(8, 96, 120, 8); g.fillStyle = dark ? 'rgba(243,234,216,.85)' : 'rgba(38,27,22,.85)'; g.font = '38px SigmaSans, system-ui, sans-serif'; lines.forEach((l, i) => g.fillText(l, 8, 170 + i * 62)); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * S, w * S * H / W), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.copy(P3(x + fx * 0.02, y + fy * 0.02, z)); m.rotation.y = facing(fx, fy); m.renderOrder = 2; scene.add(m);
  }
  // lobby: a salon hang on the right wall, a welcome by the doorway
  [['4Q4A0457', 1.0, 2.25, 1.25], ['4Q4A0470', 2.45, 2.45, 1.0], ['4Q4A0495', 3.65, 2.15, 1.15], ['4Q4A0507', 2.45, 1.45, 1.0], ['4Q4A0518', 4.95, 2.3, 1.1]].forEach(([f, y, z, w]) => hang(f, 3.98, y, z, -1, 0, w));
  wallText('Welcome', ['29 machines that changed', 'how we work, play and talk.', 'Walk in. Touch everything.'], -2.75, 5.99, 1.75, 0, -1, 1.9, false);
  // first hall: big photographs either side of both doorways, and what the room is about
  hang('4Q4A0533', -5.2, 6.36, 2.2, 0, 1, 2.3); hang('4Q4A0541', 5.2, 6.36, 2.2, 0, 1, 2.3); hang('4Q4A0553', -5.0, 20.34, 2.2, 0, -1, 2.4); hang('4Q4A0563', 3.3, 20.34, 2.3, 0, -1, 1.6);
  wallText('The beige age', ['Computers arrive on desks,', 'heavy, loud and very beige.', 'A megabyte is a luxury.'], -2.6, 6.36, 2.3, 0, 1, 1.9, true);
  wallText('1977 — 1989', ['Ten machines, from pocket', 'calculators to the IBM PS/2.'], 2.6, 6.36, 2.45, 0, 1, 1.9, true);
  // last hall: photographs between the banners
  hang('4Q4A0499', -7.98, 43.6, 2.3, 1, 0, 1.9); hang('4Q4A0508', 7.98, 43.6, 2.3, -1, 0, 1.9); hang('4Q4A0525', -7.98, 53.4, 2.3, 1, 0, 1.9); hang('4Q4A0540', 7.98, 53.4, 2.3, -1, 0, 1.9);

  /* ---------- more to look at: lobby lighting, glass cases, track lights, and other visitors ---------- */
  const coneM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  halo(0xffb040, 70, P3(0, 5.9, 3.22), 0.28); halo(0xff4fa8, 34, P3(-3.8, 3.4, 2.2), 0.3);
  for (const x of [-2.2, 0, 2.2]) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.5 * S, 2.7 * S, 28, 1, true), coneM(0xffd9a0, 0.055)); c.position.copy(P3(x, 3.0, 1.35)); scene.add(c); halo(0xffd9a0, 16, P3(x, 3.0, 2.7), 0.6); }
  for (const [x0, y0, x1, y1] of [[-3.97, 0.05, -3.97, 5.95], [3.97, 0.05, 3.97, 5.95]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, (y1 - y0) * S), new THREE.MeshBasicMaterial({ color: 0xffc870, toneMapped: false })); b.position.copy(P3(x0, (y0 + y1) / 2, 3.42)); scene.add(b);
    const w = new THREE.Mesh(new THREE.PlaneGeometry((y1 - y0) * S, 1.6 * S), new THREE.MeshBasicMaterial({ map: washT, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); w.position.copy(P3(x0 + (x0 < 0 ? 0.03 : -0.03), (y0 + y1) / 2, 2.62)); w.rotation.y = facing(x0 < 0 ? 1 : -1, 0); w.renderOrder = 3; scene.add(w); }
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.1, metalness: 1, roughness: 0.04, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }), edgeM = new THREE.LineBasicMaterial({ color: 0xc9973a });
  const lampM = new THREE.MeshBasicMaterial({ color: 0x0f0d12 }), HALLH = { A: 5.2, B: 4.4, C: 6.0 };
  SPOTS.forEach((sp) => { const niche = sp.x < -8.1, centre = Math.abs(sp.x) < 2 && (sp.hall === 'A' || sp.hall === 'C');
    if (centre) { const gb = new THREE.BoxGeometry(0.96 * S, 0.8 * S, 0.96 * S), g = new THREE.Mesh(gb, glassM); g.position.copy(P3(sp.x, sp.y, sp.z + 0.41)); g.renderOrder = 4; scene.add(g); const e = new THREE.LineSegments(new THREE.EdgesGeometry(gb), edgeM); e.position.copy(g.position); scene.add(e); }
    if (!niche) { const H = HALLH[sp.hall] - 0.3, lx = sp.x + sp.fx * 1.3, ly = sp.y + sp.fy * 1.3, a = P3(lx, ly, H), b = P3(sp.x, sp.y, sp.z + 0.2), d = b.clone().sub(a), L = d.length();
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 1.9, 12), lampM); head.position.copy(a); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()); scene.add(head);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3 * S, 6), lampM); stem.position.copy(P3(lx, ly, H + 0.15)); scene.add(stem);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62 * S, L, 20, 1, true), coneM(sp.hall === 'B' ? 0xd8d0ff : 0xffe2b8, sp.hall === 'C' ? 0.022 : 0.04)); cone.geometry.translate(0, -L / 2, 0); cone.position.copy(a); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()); cone.renderOrder = 5; scene.add(cone); } });
  // staffage: quiet low-poly figures standing at the exhibits, looking at them. They have no skeleton; a slow sway and
  // breathing is done on the mesh itself, stronger towards the head, so nobody stands frozen.
  const visitors = [], swayU = { value: 0 };
  getJSON('museum/staffage.json').then((people) => {
    const PL = [ // figure, x, y, what they look at (x, y), tone
      ['42', -3.35, 1.75, 0.5, 3.2, 0], ['25', 2.9, 1.9, 3.98, 1.9, 0],
      ['50', -6.9, 11.6, -8.4, 11.6, 1], ['04', -6.75, 17.2, -8.4, 17.6, 1], ['11', 3.95, 9.75, 5.4, 9.2, 1], ['52', 3.85, 8.75, 5.4, 9.2, 1], ['36', 0.4, 10.1, 0, 12.0, 1], ['80', -2.75, 15.95, -1.2, 14.0, 1],
      ['67', -3.2, 30.6, -4.6, 30.57, 2], ['99', 3.2, 34.9, 4.6, 34.9, 2], ['40', -7.0, 31.5, -8.2, 31.7, 2], ['92', 7.0, 29.3, 8.2, 29.35, 2], ['17', 1.5, 32.0, 0, 33.9, 2],
      ['59', 3.6, 46.0, 4.9, 46.0, 3], ['15', -3.6, 51.3, -4.9, 51.3, 3], ['01', 2.0, 51.5, 0.6, 49.7, 3]];
    const TONE = [0xd9cfbf, 0xd6ccbc, 0xb9b2d8, 0xe6e2da];
    PL.forEach(([id, x, y, tx, ty, tone], k) => { const d = people[id]; if (!d) return;
      const pos3 = new Float32Array(d.p.length); for (let n = 0; n < pos3.length; n++) pos3[n] = d.p[n] / 1000 * S;
      let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos3, 3)); geo.setIndex(d.i); geo = geo.toNonIndexed(); geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: TONE[tone], roughness: 0.92, metalness: 0, flatShading: true, envMapIntensity: 0.5 }), ph = k * 1.7, H = d.h * S;
      mat.onBeforeCompile = (sh) => { sh.uniforms.uT = swayU; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float hh = clamp(position.y / ${H.toFixed(2)}, 0.0, 1.0); float up = hh * hh;
        transformed.x += sin(uT * 0.9 + ${ph.toFixed(2)}) * ${(0.022 * S).toFixed(3)} * up; transformed.z += sin(uT * 0.6 + ${(ph * 1.3).toFixed(2)}) * ${(0.014 * S).toFixed(3)} * up;
        transformed.y += sin(uT * 1.5 + ${ph.toFixed(2)}) * ${(0.006 * S).toFixed(3)} * smoothstep(0.55, 0.8, hh);`); };
      const m = new THREE.Mesh(geo, mat); m.position.copy(P3(x, y, 0)); m.rotation.y = facing(tx - x, ty - y) + Math.PI; scene.add(m); // the scans face away from the centre of the pack they came in
      const sh = new THREE.Mesh(new THREE.CircleGeometry(0.36 * S, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.copy(P3(x, y, 0.012)); sh.renderOrder = 1; scene.add(sh);
      visitors.push({ m, x, y }); BLOCKS.push([x - 0.28, y - 0.28, x + 0.28, y + 0.28]); });
  }).catch(() => {});

  /* ---------- animated people: one rigged low-poly body, seven motion-capture loops (museum/actors.json) ---------- */
  const actors = [], qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const propM = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true }), glowM = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const prop = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.copy(P3(x, y, z)); scene.add(o); return o; };
  // the karaoke corner of the arcade: a small stage with a neon edge, a microphone, speakers and a lyrics screen
  { const SX = -5.9, SY = 25.4; prop(new THREE.BoxGeometry(2.7 * S, 0.22 * S, 1.3 * S), new THREE.MeshStandardMaterial({ color: 0x15122a, roughness: 0.5 }), SX, SY, 0.11); prop(new THREE.BoxGeometry(2.76 * S, 0.05 * S, 1.36 * S), glowM(0xff4fa8), SX, SY, 0.02);
    prop(new THREE.CylinderGeometry(0.1, 0.1, 1.3 * S, 8), propM(0x2a2838), SX - 0.5, SY + 0.42, 0.87); prop(new THREE.SphereGeometry(0.45, 12, 8), propM(0x8a8fa8), SX - 0.5, SY + 0.42, 1.55); prop(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 16), propM(0x2a2838), SX - 0.5, SY + 0.42, 0.235);
    for (const dx of [-1.75, 1.75]) { prop(new THREE.BoxGeometry(0.5 * S, 0.95 * S, 0.42 * S), propM(0x1a1826), SX + dx, SY - 0.2, 0.475); prop(new THREE.CircleGeometry(1.6, 20), glowM(0x3fd8ff), SX + dx, SY + 0.012, 0.62); prop(new THREE.CircleGeometry(0.9, 16), glowM(0xff4fa8), SX + dx, SY + 0.012, 0.25); }
    const lyr = tex(512, 288, (g, W, H) => { g.fillStyle = '#0b0f24'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff4fa8'; g.font = '700 54px PixelBold, sans-serif'; g.textAlign = 'center'; g.fillText('KARAOKE', W / 2, 70); g.font = '34px SigmaSans, sans-serif'; g.fillStyle = '#3fd8ff'; g.fillText('♪  never gonna unplug it  ♪', W / 2, 150); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillText('still works, still loud', W / 2, 205); g.fillStyle = '#ffb040'; g.fillRect(96, 240, 190, 8); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(286, 240, 130, 8); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.4 * S, 1.35 * S), new THREE.MeshBasicMaterial({ map: lyr, toneMapped: false })); scr.position.copy(P3(SX, 24.67, 2.25)); scr.rotation.y = facing(0, 1); scene.add(scr);
    halo(0xff4fa8, 46, P3(SX - 0.9, SY, 2.0), 0.22); halo(0x3fd8ff, 46, P3(SX + 0.9, SY, 2.0), 0.2); BLOCKS.push([SX - 1.35, 24.65, SX + 1.35, SY + 0.65]);
    prop(new THREE.BoxGeometry(0.46 * S, 0.44 * S, 0.46 * S), propM(0x3f8f8a), -3.35, 26.38, 0.22); prop(new THREE.CylinderGeometry(0.2 * S, 0.2 * S, 0.44 * S, 14), propM(0xd8603a), 7.3, 31.7, 0.22); } // a seat for the clapping listener, a stool at the arcade cabinet
  // a boxy dog in the lobby for someone to pet
  { const dm = propM(0xd9cfbf), DX = 2.1, DY = 4.55; prop(new THREE.BoxGeometry(0.2 * S, 0.22 * S, 0.5 * S), dm, DX, DY, 0.34); prop(new THREE.BoxGeometry(0.17 * S, 0.17 * S, 0.2 * S), dm, DX, DY - 0.32, 0.5); prop(new THREE.BoxGeometry(0.1 * S, 0.08 * S, 0.12 * S), dm, DX, DY - 0.45, 0.47);
    for (const [ax, ay] of [[-0.07, -0.18], [0.07, -0.18], [-0.07, 0.18], [0.07, 0.18]]) prop(new THREE.BoxGeometry(0.06 * S, 0.24 * S, 0.06 * S), dm, DX + ax, DY + ay, 0.12); prop(new THREE.BoxGeometry(0.04 * S, 0.16 * S, 0.04 * S), dm, DX, DY + 0.28, 0.5).rotation.x = -0.6; BLOCKS.push([DX - 0.2, DY - 0.5, DX + 0.2, DY + 0.35]); }
  getJSON('museum/actors.json').then((AD) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(AD.mesh.p, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(AD.mesh.si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(AD.mesh.sw, 4)); geo.setIndex(AD.mesh.i); geo.computeVertexNormals();
    const TONE = [0xd9cfbf, 0xd6ccbc, 0xb9b2d8, 0xe6e2da];
    function actor(anim, x, y, z, fx, fy, tone, size, path) { const A = AD.anims[anim]; if (!A) return;
      const bones = AD.bones.map((b) => { const bn = new THREE.Bone(); bn.position.fromArray(b.pos); bn.quaternion.fromArray(b.q); return bn; }); AD.bones.forEach((b, i) => { if (b.p >= 0) bones[b.p].add(bones[i]); });
      const mesh = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: TONE[tone], roughness: 0.92, flatShading: true, envMapIntensity: 0.5 })); mesh.add(bones[0]); mesh.scale.setScalar(0.01 * S * (size || 1)); mesh.position.copy(P3(x, y, z)); mesh.rotation.y = facing(fx, fy); mesh.frustumCulled = false; scene.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones));
      const sh = new THREE.Mesh(new THREE.CircleGeometry(0.38 * S, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.copy(P3(x, y, z + 0.012)); sh.renderOrder = 1; scene.add(sh);
      actors.push({ mesh, bones, A, x, y, z, t0: actors.length * 1.37, path, dir: 1, sh }); if (!path) BLOCKS.push([x - 0.3, y - 0.3, x + 0.3, y + 0.3]); }
    actor('Singing', -6.4, 25.45, 0.22, 0, 1, 2, 1); actor('Hip_Hop_Dancing', -5.1, 25.4, 0.22, 0, 1, 2, 0.97); actor('Sitting_Clap', -3.35, 26.38, 0.0, -1, -0.4, 2, 1); actor('Excited', -4.45, 26.75, 0, -0.6, -1, 2, 0.95);
    actor('Pilot_Flips_Switches', 7.3, 31.7, 0, 1, 0, 2, 1); actor('Petting_Animal', 2.1, 3.75, 0, 0, 1, 0, 0.98); actor('Female_Walk', -6, 7.55, 0, 1, 0, 1, 0.96, { x0: -6.2, x1: 6.2, y: 7.55, v: 1.05 });
  }).catch((e) => console.error(e));

  /* ---------- walking ---------- */
  const pos = new THREE.Vector2(0, 1.6), keys = {}; let yaw = 0, pitch = -0.04, walkT = 0, wheel = 0, goal = null, busy = true, cur = -1;
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 32), new THREE.MeshBasicMaterial({ color: 0xf7a918, toneMapped: false, transparent: true, opacity: 0.9, depthTest: false })); marker.rotation.x = -Math.PI / 2; marker.visible = false; marker.renderOrder = 6; scene.add(marker);
  const KEYMAP = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r', q: 'sl', e: 'sr' };
  addEventListener('keydown', (e) => { const k = KEYMAP[e.key.toLowerCase()]; if (k) { keys[k] = true; e.preventDefault(); } });
  addEventListener('keyup', (e) => { const k = KEYMAP[e.key.toLowerCase()]; if (k) keys[k] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  for (const b of $('pad').querySelectorAll('button')) { const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { keys[k] = true; b.setPointerCapture(e.pointerId); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { keys[k] = false; }); }
  canvas.addEventListener('wheel', (e) => { wheel += e.deltaY; e.preventDefault(); }, { passive: false });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function pick(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(proxies, false)[0]; return h && h.distance < 9 * S ? h.object : null; }
  const setGoal = (x, y) => { // nearest walkable point towards the click
    let gx = x, gy = y; for (let k = 0; k < 24 && !free(gx, gy); k++) { gx += (pos.x - gx) * 0.12; gy += (pos.y - gy) * 0.12; } if (!free(gx, gy)) return; goal = { x: gx, y: gy }; marker.position.copy(P3(gx, gy, 0.02)); marker.visible = true; };
  let drag = null, moved = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); drag = [e.clientX, e.clientY]; yaw += dx * 0.0042; pitch = Math.max(-0.6, Math.min(0.5, pitch + dy * 0.003)); $('tip').style.display = 'none'; return; }
    const h = pick(e), tip = $('tip');
    if (h) { const m = exhibits[h.userData.n].meta; tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = m.year; tip.append(b, ' ' + m.name); const i = document.createElement('i'); i.textContent = 'Click to open in full quality'; tip.append(i); tip.style.display = 'block'; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; canvas.style.cursor = 'pointer'; }
    else { tip.style.display = 'none'; canvas.style.cursor = 'grab'; }
  });
  canvas.addEventListener('pointerup', (e) => { const was = drag; drag = null; canvas.style.cursor = 'grab'; if (!was || moved > 6 || busy) return; const h = pick(e); if (h) return open(h.userData.n);
    const pt = ray.ray.intersectPlane(floorPlane, new THREE.Vector3()); if (!pt) return; const d = Math.hypot(pt.x / S - pos.x, -pt.z / S - pos.y); if (d > 30) return; setGoal(pt.x / S, -pt.z / S); });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  function open(n) {
    try { sessionStorage.setItem('museum.rooms', JSON.stringify({ x: pos.x, y: pos.y, yaw })); } catch (e) {}
    fade.classList.remove('done'); $('fadeTitle').textContent = exhibits[n].meta.name; $('fadeText').textContent = 'Loading the full-quality model…'; bar.style.width = '100%';
    setTimeout(() => { location.href = 'index.html?q=high#' + exhibits[n].meta.id; }, 350);
  }
  HALLS.slice(1).forEach((h, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = h.years; b.title = h.name; b.addEventListener('click', () => { pos.set(h.start[0], h.start[1]); yaw = 0; pitch = -0.04; goal = null; marker.visible = false; }); $('dots').appendChild(b); });

  /* ---------- map of the whole museum: the street is at the bottom; click it to walk there ---------- */
  const map = $('map'), mg = map.getContext('2d'), MX0 = -9.8, MX1 = 9.8, MY0 = -1.6, MY1 = 56.4, MS = Math.min(map.width / (MX1 - MX0), map.height / (MY1 - MY0));
  const mx = (x) => (x - MX0) * MS + (map.width - (MX1 - MX0) * MS) / 2, my = (y) => map.height - (y - MY0) * MS;
  function drawMap() {
    mg.clearRect(0, 0, map.width, map.height); mg.fillStyle = 'rgba(20,14,26,.86)'; mg.fillRect(0, 0, map.width, map.height);
    WALK.forEach((a, i) => { mg.fillStyle = i === 5 ? '#3a2f6a' : i === 7 ? '#d9d2c6' : (a[2] - a[0] < 3.2 ? '#6a5a50' : '#c9a57a'); if (a[2] - a[0] < 3.2 && i !== 1) mg.globalCompositeOperation = 'destination-over'; else mg.globalCompositeOperation = 'source-over'; mg.fillRect(mx(a[0]), my(a[3]), (a[2] - a[0]) * MS, (a[3] - a[1]) * MS); });
    mg.globalCompositeOperation = 'source-over'; mg.fillStyle = 'rgba(20,14,26,.55)'; for (const b of BLOCKS) mg.fillRect(mx(b[0]), my(b[3]), Math.max(1, (b[2] - b[0]) * MS), Math.max(1, (b[3] - b[1]) * MS));
    for (const s of SPOTS) { mg.fillStyle = s.hall === 'A' ? '#e84e19' : s.hall === 'B' ? '#ff4fa8' : '#1d6fa8'; mg.fillRect(mx(s.x) - 2, my(s.y) - 2, 4, 4); }
    if (goal) { mg.strokeStyle = '#f7a918'; mg.lineWidth = 2; mg.beginPath(); mg.arc(mx(goal.x), my(goal.y), 4, 0, 7); mg.stroke(); }
    mg.save(); mg.translate(mx(pos.x), my(pos.y)); mg.rotate(yaw);
    mg.fillStyle = 'rgba(255,240,200,.3)'; mg.beginPath(); mg.moveTo(0, 0); mg.lineTo(-13, -24); mg.lineTo(13, -24); mg.closePath(); mg.fill();
    mg.fillStyle = '#fff'; mg.strokeStyle = '#14101a'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(0, -7); mg.lineTo(5.5, 6); mg.lineTo(0, 3); mg.lineTo(-5.5, 6); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
  }
  map.addEventListener('click', (e) => { if (busy) return; const rc = map.getBoundingClientRect(), px = (e.clientX - rc.left) / rc.width * map.width, py = (e.clientY - rc.top) / rc.height * map.height;
    const x = (px - (map.width - (MX1 - MX0) * MS) / 2) / MS + MX0, y = (map.height - py) / MS + MY0; goal = null; let bx = x, by = y, ok = free(x, y);
    if (!ok) { let bd = 1e9; for (let a = 0; a < 16; a++) for (const r of [0.5, 1, 1.6, 2.4]) { const tx = x + Math.cos(a * Math.PI / 8) * r, ty = y + Math.sin(a * Math.PI / 8) * r; if (free(tx, ty) && r < bd) { bd = r; bx = tx; by = ty; ok = true; } } }
    if (ok) { route = pathTo(bx, by); goal = route.shift() || null; if (goal) { marker.position.copy(P3(bx, by, 0.02)); marker.visible = true; } } });
  // a route through the doorways for far-away targets (map clicks): via the centre line of each doorway in between
  const GATES = [6.2, 20.35, 24.65, 38.65, 41.65]; let route = [];
  function pathTo(x, y) { const pts = [], a = Math.min(pos.y, y), b = Math.max(pos.y, y), gs = GATES.filter((g) => g > a && g < b); if (pos.y > y) gs.reverse();
    for (const g of gs) { const d = pos.y < y ? 1 : -1; pts.push({ x: 0, y: g - d * 0.9 }, { x: 0, y: g + d * 0.9 }); } pts.push({ x, y }); return pts; }

  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.1), now = clock.elapsedTime; // on a slow machine steps get longer, not slower
    if (!busy) {
      const turn = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); yaw += turn * 1.9 * dt;
      let fwd = (keys.f ? 1 : 0) - (keys.b ? 1 : 0), strafe = (keys.sr ? 1 : 0) - (keys.sl ? 1 : 0);
      if (wheel) { const w = Math.max(-240, Math.min(240, wheel)); fwd -= w / 120 * 2.2; wheel = 0; }
      const sp = 2.6 * dt; let dx = Math.sin(yaw) * fwd * sp + Math.cos(yaw) * strafe * sp, dy = Math.cos(yaw) * fwd * sp - Math.sin(yaw) * strafe * sp;
      if (goal) { if (fwd || strafe || turn) { goal = null; route = []; marker.visible = false; } else { const gx = goal.x - pos.x, gy = goal.y - pos.y, gd = Math.hypot(gx, gy);
        if (gd < 0.12) { goal = route.shift() || null; if (!goal) marker.visible = false; } else { const st = Math.min(gd, 3.0 * dt); dx = gx / gd * st; dy = gy / gd * st; let da = Math.atan2(gx, gy) - yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); yaw += da * Math.min(1, dt * 4); pitch += (-0.04 - pitch) * Math.min(1, dt * 2); } } }
      let movedNow = false;
      const stuck = !free(pos.x, pos.y); // never trap the visitor: from a blocked spot every step is allowed until they are out
      if (dx && (stuck || free(pos.x + dx, pos.y))) { pos.x += dx; movedNow = true; }
      if (dy && (stuck || free(pos.x, pos.y + dy))) { pos.y += dy; movedNow = true; }
      else if (dy && Math.abs(pos.x) < 4.5 && GATES.some((g) => Math.abs(pos.y + Math.sign(dy) * 0.6 - g) < 1.5)) { // heading for a doorway but a little off-centre: slide into it
        const sx = -Math.sign(pos.x) * Math.min(Math.abs(pos.x), Math.abs(dy) * 1.4); if (sx && free(pos.x + sx, pos.y)) { pos.x += sx; movedNow = true; } }
      if (movedNow) walkT += dt; else if (goal && (dx || dy)) { goal = route.shift() || null; if (!goal) marker.visible = false; }
      if (pos.y < -0.95) { busy = true; location.href = '../index.html#door'; }
      const hi = hallAt(pos.y), H = HALLS[hi];
      if (hi !== cur) { cur = hi; $('roomName').textContent = H.name; $('roomYears').textContent = H.years; [...$('dots').children].forEach((b, k) => b.setAttribute('aria-current', String(k === hi - 1))); }
      const kk = Math.min(1, dt * 2.5); hemi.color.lerp(cA.set(H.hemi[0]), kk); hemi.groundColor.lerp(cB.set(H.hemi[1]), kk); hemi.intensity += (H.hemi[2] - hemi.intensity) * kk; key.color.lerp(cA.set(H.key[0]), kk); key.intensity += (H.key[1] - key.intensity) * kk;
      for (const a of actors) { const near = Math.hypot(a.x - pos.x, a.y - pos.y) < 24; a.mesh.visible = a.sh.visible = near; if (!near) continue;
        const F = a.A.frames, tt = (now + a.t0) / a.A.dt, i0 = Math.floor(tt) % (F.length - 1), k = tt - Math.floor(tt), f0 = F[i0], f1 = F[i0 + 1];
        a.bones[0].position.set(f0[0] + (f1[0] - f0[0]) * k, f0[1] + (f1[1] - f0[1]) * k, f0[2] + (f1[2] - f0[2]) * k);
        for (let b = 0; b < a.bones.length; b++) { const o = 3 + b * 4; qa.set(f0[o], f0[o + 1], f0[o + 2], f0[o + 3]); qb.set(f1[o], f1[o + 1], f1[o + 2], f1[o + 3]); a.bones[b].quaternion.slerpQuaternions(qa, qb, k); }
        if (a.path) { a.x += a.dir * a.path.v * dt; if (a.x > a.path.x1) { a.x = a.path.x1; a.dir = -1; } else if (a.x < a.path.x0) { a.x = a.path.x0; a.dir = 1; } a.mesh.position.copy(P3(a.x, a.path.y, 0)); a.sh.position.copy(P3(a.x, a.path.y, 0.012)); a.mesh.rotation.y = facing(a.dir, 0); } }
      swayU.value = now; for (const v of visitors) v.m.visible = Math.hypot(v.x - pos.x, v.y - pos.y) < 26;
      for (const it of exhibits) { const d = Math.hypot(it.sp.x - pos.x, it.sp.y - pos.y); it.slot.visible = d < 24; if (d < 11) { if (it.ex.tick) it.ex.tick(now, dt); for (const s of it.ex.screens) s.update(now); } }
    }
    camera.position.set(pos.x * S, EYE + Math.sin(walkT * 9) * 0.14, -pos.y * S);
    camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, -yaw, 0);
    renderer.render(scene, camera); drawMap();
  }
  if (document.fonts && document.fonts.load) { try { await Promise.all([document.fonts.load('700 40px PixelBold'), document.fonts.load('30px PixelMono')]); } catch (e) {} }
  window.__museum = { free, pos };
  let start = null; try { start = JSON.parse(sessionStorage.getItem('museum.rooms') || 'null'); sessionStorage.removeItem('museum.rooms'); } catch (e) {}
  if (start && typeof start.x === 'number' && typeof start.y === 'number' && free(start.x, start.y)) { pos.set(start.x, start.y); yaw = start.yaw || 0; }
  // the hall the visitor stands in first, the others while they already walk
  const order = [...SPOTS.keys()].sort((a, b) => Math.abs(SPOTS[a].y - pos.y) - Math.abs(SPOTS[b].y - pos.y)), first = order.filter((i) => Math.abs(SPOTS[i].y - pos.y) < 16);
  $('fadeText').textContent = 'Setting up the exhibits…';
  for (let n = 0; n < first.length; n++) { await place(first[n]); bar.style.width = (45 + (n + 1) / first.length * 55) + '%'; await new Promise((r) => setTimeout(r, 0)); }
  try { await renderer.compileAsync(scene, camera); } catch (e) {}
  fade.classList.add('done'); busy = false; loop();
  for (const i of order) { if (first.includes(i)) continue; await place(i); await new Promise((r) => setTimeout(r, 30)); }
} catch (err) {
  console.error(err);
  $('fadeTitle').textContent = 'The museum could not open';
  $('fadeText').innerHTML = 'Your browser did not start the 3D scene. <a href="index.html">See all exhibits in the grid</a>.';
}
})();
