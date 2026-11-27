// lib/exhibits/canon-bj10.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'canon-bj10' (catalog id = file name): export default builder → { group, screens, lid, view, onPower, … }.
// Canon BJ-10 as the museum shows it (docs/exhibits/29-…/photo.webp; the label reads BJ-10sx): the light grey portable
// bubble-jet printer with its cover opened up as the paper rest (ribbed inside), the dark slot with the print carriage
// in front of the hinge, the top cover with its seam and clips, Canon and BUBBLE JET PRINTER BJ-10sx on the front,
// the raised control strip — POWER, three LEDs, five buttons with small blue labels above.
// The cover opens when the room is entered (ex.lid) and opens / closes on a click. Works: POWER, ON LINE; FF prints a
// self-test page — the carriage sweeps, the sheet feeds down from the rest and comes out over the front line by line;
// LF feeds a line, ECONOMY prints grey, LOAD puts a fresh sheet on the rest. With the cover shut the ERROR LED blinks.
const THREE = MUSEUM.mod['three'];
const { plastic, GROOVE, rgeo, bgeo, place, merged, contactShadows, at, shadowed, canvasTex } = MUSEUM.mod['lib/kit/core.js'];
const { pedestal, keyPad } = MUSEUM.mod['lib/kit/handheld.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// photo: body x 100…1020 px for 310 mm (0.337 mm/px, x0 = 560 px); depth from the top (500…830 px = 216 mm, 0.655 mm/px)
const S = 1.4 / 100, m = (mm) => mm * S;             // shown 1.4× life size
const W = 310, D = 216, H = 44;                       // body (mm); top at H
const HINGE = { y: 46.5, z: -100 }, LID = { w: 248, l: 136, t: 3 };
const OPEN = -1.78, CLOSED = 0;                       // cover rotation about the hinge (rad): opened past vertical
const SLOT = { x: 9, w: 214, z0: -98, z1: -66 };      // the dark opening in front of the hinge (mm)
const PAGE = { w: 210, l: 297 }, LINE = 8, TOPM = 18; // A4 sheet, line pitch, top margin (mm)

// side profile (z forward, y up), extruded along x; the bevel grows it by BEV, the points are shrunk by it
const BEV = 2.5;
function profile() {
  const s = new THREE.Shape(), b = BEV, P = (z, y) => s.lineTo(m(z), m(y)), Q = (cz, cy, z, y) => s.quadraticCurveTo(m(cz), m(cy), m(z), m(y));
  s.moveTo(m(-D / 2 + b + 3), m(b));
  P(D / 2 - b - 3, b); Q(D / 2 - b, b, D / 2 - b, b + 3);
  P(D / 2 - b, 30); Q(D / 2 - b, H - b, D / 2 - b - 12, H - b);   // the rounded front edge
  P(-D / 2 + b + 3, H - b); Q(-D / 2 + b, H - b, -D / 2 + b, H - b - 3);
  P(-D / 2 + b, b + 3); Q(-D / 2 + b, b, -D / 2 + b + 3, b);
  return s;
}
const sideExt = (shape, w, bev) => new THREE.ExtrudeGeometry(shape, {
  depth: m(w - 2 * bev), bevelEnabled: true, bevelThickness: m(bev), bevelSize: m(bev), bevelSegments: seg(2, 1), curveSegments: seg(12, 5),
}).translate(0, 0, -m(w / 2 - bev)).rotateY(-Math.PI / 2);

// the self-test page: a header, then the classic rotating ASCII ripple
const TEXT = (() => {
  const L = ['Canon BJ-10sx   BUBBLE JET PRINTER', 'Self test  ·  360 dpi  ·  64 nozzles', '', 'Sigma Software · Computer Museum', 'Virtual 3D collection — exhibit 29', ''];
  const cs = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join('');
  for (let i = 0; L.length < 31; i++) L.push((cs + cs).slice(i % 94, i % 94 + 40));
  return L;
})();

let audio = null;
function buzz(d = 0.2, f = 520) {                     // the head's sweep: a soft buzz
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
    o.type = 'square'; o.frequency.value = f; v.gain.setValueAtTime(0.008, t); v.gain.setValueAtTime(0.008, t + d * 0.8); v.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch { /* no audio: the printer still prints */ }
}

function makeCanonBJ10() {
  const root = new THREE.Group();
  // photo (paper background #dfe2e4, neutral): top #babbbb, cover in its own shade #999c92 (a touch greener, yellowed
  // spots), buttons #949789, opening #343536, logos blue-grey. Hexes desaturated: the warm hall light yellows them
  const body = plastic(0xb0b3ae, 0.6, { envMapIntensity: 0.5 });
  const cover = plastic(0xaeb0a6, 0.62, { envMapIntensity: 0.5 });
  const mech = new THREE.MeshStandardMaterial({ color: 0x3a3b3d, roughness: 0.5 });
  const paperMat = new THREE.MeshStandardMaterial({ map: null, roughness: 0.85 });
  const led = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: 0.3 });
  const LED_OFF = new THREE.MeshStandardMaterial({ color: 0x3c3e38, roughness: 0.3 }), LED_G = led(0x40e060), LED_O = led(0xff8a1c);

  const TOPY = pedestal(root, { w: 5.6, d: 6.6, top: 0.5, z: 0 });
  const g = at(new THREE.Group(), 0, TOPY, m(-55), root);

  /* ---------------- body ---------------- */
  const hinges = [-1, 1].map(sx => rgeo(m(16), m(9), m(14), m(3)).translate(m(sx * (LID.w / 2 + 9)), m(H + 2), m(HINGE.z)));
  const strip = rgeo(m(214), m(2.6), m(15), m(1.2)).translate(m(-2), m(H + 0.6), m(92));    // the raised control strip
  g.add(shadowed(merged([sideExt(profile(), W, BEV), ...hinges], body, true)));
  g.add(merged([strip], body));

  const darks = [
    place(bgeo(m(SLOT.w), m(0.4), m(SLOT.z1 - SLOT.z0)), m(SLOT.x), m(H + 0.05), m((SLOT.z0 + SLOT.z1) / 2)),  // the opening
    place(bgeo(m(286), m(0.3), m(0.9)), 0, m(H + 0.02), m(36)),                                                // cover seam
    place(bgeo(m(W - 2), m(1), m(0.4)), 0, m(19), m(D / 2 + 0.05)),                                            // seam round the base
    ...[-1, 1].map(sx => place(bgeo(m(4), m(0.4), m(6)), m(sx * 138), m(H + 0.05), m(38))),                     // cover clips
  ];
  g.add(merged(darks, GROOVE));
  // inside the opening: the platen roller and the guide shaft, the carriage with the cartridge (moves)
  g.add(merged([
    new THREE.CylinderGeometry(m(5), m(5), m(200), seg(16, 8)).rotateZ(Math.PI / 2).translate(m(SLOT.x), m(H - 3), m(-74)),
    new THREE.CylinderGeometry(m(1.6), m(1.6), m(204), seg(8, 6)).rotateZ(Math.PI / 2).translate(m(SLOT.x), m(H - 1), m(-90)),
  ], mech));
  const carriage = new THREE.Mesh(rgeo(m(30), m(12), m(22), m(2)), mech);
  carriage.position.set(m(-80), m(H - 4.5), m(-84)); g.add(carriage);

  /* ---------------- the cover (paper rest) ---------------- */
  const lid = at(new THREE.Group(), 0, m(HINGE.y), m(HINGE.z), g);
  const lidParts = [rgeo(m(LID.w), m(LID.t), m(LID.l), m(1.2)).translate(0, m(LID.t / 2), m(LID.l / 2))];
  for (const sx of [-1, 1]) lidParts.push(bgeo(m(3), m(2.5), m(LID.l - 2)).translate(m(sx * (LID.w / 2 - 1.5)), m(-1.2), m(LID.l / 2)));
  lidParts.push(bgeo(m(LID.w - 6), m(2.5), m(3)).translate(0, m(-1.2), m(LID.l - 1.5)));
  const lidMesh = shadowed(merged(lidParts, cover, true)); lidMesh.userData.btn = true; lid.add(lidMesh);
  // ribs of the paper rest (upper part, as on the photo): their own mesh without shadow casting — thin ribs in the
  // shadow map broke into dashes on the plate
  const ribs = []; for (let x = -108; x <= 108; x += 9) ribs.push(bgeo(m(1.6), m(1.6), m(LID.l * 0.6)).translate(m(x), m(-0.8), m(LID.l * 0.67)));
  lid.add(merged(ribs, cover));

  /* ---------------- decals ---------------- */
  const A = decalAtlas(512, 128, (c) => {
    c.textBaseline = 'middle';
    c.fillStyle = '#56618c'; c.font = 'italic 700 46px Georgia, "Times New Roman", serif'; c.fillText('Canon', 4, 30);
    c.fillStyle = '#5c668e'; c.font = '600 13px Arial, sans-serif'; c.fillText('B U B B L E   J E T   P R I N T E R', 180, 34);
    c.font = 'italic 800 40px Arial, sans-serif'; c.fillText('BJ-10', 382, 28); c.font = 'italic 700 22px Arial, sans-serif'; c.fillText('sx', 470, 36);
    c.fillStyle = '#4f64b8'; c.font = '600 13px Arial, sans-serif';
    ['POWER', 'ERROR', 'ON LINE', 'ECONOMY', 'LF', 'FF', 'LOAD'].forEach((t, i) => c.fillText(t, i * 72 + 4, 90));
  });
  const BX = [-20, 1.7, 23.6, 45.5, 67.4];            // button centres (mm), POWER at −67, LEDs −54 −44 −34
  const dec = [
    A.geo([0, 4, 150, 52], m(38), m(13), m(-118), m(H + 0.06), m(68), true),
    A.geo([176, 4, 336, 56], m(92), m(15), m(104), m(H + 0.06), m(70), true),
    A.geo([0, 80, 66, 20], m(15), m(4.5), m(-67), m(H + 0.06), m(80), true),
    A.geo([72, 80, 66, 20], m(15), m(4.5), m(-44), m(H + 0.06), m(80), true),
    ...BX.map((x, i) => A.geo([(i + 2) * 72, 80, 70, 20], m(15), m(4.3), m(x), m(H + 0.06), m(80), true)),
  ];
  g.add(merged(dec, A.mat));

  /* ---------------- keys, LEDs ---------------- */
  const keys = [{ name: 'POWER', x: m(-67), z: m(93), w: m(21), d: m(6.5), h: m(2.4), r: m(3), color: '#9c9e93' }];
  ['ON LINE', 'ECONOMY', 'LF', 'FF', 'LOAD'].forEach((n, i) => keys.push({ name: n, x: m(BX[i]), z: m(93), w: m(20), d: m(5.5), h: m(2.2), r: m(2.6), color: '#9a9c90' }));
  for (const k of keys) k.y = m(H + 1.9);
  const pad = keyPad(keys, { cols: 6, cw: 32, ch: 16, roughness: 0.55, envMapIntensity: 0.5, depth: m(1.2), shade: 0.12 });
  pad.mesh.userData.btn = true; g.add(pad.mesh);
  const ledGeo = new THREE.CylinderGeometry(m(1.4), m(1.4), m(0.8), seg(10, 6));
  const leds = [-54, -44, -34].map(x => at(new THREE.Mesh(ledGeo, LED_OFF), m(x), m(H + 2.1), m(93), g));

  /* ---------------- the sheet: a strip bent along the paper path ---------------- */
  // path (x = 0, y, z in mm): up the rest → into the slot → under the head → out over the top → over the front edge
  // → flat on the pedestal. The sheet's leading edge sits at arclength `lead`; every row of the strip follows the path.
  const up = new THREE.Vector3(0, -Math.sin(OPEN), Math.cos(OPEN));   // along the opened rest
  const P1 = new THREE.Vector3(0, m(H + 3), m(-91));
  const curve = new THREE.CatmullRomCurve3([
    P1.clone().addScaledVector(up, m(340)), P1.clone().addScaledVector(up, m(60)), P1,
    new THREE.Vector3(0, m(H - 8), m(-80)), new THREE.Vector3(0, m(H + 1), m(-62)), new THREE.Vector3(0, m(H + 5), m(40)),
    new THREE.Vector3(0, m(H + 3), m(128)), new THREE.Vector3(0, m(16), m(158)), new THREE.Vector3(0, m(0.8), m(196)), new THREE.Vector3(0, m(0.8), m(460)),
  ], false, 'centripetal');
  const CL = curve.getLength(), sAt = (p) => { // arclength of the path point nearest p (coarse search, build time only)
    let best = 0, bd = Infinity; const q = new THREE.Vector3();
    for (let i = 0; i <= 2000; i++) { curve.getPointAt(i / 2000, q); const d = q.distanceToSquared(p); if (d < bd) { bd = d; best = (i / 2000) * CL; } }
    return best;
  };
  const S_SLOT = sAt(P1), S_OUT = sAt(new THREE.Vector3(0, m(H + 1), m(-62)));
  const ROWS = seg(80, 40), sheetGeo = new THREE.PlaneGeometry(m(PAGE.w), m(PAGE.l), 1, ROWS);
  const sheet = new THREE.Mesh(sheetGeo, paperMat); sheet.castShadow = false; sheet.receiveShadow = true; g.add(sheet);
  const pageTex = canvasTex(420, 594, (c) => { c.fillStyle = '#f6f5f0'; c.fillRect(0, 0, 420, 594); });
  pageTex.repeat.x = -1; pageTex.offset.x = 1;      // the strip's x is flipped (face up): unmirror the print
  paperMat.map = pageTex;
  const pctx = pageTex.image.getContext('2d');       // keeps canvasTex's scale: draw in 0.5 mm units
  const tp = new THREE.Vector3(), tt = new THREE.Vector3(), side = new THREE.Vector3(1, 0, 0), nrm = new THREE.Vector3();
  function layout(lead) {                             // rows of the strip onto the path (only while the sheet moves)
    const pos = sheetGeo.attributes.position, half = m(PAGE.w / 2);
    for (let j = 0; j <= ROWS; j++) {
      const s = Math.min(CL, Math.max(0, lead - m(PAGE.l) * (j / ROWS)));
      curve.getPointAt(s / CL, tp); curve.getTangentAt(s / CL, tt);
      nrm.crossVectors(tt, side).normalize();        // paper normal: lift it 0.4 mm off whatever it lies on
      tp.addScaledVector(nrm, m(0.4));
      pos.setXYZ(j * 2, half, tp.y, tp.z); pos.setXYZ(j * 2 + 1, -half, tp.y, tp.z);   // x flipped: the printed face points up
    }
    pos.needsUpdate = true; sheetGeo.computeVertexNormals(); sheetGeo.computeBoundingSphere();
  }
  // PlaneGeometry rows run top (v = 1, the page top = leading edge) → bottom: row j = j-th row from the top ✓

  root.add(contactShadows([
    [0, 0.004, 0, 6.0, 7.0],
    [0, TOPY + 0.003, m(-55), m(W + 30), m(D + 30)],
  ]));

  /* ---------------- behaviour ---------------- */
  let powered = false, online = false, economy = false, blink = 0, lidTarget = null;
  let lead = S_SLOT, leadTarget = S_SLOT, line = 0, state = 'idle', sweep = 0, dir = 1;
  let sheetOn = false;                                // the rest is empty, as on the photo: FF or LOAD feeds a sheet
  const clearPage = () => { pctx.fillStyle = '#f6f5f0'; pctx.fillRect(0, 0, 420, 594); pageTex.needsUpdate = true; };
  const printLine = (k) => {
    pctx.fillStyle = economy ? '#7a7a7a' : '#1a1a1a';
    pctx.font = k < 2 ? '700 15px "Courier New", monospace' : '400 14px "Courier New", monospace';
    pctx.textBaseline = 'top'; pctx.fillText(TEXT[k], 28, (TOPM + k * LINE) * 2);
    pageTex.needsUpdate = true;
  };
  const lidOpen = () => lid.rotation.x < (OPEN + CLOSED) / 2;
  const setLeds = () => {
    leds[0].material = powered ? LED_G : LED_OFF;
    leds[1].material = powered && online ? LED_G : LED_OFF;
    leds[2].material = powered && blink > 0 && Math.floor(blink * 4) % 2 ? LED_O : LED_OFF;
  };
  const fail = () => { blink = 2; };                  // cover shut: ERROR blinks for 2 s
  const load = () => { if (state === 'print') return; clearPage(); line = 0; lead = leadTarget = S_SLOT; state = 'idle'; sheetOn = true; layout(lead); sheet.visible = lidOpen(); };
  const action = (name) => {
    if (name === 'POWER') return 'power';
    if (!powered) return true;
    if (name === 'ON LINE') online = !online;
    else if (name === 'ECONOMY') economy = !economy;
    else if (name === 'LOAD') load();
    else if (!lidOpen() && state === 'idle') fail();
    else if (name === 'FF') {
      if ((state === 'done' || !sheetOn) && online) load();
      if (state === 'idle' && online) { state = 'print'; line = 0; sweep = 0; }
      else if (state === 'fed') { state = 'eject'; leadTarget = S_OUT + m(PAGE.l + 12); }
    } else if (name === 'LF' && (state === 'idle' || state === 'fed') && leadTarget < S_OUT + m(PAGE.l)) { leadTarget += m(LINE); state = 'fed'; }
    setLeds();
    return true;
  };
  layout(lead);
  let gest = null;
  return {
    group: root, screens: [],
    lid: { obj: lid, open: OPEN, closed: CLOSED },
    view: { y: 1.2, dist: 10.5 },
    hint: 'Click the cover to open / close it · POWER, then FF prints a self-test page (ON LINE must be lit) · LF feeds a line · LOAD puts a new sheet on the rest',
    keys: [['P', 'FF — print / eject'], ['L', 'LF'], ['O', 'ON LINE'], ['N', 'LOAD a new sheet'], ['C', 'cover']],
    onPower(on) { powered = on; online = on; if (!on && state === 'print') state = 'fed'; setLeds(); },
    tick(now, dt) {
      let moving = pad.tick(dt);
      if (lidTarget !== null) {                       // cover click: our own animation (the room opens it on entry)
        const d = lidTarget - lid.rotation.x;
        lid.rotation.x = Math.abs(d) < 1e-3 ? lidTarget : lid.rotation.x + Math.sign(d) * Math.min(Math.abs(d), dt * 2.6);
        if (lid.rotation.x === lidTarget) lidTarget = null;
        moving = true;
      }
      const showIdle = state !== 'idle' || lidOpen();
      if (sheet.visible !== (sheetOn && showIdle)) { sheet.visible = sheetOn && showIdle; moving = true; }
      if (state === 'print') {                        // one sweep per line, then a line feed
        sweep += dt / 0.24;
        carriage.position.x = m(SLOT.x + (dir > 0 ? -1 : 1) * 85 * (1 - 2 * Math.min(1, sweep)));
        if (sweep >= 1) {
          if (lead >= S_SLOT + m(TOPM - 4) || line > 0) { printLine(line); line++; }
          sweep = 0; dir = -dir; buzz(0.22, economy ? 440 : 520);
          leadTarget = (line === 0 ? S_SLOT + m(TOPM) : lead + m(LINE));
          if (line >= TEXT.length) { state = 'eject'; leadTarget = S_OUT + m(PAGE.l + 12); }
        }
        moving = true;
      }
      if (lead !== leadTarget) {
        const d = leadTarget - lead, v = (state === 'eject' ? m(160) : m(90)) * dt;
        lead = Math.abs(d) <= v ? leadTarget : lead + Math.sign(d) * v;
        layout(lead); moving = true;
        if (state === 'eject' && lead === leadTarget) state = 'done';
      }
      if (blink > 0) { blink = Math.max(0, blink - dt); setLeds(); moving = true; }
      return moving;
    },
    onPointer(type, pick) {
      if (type !== 'down') { if (type === 'up' && gest !== null) { pad.press(gest, false); gest = null; } return; }
      const hit = pick([pad.mesh, lidMesh]);
      if (!hit) return false;
      if (hit.object === lidMesh) {
        if (state === 'print') return true;           // not while the head is printing
        lidTarget = lidOpen() ? CLOSED : OPEN; return true;
      }
      const lp = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(lp.x, lp.z);
      if (i < 0) return false;
      gest = i; pad.press(i, true);
      return action(keys[i].name);
    },
    onKey(e, down) {
      const name = { KeyP: 'FF', KeyL: 'LF', KeyO: 'ON LINE', KeyN: 'LOAD' }[e.code];
      if (e.code === 'KeyC') { if (down && !e.repeat && state !== 'print') lidTarget = lidOpen() ? CLOSED : OPEN; return true; }
      if (!name) return false;
      const i = pad.byName.get(name);
      if (!e.repeat) pad.press(i, down);
      if (down && !e.repeat) action(name);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/canon-bj10.js'] = { default: makeCanonBJ10 };
})();
