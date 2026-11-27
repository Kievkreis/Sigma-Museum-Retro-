// hero.js — the 3D computer on the main site's first screen. It runs inside a transparent iframe; the parent page
// sends the scroll progress (0 = top of the page, 1 = the next section reached) and this scene turns the computer
// to face the visitor and flies the camera into its screen.
(async function () {
'use strict';
try {
  await MUSEUM.load('lib/quality.js');
  if (document.fonts && document.fonts.load) { try { await Promise.all([document.fonts.load('700 40px PixelBold'), document.fonts.load('30px PixelMono')]); } catch (e) {} }
  const mod = await MUSEUM.load('lib/exhibits/ibm-ps2.js');
  const THREE = MUSEUM.mod['three'];
  const { RoomEnvironment } = MUSEUM.mod['three/addons/environments/RoomEnvironment.js'];
  const { fillAO } = MUSEUM.mod['lib/kit/core.js'];
  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x2a1f1a, 0.6));
  const key = new THREE.DirectionalLight(0xfff1e2, 2.3);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffd9b0, 0.55); fill.position.set(6, 4, 4); scene.add(fill);
  const warm = new THREE.PointLight(0xffa860, 380, 60, 2); warm.position.set(7, 9, -4); scene.add(warm);

  const ex = mod.default(); fillAO(ex.group);
  const pivot = new THREE.Group(); pivot.add(ex.group); scene.add(pivot);
  const box = new THREE.Box3().setFromObject(ex.group), sph = box.getBoundingSphere(new THREE.Sphere());
  // turn around the middle of the set, not the model's origin
  ex.group.position.x -= sph.center.x; ex.group.position.z -= sph.center.z;
  const C = new THREE.Vector3(0, sph.center.y, 0), R = Math.max(sph.radius, 1.5);
  key.target.position.copy(C); key.position.copy(C).add(new THREE.Vector3(-4, 10, 6).normalize().multiplyScalar(20));
  Object.assign(key.shadow.camera, { left: -R * 1.4, right: R * 1.4, top: R * 1.4, bottom: -R * 1.4, near: 20 - R * 2, far: 20 + R * 2 });
  key.shadow.camera.updateProjectionMatrix();
  // a round podium with a gold ring, so the computer stands on something
  const PR = R * 1.02;
  const podM = new THREE.MeshStandardMaterial({ color: 0x2b201b, roughness: 0.3, metalness: 0.25, envMapIntensity: 0.6, transparent: true });
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR * 1.06, 0.55, 72), podM); pod.position.y = -0.275; pod.receiveShadow = true; scene.add(pod);
  const ringM = new THREE.MeshBasicMaterial({ color: 0xf7a918, toneMapped: false, transparent: true });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(PR * 1.01, 0.045, 8, 120), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = -0.02; scene.add(ring);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(PR, 72), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.004; ground.receiveShadow = true; scene.add(ground);
  // coloured rim lights and the glow of the screen
  const rimG = new THREE.PointLight(0x52ae32, 260, 40, 2); rimG.position.set(-R * 1.6, R * 0.9, -R * 1.4); scene.add(rimG);
  const rimO = new THREE.PointLight(0xf7a918, 300, 40, 2); rimO.position.set(R * 1.7, R * 0.5, -R * 1.2); scene.add(rimO);

  pivot.updateMatrixWorld(true);
  const scr = ex.screens[0], sb = new THREE.Box3().setFromObject(scr.mesh), S = sb.getCenter(new THREE.Vector3()), ss = sb.getSize(new THREE.Vector3());
  // the museum's own green-phosphor title screen instead of the DOS boot text
  scr.draw = (g, W, H, t) => { const u = W / 640;
    g.fillStyle = '#041004'; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(W / 2, H / 2, H * 0.1, W / 2, H / 2, W * 0.7); rg.addColorStop(0, 'rgba(60,140,50,.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8df06a'; g.shadowColor = '#6fe04a'; g.shadowBlur = 14 * u; g.textBaseline = 'alphabetic';
    g.font = `700 ${96 * u}px PixelBold, monospace`; g.fillText('Old but', 44 * u, 170 * u); g.fillText('Gold' + (Math.floor(t * 2) % 2 ? '_' : ''), 44 * u, 272 * u);
    g.shadowBlur = 6 * u; g.font = `${26 * u}px PixelMono, monospace`; g.fillText('INTERACTIVE MUSEUM OF TECH', 46 * u, 344 * u); g.fillText('C:\\MUSEUM> SCROLL TO ENTER', 46 * u, 388 * u);
    g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < H; y += 4 * u) g.fillRect(0, y, W, 1.5 * u); };
  scr.fps = 4;
  const glow = new THREE.PointLight(0x7ee35a, 26, 14, 2); glow.position.set(S.x, S.y, S.z + 1.6); scene.add(glow);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 300);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const clock = new THREE.Clock();
  let P = 0, shownP = 0, active = true, powered = false, W = 1, H = 1, mx = 0, my = 0, smx = 0, smy = 0;
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), far = new THREE.Vector3(), near = new THREE.Vector3();
  function size() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; }
  size(); addEventListener('resize', size);

  function frame() {
    requestAnimationFrame(frame);
    if (!active && Math.abs(P - shownP) < 0.0005) return;
    const now = clock.getElapsedTime();
    shownP += (P - shownP) * 0.12; if (Math.abs(P - shownP) < 0.0004) shownP = P;
    const p = shownP, aspect = W / H, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const turn = ease(clamp(p / 0.5, 0, 1)), fly = ease(clamp((p - 0.3) / 0.5, 0, 1));
    smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;
    pivot.rotation.y = -0.62 * (1 - turn) + (Math.sin(now * 0.5) * 0.03 + smx * 0.22) * (1 - fly);
    pivot.rotation.x = smy * 0.05 * (1 - fly);
    // far: the whole set in view; near: the screen larger than the window
    const fit = R / Math.sin(Math.min(Math.atan(tan), Math.atan(tan * aspect)));
    const d0 = fit * (aspect < 1 ? 1.25 : 1.32) * (1 - 0.14 * turn);
    far.set(C.x, C.y + d0 * 0.26, C.z + d0);
    const dn = Math.min(ss.y, ss.x / aspect) / 2 / tan * 0.62;
    near.set(S.x, S.y, S.z + dn);
    pos.lerpVectors(far, near, fly); look.lerpVectors(C, S, clamp(fly * 1.6, 0, 1));
    camera.position.copy(pos); camera.lookAt(look);
    // at the top of the page the computer sits low and to the right, like the old illustration
    const k = 1 - ease(clamp(p / 0.42, 0, 1));
    camera.setViewOffset(W, H, (aspect < 1 ? 0 : -0.25) * W * k, (aspect < 1 ? -0.22 : -0.12) * H * k, W, H);
    camera.updateProjectionMatrix();
    const want = true;
    if (want !== powered) { powered = want; ex.powered = want; if (ex.onPower) ex.onPower(want); for (const s of ex.screens) s.setPower(want, now); }
    for (const s of ex.screens) s.update(now);
    if (ex.tick) ex.tick(now, 0.016);
    ground.material.opacity = 0.45 * (1 - fly); podM.opacity = ringM.opacity = 1 - clamp(fly * 2.2, 0, 1); pod.visible = ring.visible = podM.opacity > 0.01;
    renderer.render(scene, camera);
  }
  addEventListener('message', (e) => { const d = e.data; if (d && typeof d.museumHero === 'number') { P = clamp(d.museumHero, 0, 1.2); active = d.active !== false; if (typeof d.mx === 'number') { mx = d.mx; my = d.my; } } });
  frame(); parent.postMessage({ museumHeroReady: true }, '*');
} catch (err) {
  console.error(err);
  parent.postMessage({ museumHeroFail: true }, '*');
}
})();
