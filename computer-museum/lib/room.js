// lib/room.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
/* =====================================================================
   Room (ADR-0004): one exhibit at a time in the gallery's retro studio cove. Everything the frame can afford
   goes to that one exhibit: the shadow camera is fitted to it, DPR up to 2, a sharper floor mirror.
   Neighbours (±1) are built in idle time but stay out of the scene until shown; the rest is disposed.
   Render on demand as in museum.html: the loop ticks, but draws only when something changed.
   ===================================================================== */
const THREE = MUSEUM.mod['three'];
const { OrbitControls } = MUSEUM.mod['three/addons/controls/OrbitControls.js'];
const { RoomEnvironment } = MUSEUM.mod['three/addons/environments/RoomEnvironment.js'];
const { Reflector } = MUSEUM.mod['three/addons/objects/Reflector.js'];
const { fillAO } = MUSEUM.mod['lib/kit/core.js'];
const { CATALOG } = MUSEUM.mod['lib/catalog.js'];
const { Q } = MUSEUM.mod['lib/quality.js'];

const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const onIdle = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 8 }), 50));

// thumb: { angle: 'a' | 'b' } — fixed camera without the panel offset, lid open at once (scripts/thumbs.mjs)
function createRoom(canvas, { thumb = null, onChange = () => {} } = {}) {
  /* ---------------- renderer / scene (as museum.html) ---------------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!thumb });
  const DPR = Math.min(devicePixelRatio, Q.dpr);   // lib/quality.js
  const MIRROR_RES = Q.mirror;
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  let pendingFrames = 2, pendingShadow = true;
  const invalidate = (shadow = false) => { pendingFrames = Math.max(pendingFrames, 1); pendingShadow ||= shadow; };

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const BG = 0xd8d4ce; // a clean, light studio backdrop
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.012);

  const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 200);
  const controls = new OrbitControls(camera, canvas);
  // ±100°: from behind and zoomed out the camera would pass through the cove wall (the frame turns black)
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 4, maxDistance: 17, maxPolarAngle: 1.48,
    minAzimuthAngle: -1.75, maxAzimuthAngle: 1.75 });
  controls.enabled = !thumb;

  // lights: the gallery rig, fixed on the exhibit at the origin
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a948c, 0.95));
  const key = new THREE.DirectionalLight(0xfff1e2, 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(Q.shadowMap, Q.shadowMap);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.position.set(-4, 10, 6);
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffd9b0, 0.55);
  fill.position.set(6, 4, 4); fill.target.position.set(0, 1, 0);
  scene.add(fill, fill.target);
  const warm = new THREE.PointLight(0xffe0c0, 160, 60, 2);
  warm.position.set(7, 9, -4);
  scene.add(warm);
  const KEY_DIR = key.position.clone().normalize();
  // the shadow map covers just this exhibit (gallery: a fixed 12 × 12 window) → 2–3× sharper shadows
  function fitShadow(group) {
    const s = new THREE.Box3().setFromObject(group).expandByScalar(0.6).getBoundingSphere(new THREE.Sphere());
    const r = Math.max(s.radius, 1.5);
    key.target.position.copy(s.center);
    key.position.copy(s.center).addScaledVector(KEY_DIR, 20);
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20 - r * 1.5, far: 20 + r * 1.5 });
    key.shadow.camera.updateProjectionMatrix();
  }

  /* ---------------- floor: studio cove + mirror + rainbow band (museum.html, one exhibit wide) ---------------- */
  const FLOOR_W = 320, FRONT = 60, BEND_Z = -6, R = 7, WALL_H = 60;
  const mirror = new Reflector(new THREE.PlaneGeometry(FLOOR_W, FRONT - BEND_Z), {
    clipBias: 0.003, textureWidth: innerWidth * DPR * MIRROR_RES, textureHeight: innerHeight * DPR * MIRROR_RES, color: 0x8f8a84,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, 0, (FRONT + BEND_Z) / 2);
  scene.add(mirror);
  {
    const prof = [], push = (z, y, s) => prof.push({ z, y, s });
    let s = 0;
    for (let k = 0; k <= 12; k++) { const z = FRONT - (FRONT - BEND_Z) * k / 12; push(z, 0, s = FRONT - z); }
    const flatLen = s;
    for (let k = 1; k <= 40; k++) { const a = (k / 40) * Math.PI / 2; push(BEND_Z - R * Math.sin(a), R - R * Math.cos(a), flatLen + R * a); }
    const arcEnd = flatLen + R * Math.PI / 2;
    for (let k = 1; k <= 10; k++) { const y = R + (WALL_H - R) * k / 10; push(BEND_Z - R, y, arcEnd + y - R); }
    const NX = 2, pos = [], uv = [], col = [], idx = [];
    const shade = (p) => 1 - 0.1 * THREE.MathUtils.smoothstep(p.s, flatLen - 4, flatLen + R * 0.8);
    const alpha = (p) => 0.86 + 0.14 * THREE.MathUtils.clamp((p.s - flatLen) / (R * 1.2), 0, 1);
    prof.forEach((p) => {
      for (let i = 0; i <= NX; i++) {
        const x = -FLOOR_W / 2 + FLOOR_W * i / NX;
        pos.push(x, p.y + 0.002, p.z); uv.push(x / 1.2, p.s / 1.2);
        const k = shade(p); col.push(k, k, k, alpha(p));
      }
    });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    geo.setIndex(idx); geo.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#d2cdc6'; g.fillRect(0, 0, 128, 128); // plain floor: no grid lines
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(Q.aniso, renderer.capabilities.getMaxAnisotropy());
    const cove = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: t, roughness: 0.45, metalness: 0.05, envMapIntensity: 0.35, transparent: true, vertexColors: true, side: THREE.DoubleSide,
    }));
    cove.receiveShadow = true;
    scene.add(cove);
    const COLORS = ['#efb043', '#e5762f', '#d6463f', '#a83355', '#5e2a4f'];
    const bc = document.createElement('canvas'); bc.width = 4; bc.height = 5 * 16;
    const bg = bc.getContext('2d');
    COLORS.forEach((cl, i) => { bg.fillStyle = cl; bg.fillRect(0, i * 16, 4, 16); });
    const bt = new THREE.CanvasTexture(bc);
    bt.colorSpace = THREE.SRGBColorSpace; bt.magFilter = THREE.NearestFilter;
    const band = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_W, 3.2),
      new THREE.MeshStandardMaterial({ map: bt, roughness: 0.4, metalness: 0.05, transparent: true, opacity: 0.92 }));
    band.rotation.x = -Math.PI / 2; band.position.set(0, 0.004, -4.6); band.scale.y = 0.4; band.material.opacity = 0.55; band.receiveShadow = true;
    scene.add(band); // a thin band of the museum's stripes, far behind the exhibit
    { const pc = document.createElement('canvas'); pc.width = pc.height = 256; const pg = pc.getContext('2d'), rg = pg.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = rg; pg.fillRect(0, 0, 256, 256);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc), transparent: true, depthWrite: false, toneMapped: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.006, 0.5); scene.add(pool);
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 34), pool.material.clone()); wall.material.opacity = 0.7; wall.position.set(0, 12, -12.9); scene.add(wall); } // a pool of light on the floor and a soft glow on the back wall
  }

  /* ---------------- exhibits: build, compile, warm, dispose ---------------- */
  const built = new Map(); // catalog index → exhibit parts (in the scene only while shown)
  let current = -1, shown = null;
  const warmed = new Set(), warmQueue = [], buildQueue = [];
  let idleScheduled = false;

  // each exhibit is its own module: lib/exhibits/<catalog id>.js, export default builder (ADR-0005)
  const loading = new Map(); // catalog index → Promise<exhibit> while its module loads
  function build(i) {
    if (built.has(i)) return Promise.resolve(built.get(i));
    if (!loading.has(i)) loading.set(i, MUSEUM.load('lib/exhibits/' + CATALOG[i].id + '.js').then((mod) => {
      loading.delete(i);
      if (built.has(i)) return built.get(i);
      const ex = { i, ...mod.default(), lidK: 0 };
      if (ex.lid) ex.lid.obj.rotation.x = ex.lid.closed;
      fillAO(ex.group);
      ex.screenSet = new Set(ex.screens.map(s => s.mesh));
      built.set(i, ex);
      return ex;
    }));
    return loading.get(i);
  }
  const isNear = (j) => { const N = CATALOG.length; return current >= 0 && Math.abs(((j - current + N + 1) % N) - 1) <= 1; };
  // the mirror renders into a linear target: every material needs that program variant too (museum.html compileBoth)
  function compileBoth(obj) {
    const main = renderer.compileAsync(obj, camera, scene);
    const rt = mirror.getRenderTarget?.();
    if (!rt) return main;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    const refl = renderer.compileAsync(obj, camera, scene);
    renderer.setRenderTarget(prev);
    return Promise.all([main, refl]);
  }
  function warmObject(root) {
    root.traverse((o) => {
      for (const m of [o.material].flat()) if (m) for (const v of Object.values(m)) if (v?.isTexture && !warmed.has(v)) { warmed.add(v); warmQueue.push(v); }
    });
    scheduleIdle();
  }
  function scheduleIdle() {
    if (idleScheduled || !(buildQueue.length || warmQueue.length)) return;
    idleScheduled = true;
    onIdle((deadline) => {
      idleScheduled = false;
      if (buildQueue.length) buildQueue.shift()();
      while (warmQueue.length && deadline.timeRemaining() > 6) {
        const t = warmQueue.shift();
        if (warmed.has(t)) renderer.initTexture(t);
      }
      scheduleIdle();
    });
  }
  const collect = (root, out) => {
    root.traverse(o => {
      if (o.geometry) out.add(o.geometry);
      for (const m of [o.material].flat()) { if (!m) continue; out.add(m); for (const v of Object.values(m)) if (v?.isTexture) out.add(v); }
    });
    return out;
  };
  // free GPU memory not shared with the scene; materials stay (their programs are reused, see museum.html)
  function dispose(ex) {
    if (ex.group.parent) scene.remove(ex.group);
    const inUse = collect(scene, new Set());
    for (const [, other] of built) if (other !== ex) collect(other.group, inUse);
    for (const r of collect(ex.group, new Set())) if (!inUse.has(r) && !r.isMaterial) { r.dispose(); warmed.delete(r); }
    ex.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
    built.delete(ex.i);
  }
  function prebuildNeighbours() {
    const N = CATALOG.length, keep = new Set([current, (current + 1) % N, (current - 1 + N) % N]);
    for (const [i, ex] of [...built]) if (!keep.has(i)) dispose(ex);
    for (const j of keep) {
      if (j === current || built.has(j)) continue;
      buildQueue.push(() => {
        if (built.has(j) || !isNear(j)) return; // the room moved on
        build(j).then((ex) => {
          if (!isNear(ex.i)) { if (ex !== shown) dispose(ex); return; } // left or moved on while it loaded
          compileBoth(ex.group).catch(() => {});
          warmObject(ex.group);
        });
      });
    }
    scheduleIdle();
  }

  /* ---------------- camera framing ---------------- */
  function frameView() {
    const wide = innerWidth > 900 && !thumb;
    camera.aspect = innerWidth / innerHeight;
    if (thumb) camera.clearViewOffset();
    else camera.setViewOffset(innerWidth, innerHeight, wide ? Math.min(230, innerWidth * 0.15) : 0, wide ? innerHeight * 0.05 : innerHeight * 0.14, innerWidth, innerHeight);
    camera.updateProjectionMatrix();
  }
  function placeCamera(ex) {
    const v = ex.view;
    controls.target.set(0, v.y, 0);
    if (thumb) { // ¾ from the front (a) or from the other side and higher (b), the whole exhibit in frame
      const s = new THREE.Box3().setFromObject(ex.group).getBoundingSphere(new THREE.Sphere());
      const az = thumb.angle === 'b' ? -0.55 : 0.38, el = thumb.angle === 'b' ? 0.5 : 0.3;
      const fov = THREE.MathUtils.degToRad(camera.fov) / 2, d = s.radius / Math.sin(Math.min(fov, Math.atan(Math.tan(fov) * camera.aspect))) * 0.74;
      controls.target.copy(s.center);
      camera.position.set(s.center.x + Math.sin(az) * Math.cos(el) * d, s.center.y + Math.sin(el) * d, s.center.z + Math.cos(az) * Math.cos(el) * d);
    } else { // portrait screens see less width: step back so the exhibit fits above the panel
      const d = v.dist * Math.min(1.7, Math.max(1, 1.1 / camera.aspect));
      controls.maxDistance = Math.max(17, d + 2);
      camera.position.set(0, v.y + d * 0.3, d);
    }
    controls.update();
  }

  /* ---------------- show an exhibit ---------------- */
  const clock = new THREE.Clock();
  async function show(i) {
    i = (i + CATALOG.length) % CATALOG.length;
    if (i === current && shown) return;
    const ex = await build(i);
    if (shown) {
      powerOff(shown);
      scene.remove(shown.group);
      if (shown.lid) { shown.lidK = 0; shown.lid.obj.rotation.x = shown.lid.closed; }
    }
    current = i; shown = ex;
    if (thumb && ex.lid) { ex.lidK = 1; ex.lid.obj.rotation.x = ex.lid.open; }
    scene.add(ex.group);
    fitShadow(ex.group);
    placeCamera(ex);
    await compileBoth(scene).catch(() => {});
    warmObject(ex.group);
    prebuildNeighbours();
    invalidate(true);
    onChange(i);
  }

  /* ---------------- power, keys, pointer ---------------- */
  // power state lives on the exhibit (some have no screen: Orel BK-08 only lights an LED); onPower(on) drives LEDs
  function powerOff(ex) {
    if (!ex.powered) return;
    ex.powered = false; ex.onPower?.(false);
    for (const s of ex.screens) if (s.on) s.setPower(false, clock.elapsedTime);
  }
  function togglePower() {
    if (!shown) return false;
    const on = !shown.powered, now = clock.elapsedTime;
    shown.powered = on;
    shown.onPower?.(on);
    for (const s of shown.screens) s.setPower(on, now);
    invalidate();
    onChange(current);
    return on;
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pickAt(e, objs) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(objs, true)[0];
  }
  let down = null, gesture = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY];
    if (!shown?.onPointer || gesture) return;
    const r = shown.onPointer('down', (objs) => pickAt(e, objs));
    if (r) { // 'power': the exhibit's own power button (DS Lite POWER, calculator ON/C)
      if (r === 'power') togglePower(); // also syncs the panel's power button (onChange)
      gesture = shown; down = null; controls.enabled = false;
      document.activeElement?.blur?.();
      canvas.setPointerCapture?.(e.pointerId);
      e.stopImmediatePropagation(); // OrbitControls must not start a drag
    }
  }, { capture: true });
  const endGesture = () => { if (!gesture) return; gesture.onPointer('up'); gesture = null; controls.enabled = !thumb; };
  canvas.addEventListener('pointerup', (e) => {
    if (gesture) return endGesture();
    if (!down || !shown || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const hit = pickAt(e, [shown.group]);
    if (hit && shown.screenSet.has(hit.object)) togglePower();
  });
  canvas.addEventListener('pointercancel', endGesture);
  canvas.addEventListener('pointermove', (e) => {
    if (gesture) { gesture.onPointer('move', (objs) => pickAt(e, objs)); return; }
    if (!shown) return;
    const h = pickAt(e, [shown.group])?.object;
    let cur = 'grab';
    if (h?.userData.btn) cur = 'pointer';
    else if (h && shown.screenSet.has(h)) cur = h === shown.touchMesh && h.userData.screen.on ? 'crosshair' : 'pointer';
    canvas.style.cursor = cur;
  });
  // returns true when the exhibit used the key (DS buttons while it is on)
  const handleKey = (e, isDown) => !!shown?.onKey?.(e, isDown);

  /* ---------------- loop ---------------- */
  controls.addEventListener('change', () => invalidate());
  let running = false, firstFrame = null;
  function loop() {
    const dt = Math.min(clock.getDelta(), 0.05), now = clock.elapsedTime;
    let moved = false, changed = false;
    controls.update();
    const ex = shown;
    if (ex) {
      if (ex.lid && ex.lidK < 1) {
        ex.lidK = Math.min(1, ex.lidK + dt / 1.4);
        ex.lid.obj.rotation.x = ex.lid.closed + (ex.lid.open - ex.lid.closed) * ease(ex.lidK);
        moved = true;
      }
      if (ex.tick?.(now, dt)) moved = true;
      for (const s of ex.screens) if (s.update(now)) changed = true;
    }
    if (moved) invalidate(true); else if (changed) invalidate();
    if (pendingFrames === 0) return;
    pendingFrames--;
    if (pendingShadow) { renderer.shadowMap.needsUpdate = true; pendingShadow = false; }
    renderer.render(scene, camera);
    if (firstFrame) { firstFrame(); firstFrame = null; }
  }
  function start() {
    if (running) return;
    running = true; clock.getDelta();
    renderer.setAnimationLoop(loop);
    invalidate(true);
  }
  function stop() { running = false; renderer.setAnimationLoop(null); }
  const nextFrame = () => new Promise((res) => { firstFrame = res; invalidate(); });

  frameView();
  addEventListener('resize', () => {
    frameView();
    renderer.setSize(innerWidth, innerHeight);
    mirror.getRenderTarget().setSize(innerWidth * DPR * MIRROR_RES, innerHeight * DPR * MIRROR_RES);
    invalidate();
  });

  return {
    renderer, scene, camera,
    get current() { return current; },
    get exhibit() { return shown; },
    isOn: () => !!shown?.powered,
    // open the room on exhibit i; resolves after its first frame
    async open(i) { start(); await show(i); await nextFrame(); },
    // leave the room: stop drawing, free everything but materials (programs are kept for the next visit)
    close() {
      if (shown) powerOff(shown);
      for (const [, ex] of [...built]) dispose(ex);
      shown = null; current = -1;
      stop();
    },
    togglePower, handleKey, invalidate,
  };
}

MUSEUM.mod['lib/room.js'] = { createRoom };
})();
