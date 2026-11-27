// lib/exhibits/polaroid-636.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'polaroid-636' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Polaroid 636 CloseUp as the museum shows it (docs/exhibits/27-…/photo.webp): the black box camera seen from the front
// with the flash bar up — the flash head with "Polaroid" and the striped flash window on its side arms and centre
// strut, the glossy front panel (636 / closeup logo, distance marks, lens, viewfinder with the red LED, the electric
// eye, the lighten/darken arrows), the shutter block on the left, the rounded film door with the print slot.
// Works: POWER (panel) arms the flash and lights the viewfinder LED; the shutter (click or Space) fires the flash,
// a print rolls out of the slot and develops from grey-green to a picture; click the print to put it on the pedestal.
const THREE = MUSEUM.mod['three'];
const { plastic, GROOVE, rgeo, place, merged, contactShadows, at, shadowed, canvasTex } = MUSEUM.mod['lib/kit/core.js'];
const { pedestal } = MUSEUM.mod['lib/kit/handheld.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// photo: body x 250…860 px for 146 mm (0.24 mm/px), front view; heights from the base line y = 920 px
const S = 2.0 / 100, m = (mm) => mm * S;             // shown 2× life size
const W = 146;                                        // body width (mm)
const SLOT = { y: 10, z: 56 };                        // print exit: height, front of the film door (mm)
const PRINT = { w: 88, l: 107, t: 0.9, img: 79, top: 6 };   // Polaroid 600 integral film (mm)
const OUT = 92;                                       // how far the print rolls out (mm)

// side profile (z forward, y up) extruded along x: the film door bulges 26 mm in front of the lens face.
// The bevel grows the outline by BEV: the points are already shrunk by it.
const BEV = 3;
function profile() {
  const s = new THREE.Shape(), P = (z, y) => s.lineTo(m(z), m(y)), Q = (cz, cy, z, y) => s.quadraticCurveTo(m(cz), m(cy), m(z), m(y));
  s.moveTo(m(-49), m(BEV));
  P(49, BEV); Q(53, BEV, 53, 7);                     // base → front of the film door
  P(53, 30); Q(53, 46, 40, 48); P(30, 49.5); Q(27, 50, 27, 53);   // the rounded door top, sloping back to the lens face
  P(27, 113); Q(27, 117, 23, 117);                   // lens face → top
  P(-49, 117); Q(-53, 117, -53, 113); P(-53, 7); Q(-53, BEV, -49, BEV);
  return s;
}
const sideExt = (shape, w, bev, bs = 2) => new THREE.ExtrudeGeometry(shape, {
  depth: m(w - 2 * bev), bevelEnabled: true, bevelThickness: m(bev), bevelSize: m(bev), bevelSegments: seg(bs, 1), curveSegments: seg(16, 6),
}).translate(0, 0, -m(w / 2 - bev)).rotateY(-Math.PI / 2);   // shape x → world z, extrusion → world x

// three small pictures for the prints (one canvas, 3 cells): a sea sunset, mountains over a lake, a city at dusk
function printPictures() {
  return canvasTex(768, 256, (c) => {
    const sky = (x, top, bottom) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(x, 0, 256, 256); };
    // 1: sunset over the sea, a palm on the left
    sky(0, '#3a4f8c', '#f0a060');
    c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(150, 150, 34, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2d4a6e'; c.fillRect(0, 158, 256, 98);
    c.fillStyle = 'rgba(255,210,120,0.6)'; for (let i = 0; i < 9; i++) c.fillRect(120 + (i % 3) * 8, 166 + i * 9, 60 - i * 5, 3);
    c.strokeStyle = '#1a1410'; c.lineWidth = 7; c.beginPath(); c.moveTo(44, 256); c.quadraticCurveTo(52, 150, 78, 92); c.stroke();
    c.fillStyle = '#1a1410';
    for (let i = 0; i < 6; i++) { c.save(); c.translate(78, 92); c.rotate(-2.6 + i * 0.85); c.beginPath(); c.ellipse(26, 0, 30, 6, 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
    // 2: mountains over a lake
    sky(256, '#6ea4d8', '#d6e6f0');
    c.fillStyle = '#5a6f88'; c.beginPath(); c.moveTo(256, 160); c.lineTo(320, 70); c.lineTo(370, 120); c.lineTo(420, 52); c.lineTo(512, 150); c.lineTo(512, 160); c.fill();
    c.fillStyle = '#f2f4f6'; c.beginPath(); c.moveTo(405, 72); c.lineTo(420, 52); c.lineTo(436, 72); c.lineTo(424, 68); c.fill();
    c.fillStyle = '#2f5a3a'; c.fillRect(256, 150, 256, 22);
    c.fillStyle = '#4a7aa0'; c.fillRect(256, 172, 256, 84);
    c.fillStyle = 'rgba(90,111,136,0.5)'; c.beginPath(); c.moveTo(256, 172); c.lineTo(320, 240); c.lineTo(370, 205); c.lineTo(420, 256); c.lineTo(512, 182); c.lineTo(512, 172); c.fill();
    // 3: a city at dusk
    sky(512, '#20264a', '#c86a58');
    c.fillStyle = '#f6e6b0'; c.beginPath(); c.arc(700, 60, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#16141e';
    const bld = [[512, 140, 30], [544, 100, 26], [572, 160, 34], [608, 80, 22], [632, 120, 40], [674, 150, 24], [700, 96, 30], [732, 130, 36]];
    for (const [x, y, w] of bld) c.fillRect(x, y, w, 256 - y);
    c.fillStyle = '#f2c86a';
    for (const [x, y, w] of bld) for (let yy = y + 8; yy < 240; yy += 14) for (let xx = x + 5; xx < x + w - 5; xx += 9) if ((xx * 7 + yy * 13) % 5 < 2) c.fillRect(xx, yy, 4, 6);
  });
}

// shutter: click + motor whirr (WebAudio; the context is made on the first click)
let audio = null;
function shutterSound() {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime, out = audio.destination;
    const click = audio.createOscillator(), cv = audio.createGain();
    click.type = 'square'; click.frequency.value = 1800; cv.gain.setValueAtTime(0.05, t); cv.gain.exponentialRampToValueAtTime(1e-4, t + 0.04);
    click.connect(cv).connect(out); click.start(t); click.stop(t + 0.05);
    const motor = audio.createOscillator(), mv = audio.createGain();
    motor.type = 'sawtooth'; motor.frequency.setValueAtTime(140, t + 0.1); motor.frequency.linearRampToValueAtTime(110, t + 1.2);
    mv.gain.setValueAtTime(1e-4, t + 0.08); mv.gain.linearRampToValueAtTime(0.018, t + 0.15); mv.gain.setValueAtTime(0.018, t + 1.1); mv.gain.exponentialRampToValueAtTime(1e-4, t + 1.3);
    motor.connect(mv).connect(out); motor.start(t + 0.08); motor.stop(t + 1.35);
  } catch { /* no audio: the camera still works */ }
}

function makePolaroid636() {
  const root = new THREE.Group();
  // photo (paper background #dfe1e4, cool light): body warm black #232017…#241d1b, front panel #1a150a glossier,
  // flash face #0c0500, flash window warm silver #846f47, "closeup" blue #28627f, arrows grey-teal #6b8c8f.
  // Hexes slightly lifted and desaturated: pure black reads as a hole under the warm hall light
  const body = plastic(0x1d1c1a, 0.55, { envMapIntensity: 0.45 });
  const panel = plastic(0x161513, 0.28, { envMapIntensity: 0.6 });
  const grey = plastic(0x8a9496, 0.4, { envMapIntensity: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x07090c, roughness: 0.04, envMapIntensity: 1.4 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x3a0e0c, emissive: 0xff2010, emissiveIntensity: 0, roughness: 0.3 });

  const TOPY = pedestal(root, { w: 4.8, d: 5.6, top: 0.5, z: 0 });
  const g = at(new THREE.Group(), 0, TOPY, m(-55), root);   // camera; the taken print lies in front of it

  /* ---------------- body, flash bar ---------------- */
  g.add(shadowed(new THREE.Mesh(sideExt(profile(), W, BEV, 3), body)));
  const flashHead = rgeo(m(155), m(48), m(34), m(5), 3).translate(0, m(163), m(9));
  const arms = [-75, 75].map(x => rgeo(m(4), m(34), m(24), m(1.5)).translate(m(x), m(124), m(8)));
  const strut = rgeo(m(28), m(26), m(22), m(2)).translate(m(3), m(128), m(7));
  const hood = rgeo(m(32), m(12), m(15), m(3)).translate(m(2), m(119), m(25));   // viewfinder hood over the lens face
  const shutterBox = rgeo(m(12), m(30), m(22), m(3)).translate(m(-78), m(51), m(31));
  g.add(shadowed(merged([flashHead, ...arms, strut, hood, shutterBox], body, true)));

  // glossy front plates: the lens face panel, the flash face
  const plates = [
    rgeo(m(132), m(52), m(1.6), m(5)).translate(m(1), m(89), m(30.6)),
    rgeo(m(136), m(32), m(1.2), m(3)).translate(0, m(164), m(26.2)),
    new THREE.CylinderGeometry(m(17), m(17.5), m(6), seg(40, 16)).rotateX(Math.PI / 2).translate(m(2.4), m(92.4), m(33)),  // lens barrel
  ];
  g.add(merged(plates, panel));

  const darks = [];
  darks.push(place(rgeo(m(128), m(3), m(1), m(1.2)), m(2), m(67), m(31.6)));                  // groove along the panel's foot
  darks.push(place(rgeo(m(126), m(20), m(2), m(3)), m(-0.6), m(15), m(SLOT.z + 2.3)));       // print slot: recessed band…
  darks.push(place(rgeo(m(118), m(7), m(2), m(2.5)), m(-0.6), m(SLOT.y), m(SLOT.z + 2.9)));  // …and the opening
  darks.push(place(rgeo(m(26), m(25), m(1.2), m(2.5)), m(48), m(100), m(31.6)));              // viewfinder window
  darks.push(place(rgeo(m(12), m(12), m(1.2), m(1.5)), m(39.6), m(73), m(31.6)));             // electric eye
  darks.push(place(new THREE.CylinderGeometry(m(13), m(13), m(1), seg(32, 12)).rotateX(Math.PI / 2), m(2.4), m(92.4), m(36.1))); // lens ring
  darks.push(place(rgeo(m(10), m(1.2), m(14), m(0.5)), 0, m(SLOT.y + 3.7), m(SLOT.z - 3)));  // dark throat behind the slot
  g.add(merged(darks, GROOVE));

  const lens = at(new THREE.Mesh(new THREE.SphereGeometry(m(15), seg(32, 12), seg(12, 6), 0, Math.PI * 2, 0, 0.62), glass), m(2.4), m(92.4), m(24.5), g);
  lens.rotation.x = Math.PI / 2;
  // viewfinder glass
  g.add(new THREE.Mesh(rgeo(m(22), m(20), m(0.8), m(2)).translate(m(48), m(100), m(32.4)), glass));
  // small grey parts: the close-up lever, the two lighten / darken buttons
  g.add(merged([
    rgeo(m(5), m(3), m(3), m(1)).translate(m(-54), m(71), m(32.4)),
    rgeo(m(11), m(4.2), m(2), m(1)).translate(m(-5.5), m(68.8), m(32.6)),
    rgeo(m(13), m(4.2), m(2), m(1)).translate(m(7.8), m(68.8), m(32.6)),
  ], grey));
  const led = at(new THREE.Mesh(new THREE.SphereGeometry(m(1.4), seg(10, 6), seg(6, 4)), ledMat), m(46.8), m(108.6), m(32.6), g);
  led.scale.z = 0.4;

  // the shutter button on the front of the left block (pressed in toward −z)
  const shutter = shadowed(new THREE.Mesh(rgeo(m(9), m(13), m(5), m(2)), panel));
  shutter.position.set(m(-78), m(55), m(43)); shutter.userData.btn = true; g.add(shutter);
  const SHUT_Z = shutter.position.z;

  /* ---------------- decals: one atlas for every print on the body ---------------- */
  const A = decalAtlas(512, 256, (c) => {
    c.textBaseline = 'middle';
    c.fillStyle = '#d6d6d2'; c.font = '600 54px "Helvetica Neue", Arial, sans-serif'; c.fillText('Polaroid', 8, 36);
    // 636 with the line under it, the red tulip and "closeup"
    c.fillStyle = '#d0d0cc'; c.font = '400 40px "Courier New", monospace'; c.fillText('6 3 6', 276, 26);
    c.fillRect(262, 50, 140, 2.5);
    const tulip = (x, y, s, col) => {
      c.fillStyle = col; c.beginPath();
      c.moveTo(x - s, y - s * 0.4); c.lineTo(x - s * 0.45, y - s * 0.05); c.lineTo(x, y - s * 0.7); c.lineTo(x + s * 0.45, y - s * 0.05); c.lineTo(x + s, y - s * 0.4);
      c.quadraticCurveTo(x + s * 0.9, y + s * 0.6, x, y + s * 0.6); c.quadraticCurveTo(x - s * 0.9, y + s * 0.6, x - s, y - s * 0.4); c.fill();
      c.fillRect(x - s * 0.08, y + s * 0.5, s * 0.16, s * 0.6);
    };
    tulip(22, 86, 15, '#d03a2a');
    c.fillStyle = '#3a8ab8'; c.font = '800 42px "Arial Rounded MT Bold", Arial, sans-serif'; c.fillText('close', 44, 88);
    c.font = '400 42px "Arial Rounded MT Bold", Arial, sans-serif'; c.fillText('up', 150, 88);
    // distance marks: a tree for 4 ft – ∞, a tulip for 2 – 4 ft
    c.fillStyle = '#b8b8b4'; c.font = '600 17px Arial, sans-serif';
    c.beginPath(); c.moveTo(12, 130); c.lineTo(4, 146); c.lineTo(20, 146); c.fill(); c.fillRect(10.5, 146, 3, 6);
    c.fillText('4FT-∞', 26, 136); c.fillText('1.2M-∞', 26, 154);
    tulip(150, 140, 7, '#b8b8b4');
    c.fillText('2-4 FT', 164, 136); c.fillText('.6-1.2M', 164, 154);
    // lighten / darken arrows
    c.fillStyle = '#2a2a2a';
    c.beginPath(); c.moveTo(300, 145); c.lineTo(318, 133); c.lineTo(318, 157); c.fill(); c.fillRect(318, 141, 14, 8);
    c.beginPath(); c.moveTo(400, 145); c.lineTo(382, 133); c.lineTo(382, 157); c.fill(); c.fillRect(368, 141, 14, 8);
    // the flash window: warm silver fresnel, vertical ribs, a brighter tube band
    c.save(); c.translate(0, 176);
    const fw = c.createLinearGradient(0, 0, 0, 80); fw.addColorStop(0, '#6e5f44'); fw.addColorStop(0.45, '#a8987a'); fw.addColorStop(1, '#5a4c34');
    c.fillStyle = fw; c.fillRect(0, 0, 200, 80);
    for (let x = 0; x < 200; x += 6) { c.fillStyle = x % 12 ? 'rgba(255,255,255,0.18)' : 'rgba(60,40,20,0.22)'; c.fillRect(x, 0, 3, 80); }
    c.fillStyle = 'rgba(255,240,210,0.3)'; c.fillRect(0, 30, 200, 10);
    c.strokeStyle = '#3a3020'; c.lineWidth = 4; c.strokeRect(2, 2, 196, 76);
    c.restore();
  });
  const FZ = 26.85, PZ = 31.45;                       // flash face, lens-face panel (mm)
  g.add(merged([
    A.geo([0, 8, 240, 56], m(41), m(9.6), m(-40), m(168), m(FZ)),
    A.geo([256, 2, 160, 56], m(20), m(7), m(-36), m(107.2), m(PZ)),
    A.geo([0, 64, 210, 46], m(41), m(9), m(-41.6), m(99.3), m(PZ)),
    A.geo([0, 120, 110, 44], m(16), m(6.4), m(-53.4), m(79), m(PZ)),
    A.geo([140, 120, 120, 44], m(17.4), m(6.4), m(-23.8), m(79), m(PZ)),
    A.geo([290, 128, 50, 34], m(8), m(3.6), m(-5.5), m(68.8), m(33.7)),
    A.geo([360, 128, 50, 34], m(8), m(3.6), m(7.8), m(68.8), m(33.7)),
  ], A.mat));
  // flash window: its own material so it can flash (emissive colour only — same kind as the key atlases)
  const flashMat = new THREE.MeshStandardMaterial({ map: A.mat.map, roughness: 0.25, emissive: 0xfff4e0, emissiveIntensity: 0 });
  g.add(new THREE.Mesh(A.geo([0, 176, 200, 80], m(49), m(28), m(39), m(165), m(FZ + 0.1)), flashMat));

  /* ---------------- the print ---------------- */
  const pics = printPictures(); pics.repeat.set(1 / 3, 1);
  const printMat = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.6 });
  const imgMat = new THREE.MeshStandardMaterial({ map: pics, roughness: 0.15, envMapIntensity: 0.6, color: 0x26302a });
  // local frame: the leading edge at z = 0, the print behind it (−z), image side up; the image top leads out
  const print = new THREE.Group(); print.visible = false; g.add(print);
  const card = new THREE.Mesh(rgeo(m(PRINT.w), m(PRINT.t), m(PRINT.l), m(0.4), 1).translate(0, 0, -m(PRINT.l / 2)), printMat);
  card.castShadow = true; card.userData.btn = true; print.add(card);
  const img = new THREE.Mesh(new THREE.PlaneGeometry(m(PRINT.img), m(PRINT.img)).rotateX(-Math.PI / 2).rotateY(Math.PI)
    .translate(0, m(PRINT.t / 2 + 0.05), -m(PRINT.top + PRINT.img / 2)), imgMat);
  img.userData.btn = true; print.add(img);
  const IN = { x: 0, y: SLOT.y, z: SLOT.z - 4, ry: 0 };            // leading edge just inside the slot
  const DROP = { x: 22, y: PRINT.t / 2 + 0.1, z: 80, ry: Math.PI + 0.2 };   // on the pedestal in front, turned to the visitor

  root.add(contactShadows([
    [0, 0.004, 0, 5.4, 6.2],
    [0, TOPY + 0.003, m(-55), m(170), m(135)],
  ]));

  /* ---------------- behaviour ---------------- */
  const DEV0 = new THREE.Color(0x26302a), DEV1 = new THREE.Color(0xffffff);
  let powered = false, flash = 0, press = 0, state = 'none', t = 0, devT = -1, devShown = -1, shot = 0;
  const setPrint = (x, y, z, ry) => { print.position.set(m(x), m(y), m(z)); print.rotation.y = ry; };
  const fire = () => {
    press = 0.18;
    if (!powered || state === 'eject') return;      // no battery / busy: the button just clicks
    shutterSound(); flash = 1;
    pics.offset.x = (shot++ % 3) / 3;
    imgMat.color.copy(DEV0); devT = 0; devShown = -1;
    state = 'eject'; t = 0; print.visible = true; setPrint(IN.x, IN.y, IN.z, 0);
  };
  const take = () => { if (state === 'out') { state = 'drop'; t = 0; } };
  return {
    group: root, screens: [],
    view: { y: 1.9, dist: 11.5 },
    hint: 'POWER arms the flash · the shutter (left block, or Space) takes a picture — the print rolls out and develops · click the print to put it down',
    keys: [['Space', 'shutter']],
    onPower(on) { powered = on; ledMat.emissiveIntensity = on ? 2 : 0; ledMat.color.set(on ? 0xff3a28 : 0x3a0e0c); },
    tick(now, dt) {
      let moving = false;
      if (press > 0) { press = Math.max(0, press - dt); shutter.position.z = SHUT_Z - m(2.2) * Math.sin((press / 0.18) * Math.PI); moving = true; }
      if (flash > 0) { flash = Math.max(0, flash - dt * 4); flashMat.emissiveIntensity = 6 * flash * flash; moving = true; }
      if (state === 'eject') {                       // the rollers push the print out over ~1.4 s (after the shutter)
        t += dt; const k = Math.min(1, Math.max(0, (t - 0.35) / 1.4));
        setPrint(IN.x, IN.y, IN.z + (OUT + 4) * k, 0); moving = true;
        if (k === 1) state = 'out';
      } else if (state === 'drop') {                 // lifted out and laid on the pedestal
        t += dt; const k = Math.min(1, t / 0.8), e = k * k * (3 - 2 * k);
        const sz = SLOT.z + OUT, lift = Math.sin(k * Math.PI) * 30;
        setPrint(IN.x + (DROP.x - IN.x) * e, IN.y + (DROP.y - IN.y) * e + lift, sz + (DROP.z - sz) * e, DROP.ry * e);
        moving = true; if (k === 1) state = 'down';
      }
      if (devT >= 0) {                               // developing: grey-green → the picture over ~10 s, 10 steps a second
        devT += dt; const k = Math.min(1, devT / 10), step = Math.round(k * 100);
        if (step !== devShown) { devShown = step; const e = k * k * (3 - 2 * k); imgMat.color.copy(DEV0).lerp(DEV1, e); moving = true; }
        if (k === 1) devT = -1;
      }
      return moving;
    },
    onPointer(type, pick) {
      if (type !== 'down') return;
      const hit = pick([shutter, card, img]);
      if (!hit) return false;
      if (hit.object === shutter) { fire(); return true; }
      take(); return true;
    },
    onKey(e, down) {
      if (e.code !== 'Space') return false;
      if (down && !e.repeat) fire();
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/polaroid-636.js'] = { default: makePolaroid636 };
})();
