// lib/exhibits/sega-mega-drive-2.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'sega-mega-drive-2' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Sega Mega Drive 2 as the museum shows it (docs/exhibits/21-…/photo.webp): the black console seen from above — a near
// square with chamfered corners, the big oval cartridge bay (a raised oval plateau in a dark ring) with a cartridge in
// the slot, the front panel with a dark window, the long slot with the grey POWER slider and the blue RESET, 16BIT and
// MEGA DRIVE 2 printed in grey — and two black six-button pads ("MD 2", blue START) lying beside it, nested.
// The photo shows no TV and no cables: neither does the model. Works: POWER (slider or panel) lights the red LED,
// RESET blinks it, the cartridge pulls out and goes back (locked while the power is on — the real slider blocks it),
// all pad buttons press (mouse or keyboard).
// The cartridge label is a generic sunset: the photo's game art is not reproduced.
const THREE = MUSEUM.mod['three'];
const { plastic, GROOVE, bgeo, rgeo, place, merged, contactShadows, at, shadowed } = MUSEUM.mod['lib/kit/core.js'];
const { pedestal, slab, keyPad } = MUSEUM.mod['lib/kit/handheld.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// photo: console x 405…1055 px for 220 mm (0.34 mm/px), y 200…810 px for 212 mm (0.35 mm/px, slight perspective)
const S = 1.6 / 100, m = (mm) => mm * S;            // shown 1.6× life size
const P = (s, x, z) => s.lineTo(m(x), -m(z));       // plan point (mm): shape y = −z

const H = 50;                                        // console top (mm); plateau +5, front panel +1.6
const CART = { x: 3, z: -38, out: 60 };              // cartridge in the slot; how far it pulls out (mm)

// near-square console outline with chamfered corners (mm, already shrunk by the bevel)
function chamfer(w, d, c) {
  const s = new THREE.Shape(), x = w / 2, z = d / 2;
  s.moveTo(m(-x + c), -m(z)); P(s, x - c, z); P(s, x, z - c); P(s, x, -z + c); P(s, x - c, -z);
  P(s, -x + c, -z); P(s, -x, -z + c); P(s, -x, z - c); s.closePath();
  return s;
}
const ellipse = (rx, rz, cx = 0, cz = 0, s = new THREE.Shape()) => { s.absellipse(m(cx), -m(cz), m(rx), m(rz), 0, Math.PI * 2, false); return s; };
// extruded plan shape: y0 … y0 + h (mm), bevelled edges (the bevel grows the outline by bev)
const ext = (shape, y0, h, bev, bs = 2) => new THREE.ExtrudeGeometry(shape, {
  depth: m(Math.max(0.05, h - 2 * bev)), bevelEnabled: true, bevelThickness: m(bev), bevelSize: m(bev), bevelSegments: seg(bs, 1), curveSegments: seg(40, 16),
}).translate(0, 0, m(y0 + bev)).rotateX(-Math.PI / 2);

// six-button pad outline: a crescent whose grips bend toward the player (+z); 128 × ~52 mm before the 6 mm bevel
function padShape() {
  const s = new THREE.Shape(), N = seg(72, 28), A = 64;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2, x = A * Math.cos(t), u = x / A, b = 21 + 10 * u * u;
    const z = -b * Math.sin(t) + 20 * u * u - 6;
    if (i) P(s, x, z); else s.moveTo(m(x), -m(z));
  }
  return s;
}
const PAD_TOP = 26;                                   // pad height (mm)
// local pad coordinates: x right (buttons), z toward the player; [x, z, diameter]
const PAD_BTNS = [['A', 22, 7, 10], ['B', 34, 3.5, 10], ['C', 46, 0, 10], ['X', 23, -3.5, 7.5], ['Y', 34, -6.5, 7.5], ['Z', 45, -9.5, 7.5]];
const DPAD = [-36, 1], START = [2, -9];
// photo: pad 1 above (rotated 39°), pad 2 below it turned around (209°), nested; x relative to the console centre
const PADS = [{ x: -178, z: -12, rot: THREE.MathUtils.degToRad(39) }, { x: -182, z: 60, rot: THREE.MathUtils.degToRad(209) }];

