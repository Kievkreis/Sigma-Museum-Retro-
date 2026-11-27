// hero.js — the 3D computer on the main site's first screen. It runs inside a transparent iframe; the parent page
// sends the scroll progress (0 = top of the page, 1 = the next section reached) and this scene turns the computer
// to face the visitor and flies the camera into its screen.
(async function () {
'use strict';
try {
  await MUSEUM.load('lib/quality.js');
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.38 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.002; ground.receiveShadow = true; scene.add(ground);

  pivot.updateMatrixWorld(true);
  const scr = ex.screens[0], sb = new THREE.Box3().setFromObject(scr.mesh), S = sb.getCenter(new THREE.Vector3()), ss = sb.getSize(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 300);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const clock = new THREE.Clock();
  let P = 0, shownP = 0, active = true, powered = false, W = 1, H = 1;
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
    pivot.rotation.y = -0.72 * (1 - turn) + Math.sin(now * 0.5) * 0.03 * (1 - fly);
    // far: the whole set in view; near: the screen larger than the window
    const fit = R / Math.sin(Math.min(Math.atan(tan), Math.atan(tan * aspect)));
    const d0 = fit * (aspect < 1 ? 1.2 : 1.3) * (1 - 0.12 * turn);
    far.set(C.x, C.y + d0 * 0.26, C.z + d0);
    const dn = Math.min(ss.y, ss.x / aspect) / 2 / tan * 0.62;
    near.set(S.x, S.y, S.z + dn);
    pos.lerpVectors(far, near, fly); look.lerpVectors(C, S, clamp(fly * 1.6, 0, 1));
    camera.position.copy(pos); camera.lookAt(look);
    // at the top of the page the computer sits low and to the right, like the old illustration
    const k = 1 - ease(clamp(p / 0.42, 0, 1));
    camera.setViewOffset(W, H, (aspect < 1 ? 0 : -0.2) * W * k, (aspect < 1 ? -0.2 : -0.16) * H * k, W, H);
    camera.updateProjectionMatrix();
    const want = p > 0.1;
    if (want !== powered) { powered = want; ex.powered = want; if (ex.onPower) ex.onPower(want); for (const s of ex.screens) s.setPower(want, now); }
    for (const s of ex.screens) s.update(now);
    if (ex.tick) ex.tick(now, 0.016);
    ground.material.opacity = 0.38 * (1 - fly);
    renderer.render(scene, camera);
  }
  addEventListener('message', (e) => { const d = e.data; if (d && typeof d.museumHero === 'number') { P = clamp(d.museumHero, 0, 1.2); active = d.active !== false; } });
  requestAnimationFrame(() => { frame(); parent.postMessage({ museumHeroReady: true }, '*'); });
} catch (err) {
  console.error(err);
  parent.postMessage({ museumHeroFail: true }, '*');
}
})();
