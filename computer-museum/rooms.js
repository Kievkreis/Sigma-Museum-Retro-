// rooms.js — the walk-through museum: three rooms, about ten exhibits each, built at LOW quality.
// Clicking an exhibit opens it in the single-exhibit viewer (index.html) at HIGH quality.
(async function () {
'use strict';
const $ = (id) => document.getElementById(id);
// quality is chosen once per page load (lib/quality.js reads ?q=): the rooms always run at low
{ const u = new URL(location.href); if (u.searchParams.get('q') !== 'low') { u.searchParams.set('q', 'low'); history.replaceState(null, '', u); } }
try {
  const { CATALOG } = await MUSEUM.load('lib/catalog.js');
  const { Q } = await MUSEUM.load('lib/quality.js');
  const { fillAO } = await MUSEUM.load('lib/kit/core.js');
  const THREE = MUSEUM.mod['three'];
  const { RoomEnvironment } = MUSEUM.mod['three/addons/environments/RoomEnvironment.js'];

  const ROOMS = [
    { name: 'Room 1', years: '1980s — 1992', accent: '#f7a918', from: 0, to: 10 },
    { name: 'Room 2', years: '1993 — 1999', accent: '#52ae32', from: 10, to: 20 },
    { name: 'Room 3', years: '1999 — 2006', accent: '#e84e19', from: 20, to: CATALOG.length },
  ];
  const RW = 64, RL = 104, RH = 30, PL = 7, EYE = 15, DOOR_W = 13, DOOR_H = 21, SIDE = 21, STEP = 18.5, FIRST = -14;
  const canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.dpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); const BG = 0x120b08;
  scene.background = new THREE.Color(BG); scene.fog = new THREE.Fog(BG, 60, 190);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(58, 1, 0.3, 400);
  function size() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 72 : 58; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);

  /* ---------- shared surfaces ---------- */
  const tex = (w, h, draw, opts = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); } if (opts.nearest) t.magFilter = THREE.NearestFilter; t.anisotropy = 4; return t; };
  const floorT = tex(128, 128, (g) => { g.fillStyle = '#2a211d'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4a3c33'; g.fillRect(0, 0, 128, 3); g.fillRect(0, 0, 3, 128); }, { repeat: [RW / 8, RL / 8] });
  const wallT = tex(64, 256, (g) => { g.fillStyle = '#3a2a22'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 2, 256); g.fillStyle = '#241812'; g.fillRect(0, 226, 64, 30); g.fillStyle = '#5a4033'; g.fillRect(0, 224, 64, 2); }, { repeat: [12, 1] });
  const bandT = tex(4, 80, (g) => { ['#efb043', '#e5762f', '#d6463f', '#a83355', '#5e2a4f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 16, 4, 16); }); }, { nearest: true });
  const poolT = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,160,1)'); r.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const M = {
    floor: new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.32, metalness: 0.05, envMapIntensity: 0.5 }),
    wall: new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.92, envMapIntensity: 0.15 }),
    ceil: new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 1, envMapIntensity: 0.05 }),
    band: new THREE.MeshBasicMaterial({ map: bandT }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xe9dfcd, roughness: 0.85, envMapIntensity: 0.3 }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false }),
    pool: new THREE.MeshBasicMaterial({ map: poolT, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }),
    frame: new THREE.MeshStandardMaterial({ color: 0x1a110c, roughness: 0.6 }),
    dark: new THREE.MeshBasicMaterial({ color: 0x050302 }),
  };
  const mesh = (geo, mat, x, y, z, parent, shadow) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const sign = (text, color, w, h, size, font) => { const t = tex(512, Math.round(512 * h / w), (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px ${font || 'PixelBold, monospace'}`; g.shadowColor = color; g.shadowBlur = 18; g.fillText(text, W / 2, H / 2); g.fillText(text, W / 2, H / 2); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); };

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0xffe6c8, 0x241812, 0.75));
  const key = new THREE.DirectionalLight(0xfff1e2, 1.5); key.position.set(18, 60, -RL / 2 + 30); key.target.position.set(0, 0, -RL / 2);
  key.castShadow = true; key.shadow.mapSize.set(Q.shadowMap * 2, Q.shadowMap * 2); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04;
  Object.assign(key.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 5, far: 150 }); scene.add(key, key.target);

  /* ---------- a room ---------- */
  let room = null, roomI = -1, exhibits = [], proxies = [], busy = false, goal = null;
  const loader = new THREE.TextureLoader();
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 32), new THREE.MeshBasicMaterial({ color: 0xf7a918, toneMapped: false, transparent: true, opacity: 0.9 })); marker.rotation.x = -Math.PI / 2; marker.position.y = 0.08; marker.visible = false; scene.add(marker);
  const fade = $('fade'), bar = $('bar').firstElementChild;
  const anim = []; // textures that scroll (door portals)
  let doors = [];
  const carpetT = tex(64, 128, (g) => { g.fillStyle = '#3d1a26'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#f7a918'; g.fillRect(3, 0, 2, 128); g.fillRect(59, 0, 2, 128); g.strokeStyle = 'rgba(247,169,24,.55)'; g.lineWidth = 3; for (const y of [44, 108]) { g.beginPath(); g.moveTo(20, y); g.lineTo(32, y - 14); g.lineTo(44, y); g.stroke(); } }, { repeat: [1, RL / 16] });
  const coneM = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const glowT = tex(64, 64, (g) => { const r = g.createLinearGradient(0, 64, 0, 0); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  function portal(color) { const t = tex(8, 64, (g) => { const c = new THREE.Color(color); for (let y = 0; y < 64; y++) { const k = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(y / 64 * Math.PI * 2)), 2); g.fillStyle = `rgb(${c.r * 255 * k | 0},${c.g * 255 * k | 0},${c.b * 255 * k | 0})`; g.fillRect(0, y, 8, 1); } }, { repeat: [1, 2] }); anim.push(t); return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); }
  function shell(i) {
    const g = new THREE.Group(), r = ROOMS[i], zc = -RL / 2; anim.length = 0; doors = [];
    mesh(new THREE.PlaneGeometry(RW, RL), M.floor, 0, 0, zc, g).rotation.x = -Math.PI / 2;
    mesh(new THREE.PlaneGeometry(9, RL - 8), new THREE.MeshStandardMaterial({ map: carpetT, roughness: 0.95, envMapIntensity: 0.1 }), 0, 0.03, zc, g).rotation.x = -Math.PI / 2;
    mesh(new THREE.PlaneGeometry(RW, RL), M.ceil, 0, RH, zc, g).rotation.x = Math.PI / 2;
    const neon = new THREE.MeshBasicMaterial({ color: r.accent, toneMapped: false });
    for (const s of [-1, 1]) {
      const w = mesh(new THREE.PlaneGeometry(RL, RH), M.wall, s * RW / 2, RH / 2, zc, g); w.rotation.y = -s * Math.PI / 2;
      const b = mesh(new THREE.PlaneGeometry(RL, 2.6), M.band, s * (RW / 2 - 0.05), 20.5, zc, g); b.rotation.y = -s * Math.PI / 2;
      mesh(new THREE.BoxGeometry(0.25, 0.25, RL - 6), neon, s * (RW / 2 - 0.3), 0.5, zc, g).receiveShadow = false;
      // pilasters between the bays, each with a neon line
      for (let k = -1; k < 5; k++) { const z = FIRST + STEP / 2 - (k + 1) * STEP; if (z < -RL + 2 || z > -2) continue; mesh(new THREE.BoxGeometry(1.6, RH, 2.4), M.frame, s * (RW / 2 - 0.8), RH / 2, z, g, true); mesh(new THREE.BoxGeometry(0.12, RH - 2, 0.3), neon, s * (RW / 2 - 1.66), RH / 2, z, g).receiveShadow = false; }
    }
    // end walls: a neon-framed portal each
    for (const [z, face] of [[0, Math.PI], [-RL, 0]]) {
      const exit = z !== 0, to = exit ? ROOMS[i + 1] : ROOMS[i - 1], dir = exit ? 1 : -1, inn = exit ? 1 : -1, col = to ? to.accent : (exit ? '#5a4a40' : '#9ad0ff');
      const sw = (RW - DOOR_W) / 2;
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(sw, RH, 1), M.wall, s * (DOOR_W / 2 + sw / 2), RH / 2, z, g);
      mesh(new THREE.BoxGeometry(DOOR_W, RH - DOOR_H, 1), M.wall, 0, DOOR_H + (RH - DOOR_H) / 2, z, g);
      mesh(new THREE.BoxGeometry(DOOR_W + 3.2, 1.6, 2.2), M.frame, 0, DOOR_H + 0.8, z, g, true);
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(1.6, DOOR_H, 2.2), M.frame, s * (DOOR_W / 2 + 0.8), DOOR_H / 2, z, g, true);
      const tube = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
      mesh(new THREE.BoxGeometry(DOOR_W + 0.5, 0.35, 0.35), tube, 0, DOOR_H + 0.05, z + inn * 1.2, g).receiveShadow = false;
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.35, DOOR_H, 0.35), tube, s * (DOOR_W / 2 + 0.05), DOOR_H / 2, z + inn * 1.2, g).receiveShadow = false;
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, DOOR_H), to || !exit ? portal(col) : M.dark); hole.position.set(0, DOOR_H / 2, z - inn * 0.3); hole.rotation.y = face; hole.userData.dir = dir; g.add(hole);
      if (to || !exit) { doors.push(hole);
        const spill = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W + 6, 22), new THREE.MeshBasicMaterial({ map: glowT, color: col, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })); spill.rotation.x = -Math.PI / 2; spill.rotation.z = exit ? Math.PI : 0; spill.position.set(0, 0.06, z + inn * 11.5); g.add(spill);
        const pl = new THREE.PointLight(col, 260, 55, 2); pl.position.set(0, 10, z + inn * 6); g.add(pl); }
      const label = exit ? (to ? `${to.years}  →` : 'THE END') : (to ? `←  ${to.years}` : '←  STREET');
      const sg = sign(label, col, 30, 4.6, 54); sg.position.set(0, DOOR_H + 4.6, z + inn * 0.7); sg.rotation.y = exit ? 0 : Math.PI; g.add(sg);
    }
    const big = sign(r.years, r.accent, 46, 8, 80); big.position.set(-RW / 2 + 0.2, 26, zc); big.rotation.y = Math.PI / 2; g.add(big);
    const big2 = sign(r.name.toUpperCase(), '#e9d1b2', 30, 6, 70); big2.position.set(RW / 2 - 0.2, 26, zc); big2.rotation.y = -Math.PI / 2; g.add(big2);
    for (let k = 0; k < 4; k++) { const z = -14 - k * 25; mesh(new THREE.BoxGeometry(10, 0.5, 3), M.lamp, 0, RH - 0.3, z, g); mesh(new THREE.BoxGeometry(11, 0.3, 4), M.frame, 0, RH - 0.1, z, g); const p = new THREE.PointLight(0xffc98a, 380, 90, 2); p.position.set(0, RH - 3, z); g.add(p); }
    return g;
  }
  function plaque(ex) {
    const t = tex(512, 160, (g) => { g.fillStyle = '#1a110c'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#f7a918'; g.font = '700 54px PixelBold, monospace'; g.fillText(ex.year, 24, 66); g.fillStyle = '#e9d1b2'; g.font = (ex.name.length > 26 ? 26 : 34) + 'px PixelMono, monospace'; g.fillText(ex.name.length > 34 ? ex.name.slice(0, 33) + '…' : ex.name, 24, 122); });
    return new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.44), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }));
  }
  async function enter(i, fromExit) {
    if (busy) return; busy = true;
    fade.classList.remove('done'); $('fadeTitle').textContent = ROOMS[i].name + ' · ' + ROOMS[i].years; $('fadeText').textContent = 'Setting up the exhibits…'; bar.style.width = '0';
    await new Promise((r) => setTimeout(r, 380));
    if (room) { scene.remove(room); room.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    exhibits = []; proxies = []; goal = null; marker.visible = false; roomI = i; room = shell(i); scene.add(room);
    const list = CATALOG.slice(ROOMS[i].from, ROOMS[i].to), now = clock.elapsedTime;
    for (let n = 0; n < list.length; n++) {
      const meta = list[n], mod = await MUSEUM.load('lib/exhibits/' + meta.id + '.js');
      const ex = mod.default(); fillAO(ex.group);
      if (ex.lid) ex.lid.obj.rotation.x = ex.lid.open;
      const side = n % 2 ? 1 : -1, z = FIRST - Math.floor(n / 2) * STEP, slot = new THREE.Group();
      const bb = new THREE.Box3().setFromObject(ex.group), sz = bb.getSize(new THREE.Vector3()), ct = bb.getCenter(new THREE.Vector3());
      const pw = Math.max(sz.x, 3.5) + 2.4, pd = Math.max(sz.z, 3.5) + 2.4;
      mesh(new THREE.BoxGeometry(pw, PL - 0.8, pd), M.plinth, 0, (PL - 0.8) / 2 + 0.8, 0, slot, true);
      mesh(new THREE.BoxGeometry(pw - 0.8, 0.8, pd - 0.8), M.frame, 0, 0.4, 0, slot);
      mesh(new THREE.BoxGeometry(pw + 0.25, 0.22, pd + 0.25), M.frame, 0, PL - 0.11, 0, slot);
      mesh(new THREE.BoxGeometry(pw + 0.3, 0.3, pd + 0.3), new THREE.MeshBasicMaterial({ color: ROOMS[i].accent, toneMapped: false }), 0, 0.15, 0, slot).receiveShadow = false;
      ex.group.position.set(-ct.x, PL - bb.min.y, -ct.z); slot.add(ex.group);
      const pq = plaque(meta); pq.position.set(0, PL - 1.3, pd / 2 + 0.03); slot.add(pq);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(pw, PL + sz.y + 0.6, pd), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = (PL + sz.y) / 2; hit.userData.n = n; slot.add(hit); proxies.push(hit);
      slot.position.set(side * SIDE, 0, z); slot.rotation.y = -side * Math.PI / 2; room.add(slot);
      const ch = RH - PL - 1.2, cone = new THREE.Mesh(new THREE.ConeGeometry(Math.max(pw, pd) * 0.75, ch, 28, 1, true), coneM); cone.position.set(side * SIDE, PL + ch / 2, z); room.add(cone);
      mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.3, 16), M.frame, side * SIDE, RH - 0.65, z, room); mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 16), M.lamp, side * SIDE, RH - 1.32, z, room);
      loader.load('img/thumbs/' + meta.id + '.jpg', (tx) => { if (roomI !== i) return; tx.colorSpace = THREE.SRGBColorSpace; const iw = tx.image.width || 4, ih = tx.image.height || 3, fw = 9.5, fh = fw * ih / iw;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.9, fh + 0.9, 0.3), M.frame), pic = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7, envMapIntensity: 0.2 }));
        fr.position.set(side * (RW / 2 - 0.2), 13.2, z); fr.rotation.y = -side * Math.PI / 2; pic.position.set(side * (RW / 2 - 0.38), 13.2, z); pic.rotation.y = -side * Math.PI / 2; room.add(fr, pic); }, undefined, () => {});
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(22, 26), M.pool); pool.position.set(side * (RW / 2 - 0.15), 13, z); pool.rotation.y = -side * Math.PI / 2; room.add(pool);
      ex.powered = true; if (ex.onPower) ex.onPower(true); for (const s of ex.screens) s.setPower(true, now);
      exhibits.push({ ex, meta, slot });
      bar.style.width = ((n + 1) / list.length * 100) + '%';
      await new Promise((r) => setTimeout(r, 0)); // not requestAnimationFrame: a background tab would stall the loading
    }
    pos.set(0, fromExit ? -RL + 9 : -8); yaw = fromExit ? Math.PI : 0; pitch = -0.06;
    renderer.shadowMap.needsUpdate = true;
    $('roomName').textContent = ROOMS[i].name; $('roomYears').textContent = ROOMS[i].years + ' · ' + list.length + ' exhibits';
    [...$('dots').children].forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    try { await renderer.compileAsync(scene, camera); } catch (e) {}
    fade.classList.add('done'); busy = false;
  }

  /* ---------- walking ---------- */
  const clock = new THREE.Clock(), pos = new THREE.Vector2(0, -8), keys = {}; let yaw = 0, pitch = -0.06, walkT = 0, wheel = 0;
  const KEYMAP = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r', q: 'sl', e: 'sr' };
  addEventListener('keydown', (e) => { const k = KEYMAP[e.key.toLowerCase()]; if (k) { keys[k] = true; e.preventDefault(); } });
  addEventListener('keyup', (e) => { const k = KEYMAP[e.key.toLowerCase()]; if (k) keys[k] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  for (const b of $('pad').querySelectorAll('button')) { const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { keys[k] = true; b.setPointerCapture(e.pointerId); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { keys[k] = false; }); }
  canvas.addEventListener('wheel', (e) => { wheel += e.deltaY; e.preventDefault(); }, { passive: false });
  let drag = null, moved = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); drag = [e.clientX, e.clientY]; yaw += dx * 0.0042; pitch = Math.max(-0.5, Math.min(0.4, pitch + dy * 0.003)); $('tip').style.display = 'none'; return; }
    const h = pick(e), tip = $('tip');
    if (h) { const m = exhibits[h.userData.n].meta; tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = m.year; tip.append(b, ' ' + m.name); const i = document.createElement('i'); i.textContent = 'Click to open in full quality'; tip.append(i); tip.style.display = 'block'; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; canvas.style.cursor = 'pointer'; }
    else { tip.style.display = 'none'; canvas.style.cursor = 'grab'; }
  });
  canvas.addEventListener('pointerup', (e) => { const was = drag; drag = null; canvas.style.cursor = 'grab'; if (!was || moved > 6 || busy) return; const h = pick(e); if (h) return open(h.userData.n);
    // no exhibit under the pointer: walk to the clicked spot, or through a clicked door
    const d = ray.intersectObjects(doors, false)[0];
    if (d) goal = { x: 0, z: d.object.userData.dir > 0 ? -RL - 4 : 4 };
    else { const pt = ray.ray.intersectPlane(floorPlane, new THREE.Vector3()); if (!pt || pt.z > 2 || pt.z < -RL - 2) return; goal = { x: Math.max(-12.5, Math.min(12.5, pt.x)), z: Math.max(-RL + 5, Math.min(-5, pt.z)) }; }
    marker.position.set(goal.x, 0.08, Math.max(-RL + 2, Math.min(-2, goal.z))); marker.visible = true;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function pick(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(proxies, false)[0]; return h && h.distance < 70 ? h.object : null; }
  function open(n) {
    try { sessionStorage.setItem('museum.rooms', JSON.stringify({ room: roomI, x: pos.x, z: pos.y, yaw })); } catch (e) {}
    fade.classList.remove('done'); $('fadeTitle').textContent = exhibits[n].meta.name; $('fadeText').textContent = 'Loading the full-quality model…'; bar.style.width = '100%';
    setTimeout(() => { location.href = 'index.html?q=high#' + exhibits[n].meta.id; }, 350);
  }
  ROOMS.forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.years; b.addEventListener('click', () => { if (i !== roomI) enter(i, false); }); $('dots').appendChild(b); });

  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05), now = clock.elapsedTime;
    if (!busy && room) {
      const turn = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); yaw += turn * 1.9 * dt;
      let fwd = (keys.f ? 1 : 0) - (keys.b ? 1 : 0), strafe = (keys.sr ? 1 : 0) - (keys.sl ? 1 : 0);
      if (wheel) { const w = Math.max(-240, Math.min(240, wheel)); fwd -= w / 120 * 2.2; wheel = 0; }
      const sp = 24 * dt; let dx = Math.sin(yaw) * fwd * sp + Math.cos(yaw) * strafe * sp, dz = -Math.cos(yaw) * fwd * sp + Math.sin(yaw) * strafe * sp;
      if (goal) { if (fwd || strafe || turn) { goal = null; marker.visible = false; } else { const gx = goal.x - pos.x, gz = goal.z - pos.y, gd = Math.hypot(gx, gz);
        if (gd < 0.8) { goal = null; marker.visible = false; } else { const st = Math.min(gd, 26 * dt); dx = gx / gd * st; dz = gz / gd * st; let dy = Math.atan2(gx, -gz) - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * Math.min(1, dt * 4); pitch += (-0.06 - pitch) * Math.min(1, dt * 2); } } }
      for (const t of anim) t.offset.y -= dt * 0.35;
      marker.scale.setScalar(1 + Math.sin(now * 6) * 0.12);
      if (dx || dz) walkT += dt;
      pos.x = Math.max(-12.5, Math.min(12.5, pos.x + dx)); pos.y += dz;
      const inDoor = Math.abs(pos.x) < DOOR_W / 2 - 1.5;
      if (pos.y < -RL + 3.5) { if (inDoor && roomI < ROOMS.length - 1) enter(roomI + 1, false); pos.y = -RL + 3.5; }
      if (pos.y > -3.5) { if (inDoor && roomI > 0) enter(roomI - 1, true); else if (inDoor && dz > 0 && pos.y > -2) { location.href = '../index.html#door'; } pos.y = Math.min(pos.y, inDoor && roomI === 0 ? -1.5 : -3.5); }
      for (const it of exhibits) { if (it.ex.tick) it.ex.tick(now, dt); for (const s of it.ex.screens) s.update(now); }
    }
    camera.position.set(pos.x, EYE + Math.sin(walkT * 9) * 0.16, pos.y);
    camera.rotation.set(0, 0, 0, 'YXZ'); camera.rotation.order = 'YXZ'; camera.rotation.y = -yaw; camera.rotation.x = pitch;
    renderer.render(scene, camera);
  }
  let start = { room: 0 };
  try { const s = JSON.parse(sessionStorage.getItem('museum.rooms') || 'null'); if (s && ROOMS[s.room]) start = s; sessionStorage.removeItem('museum.rooms'); } catch (e) {}
  if (document.fonts && document.fonts.load) { try { await Promise.all([document.fonts.load('700 40px PixelBold'), document.fonts.load('30px PixelMono')]); } catch (e) {} }
  await enter(start.room, false);
  if (start.x != null) { pos.set(start.x, start.z); yaw = start.yaw; }
  loop();
} catch (err) {
  console.error(err);
  $('fadeTitle').textContent = 'The museum could not open';
  $('fadeText').innerHTML = 'Your browser did not start the 3D scene. <a href="index.html">See all exhibits in the grid</a>.';
}
})();