function makeMegaDrive2() {
  const root = new THREE.Group();
  // photo (paper background, cool light): body #141518…#1d1e22 with soft sheen, front panel a touch lighter and
  // glossier, pads glossy black, POWER slider light grey #a4a4a2, RESET / START blue #5a6ad0, labels grey #8a8a8a.
  // Hexes slightly lifted: pure black reads as a hole under the warm hall light
  const body = plastic(0x18191c, 0.5, { envMapIntensity: 0.45 });
  const panel = plastic(0x1f2024, 0.36, { envMapIntensity: 0.5 });
  // pads: no grain map — on the steep crescent bevel its stretched UVs alias into bands; plain Standard (the GROOVE kind)
  const padMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.3, envMapIntensity: 0.4 });
  const grey = plastic(0xa8a8a4, 0.45, { envMapIntensity: 0.5 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x3a0e0c, emissive: 0xff2010, emissiveIntensity: 0, roughness: 0.35 });

  const TOPY = pedestal(root, { w: 7.2, d: 4.6, top: 0.5, z: 0 });
  const g = at(new THREE.Group(), m(70), TOPY, m(-4), root);  // console centre; the pads lie to its left

  /* ---------------- console body: 220 × 212 × 50 mm, chamfered corners ---------------- */
  const BEV = 5;
  const bodyGeo = ext(chamfer(220 - 2 * BEV, 212 - 2 * BEV, 14), 0, H, BEV, 3);
  // the cartridge bay: a raised oval plateau (77 × 43 mm half-axes) inside a dark ring
  const plateau = ext(ellipse(77 - 2.5, 43 - 2.5, -2, -41), H - 1, 6, 2.5, 2);
  g.add(shadowed(merged([bodyGeo, plateau], body, true)));
  const panelShape = new THREE.Shape();
  panelShape.moveTo(m(-80), -m(101)); P(panelShape, 94, 101); P(panelShape, 86, 22);
  panelShape.quadraticCurveTo(m(7), -m(2), m(-72), -m(22)); panelShape.closePath();
  const panelGeo = ext(panelShape, H - 0.4, 2, 0.6, 1);
  const panelMesh = new THREE.Mesh(panelGeo, panel); panelMesh.receiveShadow = true; g.add(panelMesh);
  const PT = H + 1.6, PL = H + 5;                    // top of the front panel, of the plateau

  const darks = [];
  const ring = ellipse(84, 49, -2, -41); ring.holes.push(ellipse(79.6, 45.6, -2, -41, new THREE.Path()));
  darks.push(new THREE.ShapeGeometry(ring, seg(48, 20)).rotateX(-Math.PI / 2).translate(0, m(H + 0.05), 0));
  darks.push(place(rgeo(m(116), m(1), m(24), m(3)), m(CART.x), m(PL), m(CART.z)));           // the slot
  for (const z of [-97, -92]) darks.push(place(bgeo(m(172), m(0.8), m(1.4)), 0, m(H), m(z))); // ribs along the back edge
  darks.push(place(rgeo(m(58), m(1), m(26), m(2)), m(7), m(PT), m(33)));                       // the window
  darks.push(place(rgeo(m(124), m(1.2), m(20), m(6)), m(7), m(PT), m(61)));                    // POWER · RESET slot
  // front: two controller ports; back: AV out and DC in
  for (const x of [-62, -30]) darks.push(place(rgeo(m(24), m(9), m(2), m(2.5)), m(x), m(24), m(106)));
  for (const x of [-60, 40]) darks.push(place(new THREE.CylinderGeometry(m(6), m(6), m(2), seg(16, 8)).rotateX(Math.PI / 2), m(x), m(28), m(-106)));
  darks.push(place(new THREE.CylinderGeometry(m(2.6), m(2.6), m(0.6), seg(12, 6)), m(-55), m(PT), m(76))); // LED seat

  /* ---------------- decals: one atlas for the console, the pads and the cartridge ---------------- */
  const A = decalAtlas(512, 256, (c) => {
    c.textBaseline = 'middle';
    c.fillStyle = '#d8d8d6'; c.font = 'italic 900 44px "Arial Black", Arial, sans-serif'; c.fillText('16BIT', 10, 34);
    c.save(); c.translate(256, 0); // MEGA DRIVE with the big outlined 2
    c.strokeStyle = '#cfcfcd'; c.lineWidth = 5; c.font = 'italic 900 92px "Arial Black", Arial, sans-serif'; c.strokeText('2', 184, 34);
    c.fillStyle = '#d4d4d2'; c.font = 'italic 900 34px "Arial Black", Arial, sans-serif'; c.fillText('MEGA DRIVE', 6, 70);
    c.restore();
    c.fillStyle = '#8c8c8a'; c.font = '600 18px Arial, sans-serif';
    c.fillText('OFF', 18, 80); c.fillText('POWER', 92, 80); c.fillText('ON', 200, 80);
    c.fillText('RESET', 30, 112);
    c.fillStyle = '#cfcfcd'; c.font = 'italic 900 26px "Arial Black", Arial, sans-serif'; c.fillText('MD 2', 140, 112);
    c.fillStyle = '#b8b8b6'; c.font = '700 18px Arial, sans-serif'; c.fillText('START', 286, 112);
    c.fillStyle = '#7a7a78'; c.font = '600 17px Arial, sans-serif'; c.fillText('▲  CARTRIDGE SLOT', 22, 144);
    // the cartridge label: a generic orange sunset over dark hills
    c.save(); c.translate(256, 128);
    const sky = c.createLinearGradient(0, 0, 0, 128); sky.addColorStop(0, '#d8341c'); sky.addColorStop(0.55, '#f0601e'); sky.addColorStop(1, '#ffb43a');
    c.fillStyle = sky; c.fillRect(0, 0, 256, 128);
    const sun = c.createRadialGradient(128, 100, 4, 128, 100, 70); sun.addColorStop(0, 'rgba(255,240,150,1)'); sun.addColorStop(1, 'rgba(255,220,90,0)');
    c.fillStyle = sun; c.fillRect(0, 0, 256, 128);
    c.fillStyle = '#2a0e08'; c.beginPath(); c.moveTo(0, 128); c.lineTo(0, 104);
    for (let x = 0; x <= 256; x += 16) c.lineTo(x, 104 - 10 * Math.sin(x / 40) - (x > 150 && x < 220 ? 22 * Math.sin((x - 150) / 70 * Math.PI) : 0));
    c.lineTo(256, 128); c.closePath(); c.fill();
    c.fillStyle = '#1a1a1c'; c.fillRect(0, 0, 256, 14); c.restore();
    // the window emblem (faint, as on the photo) and the light strip in the POWER slot
    c.strokeStyle = 'rgba(150,150,150,0.55)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(6, 196); c.lineTo(46, 196); c.moveTo(82, 196); c.lineTo(122, 196); c.stroke();
    c.beginPath(); c.arc(64, 192, 14, 0, Math.PI * 2); c.moveTo(56, 210); c.lineTo(64, 178); c.lineTo(72, 210); c.stroke();
    c.fillStyle = '#7f8fb0'; c.fillRect(128, 162, 128, 6);
  });
  const dec = [
    A.geo([0, 8, 220, 52], m(34), m(8), m(-38), m(PT + 0.05), m(93), true),
    A.geo([256, 0, 256, 96], m(48), m(18), m(56), m(PT + 0.05), m(90), true),
    A.geo([0, 68, 240, 24], m(46), m(4.6), m(-28), m(PT + 0.05), m(77), true),
    A.geo([20, 100, 90, 24], m(17), m(4.5), m(51), m(PT + 0.05), m(76), true),
    A.geo([0, 132, 220, 24], m(38), m(4), m(CART.x), m(PL + 0.05), m(-14), true),
    A.geo([0, 170, 128, 50], m(46), m(18), m(7), m(PT + 0.65), m(33), true),
    A.geo([128, 160, 128, 10], m(64), m(1.4), m(12), m(PT + 0.65), m(64.5), true),
  ];
  // pad decals: placed in the pad's own frame, then turned and moved onto the pad
  const onPad = (geo, p) => geo.rotateY(p.rot).translate(m(p.x), 0, m(p.z));
  const toWorld = (p, x, z) => { const c = Math.cos(p.rot), s = Math.sin(p.rot); return [p.x + x * c + z * s, p.z - x * s + z * c]; };
  for (const p of PADS) {
    dec.push(onPad(A.geo([136, 98, 100, 28], m(14), m(4), m(-12), m(PAD_TOP + 0.05), m(-15), true), p));
    dec.push(onPad(A.geo([282, 100, 70, 24], m(9), m(3), m(START[0]), m(PAD_TOP + 0.05), m(START[1] - 5), true), p));
  }
  g.add(merged(dec, A.mat));

  /* ---------------- the pads ---------------- */
  const padGeo = ext(padShape(), 0, PAD_TOP, 7, 4);
  for (const p of PADS) {
    const mesh = shadowed(new THREE.Mesh(padGeo, padMat));
    mesh.rotation.y = p.rot; mesh.position.set(m(p.x), 0, m(p.z)); g.add(mesh);
    // the D-pad dish and the wells around the buttons
    const local = [[...DPAD, 15.5], ...PAD_BTNS.map(([, x, z, d]) => [x, z, d / 2 + 1.2])];
    for (const [x, z, r] of local) { const [wx, wz] = toWorld(p, x, z); darks.push(place(new THREE.CylinderGeometry(m(r), m(r), m(0.6), seg(24, 10)), m(wx), m(PAD_TOP), m(wz))); }
  }
  g.add(merged(darks, GROOVE));

  // every press-able button in one mesh: D-pads, A B C X Y Z, START (both pads) and RESET
  const crossGeo = (k) => {
    const a = m(13), w = m(4.5), s = new THREE.Shape();
    s.moveTo(-w, -a); s.lineTo(w, -a); s.lineTo(w, -w); s.lineTo(a, -w); s.lineTo(a, w); s.lineTo(w, w); s.lineTo(w, a);
    s.lineTo(-w, a); s.lineTo(-w, w); s.lineTo(-a, w); s.lineTo(-a, -w); s.lineTo(-w, -w); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: k.h - m(2), bevelEnabled: true, bevelThickness: m(1), bevelSize: m(0.8), bevelSegments: 2 })
      .translate(0, 0, m(1)).rotateX(-Math.PI / 2);
  };
  const arrows = (c, w, h) => { // the D-pad: faint arrow triangles on the arms
    c.fillStyle = 'rgba(160,160,160,0.35)';
    for (let i = 0; i < 4; i++) {
      c.save(); c.translate(w / 2, h / 2); c.rotate(i * Math.PI / 2);
      c.beginPath(); c.moveTo(0, -h * 0.42); c.lineTo(-w * 0.05, -h * 0.34); c.lineTo(w * 0.05, -h * 0.34); c.closePath(); c.fill(); c.restore();
    }
  };
  const keys = [];
  PADS.forEach((p, n) => {
    const key = (name, x, z, extra) => { const [wx, wz] = toWorld(p, x, z); keys.push({ name: `P${n + 1}.${name}`, x: m(wx), z: m(wz), rot: p.rot, y: m(PAD_TOP), ...extra }); };
    key('DPAD', ...DPAD, { w: m(26), d: m(26), h: m(4.5), color: '#141416', paint: arrows, make: crossGeo });
    for (const [b, x, z, d] of PAD_BTNS) key(b, x, z, { w: m(d), d: m(d), h: m(3.6), bev: m(1.4), color: '#121214' });
    key('START', ...START, { w: m(10), d: m(4.4), h: m(2.2), r: m(2), bev: m(0.8), color: '#4e60c8' });
  });
  keys.push({ name: 'RESET', x: m(51), z: m(61), y: m(PT), w: m(26), d: m(11), h: m(4.5), r: m(4.5), bev: m(1.2), color: '#5262cc' });
  const pad = keyPad(keys, { cols: 6, cw: 64, ch: 64, depth: m(1.6), roughness: 0.35, envMapIntensity: 0.55, shade: 0.12 });
  g.add(pad.mesh);

  /* ---------------- POWER slider, LED, the cartridge ---------------- */
  const SLIDE = [-38, -24];                           // slider x off / on (mm)
  const slider = shadowed(new THREE.Mesh(rgeo(m(30), m(7), m(12), m(3)), grey));
  slider.position.set(m(SLIDE[0]), m(PT + 2.5), m(61)); g.add(slider);
  at(new THREE.Mesh(new THREE.SphereGeometry(m(2.2), seg(12, 6), seg(8, 4), 0, Math.PI * 2, 0, Math.PI / 2), ledMat), m(-55), m(PT + 0.2), m(76), g);

  const cart = at(new THREE.Group(), m(CART.x), 0, m(CART.z), g);
  const cartBody = shadowed(new THREE.Mesh(rgeo(m(108), m(113), m(20), m(3)), panel));
  cartBody.position.y = m(PL + 45 - 56.5); cart.add(cartBody);
  const lines = [];
  for (let i = 0; i < 9; i++) lines.push(place(bgeo(m(1.2), m(0.6), m(14)), m(-32 + i * 8), m(PL + 45), 0)); // grip ribs on top
  cart.add(merged(lines, GROOVE));
  cart.add(new THREE.Mesh(A.geo([256, 128, 256, 128], m(90), m(36), 0, m(PL + 25), m(10.05)), A.mat));

  root.add(contactShadows([
    [0, 0.004, 0, 7.8, 5.2],
    [m(70), TOPY + 0.003, m(-4), m(240), m(232)],
    ...PADS.map(p => [m(70 + p.x), TOPY + 0.003, m(-4 + p.z), m(150), m(110)]),
  ]));

  /* ---------------- behaviour ---------------- */
  let powered = false, cartOut = false, cartY = 0, slideK = 0, jiggle = 0, blink = 0;
  const setLed = (on) => { ledMat.emissiveIntensity = on ? 2.2 : 0; ledMat.color.set(on ? 0xff3a28 : 0x3a0e0c); };
  const toggleCart = () => {
    if (powered) { jiggle = 0.35; return; }          // the POWER slider locks the cartridge
    cartOut = !cartOut;
  };
  const press = (name, down) => {
    const i = pad.byName.get(name); if (i === undefined) return;
    pad.press(i, down);
    if (name === 'RESET' && down && powered) blink = 0.3;
  };
  const KEYS = { ArrowUp: 'DPAD', ArrowDown: 'DPAD', ArrowLeft: 'DPAD', ArrowRight: 'DPAD', KeyZ: 'A', KeyX: 'B', KeyC: 'C', KeyA: 'X', KeyS: 'Y', KeyD: 'Z', Enter: 'START' };
  let gest = null;
  return {
    group: root, screens: [],
    view: { y: 0.8, dist: 11 },
    hint: 'POWER slider (or the panel button) lights the LED · click the cartridge to pull it out — locked while the power is on · press the pad buttons',
    keys: [['Arrows', 'D-pad'], ['Z X C · A S D', 'A B C · X Y Z'], ['Enter', 'START'], ['R', 'RESET'], ['E', 'cartridge out / in']],
    onPower(on) { powered = on; setLed(on); },
    tick(now, dt) {
      let moving = pad.tick(dt);
      const sTarget = powered ? 1 : 0;
      if (slideK !== sTarget) {
        slideK += Math.sign(sTarget - slideK) * Math.min(Math.abs(sTarget - slideK), dt * 6);
        slider.position.x = m(SLIDE[0] + (SLIDE[1] - SLIDE[0]) * slideK); moving = true;
      }
      const cTarget = cartOut ? m(CART.out) : 0;
      if (jiggle > 0) { jiggle = Math.max(0, jiggle - dt); cart.position.y = cartY + m(1.6) * Math.sin(jiggle * 40) * (jiggle / 0.35); moving = true; }
      else if (cartY !== cTarget) {
        const d = cTarget - cartY; cartY = Math.abs(d) < 1e-4 ? cTarget : cartY + d * Math.min(1, dt * 7);
        cart.position.y = cartY; moving = true;
      } else if (cart.position.y !== cartY) { cart.position.y = cartY; moving = true; }
      if (blink > 0) { blink = Math.max(0, blink - dt); setLed(powered && blink === 0); moving = true; }
      return moving;
    },
    onPointer(type, pick) {
      if (type !== 'down') { if (type === 'up' && gest) { press(gest, false); gest = null; } return; }
      const hit = pick([pad.mesh, slider, cartBody]);
      if (!hit) return false;
      if (hit.object === slider) return 'power';
      if (hit.object === cartBody) { toggleCart(); return true; }
      const lp = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(lp.x, lp.z);
      if (i < 0) return false;
      gest = keys[i].name; press(gest, true); return true;
    },
    onKey(e, down) {
      if (e.code === 'KeyE') { if (down && !e.repeat) toggleCart(); return true; }
      if (e.code === 'KeyR') { if (!e.repeat) press('RESET', down); return true; }
      const b = KEYS[e.code];
      if (!b) return false;
      if (!e.repeat) press(`P1.${b}`, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/sega-mega-drive-2.js'] = { default: makeMegaDrive2 };
})();
