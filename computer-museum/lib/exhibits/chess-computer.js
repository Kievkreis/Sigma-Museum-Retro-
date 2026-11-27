// lib/exhibits/chess-computer.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'chess-computer' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Soviet chess computer (80s), matched to docs/exhibits/16-…/photo.webp: a dark brown rim around a brushed-aluminium
// plate with the printed 8 × 8 sensory board (square names in the corners), red LEDs along the ranks and the files,
// the red logo, three rows of six keys (СБРОС ПУСК ПАУЗА · КНИГА ИНФ ПОМ in red outlines, the six pieces,
// ИГРА РЕД ХОД ВВОД □/■ КЛАСС) and eight mode LEDs under them. No pieces: the photo shows none. Lies on a low stand.
// It works as the real one talks: by LEDs. ПУСК plays Morphy's Opera Game (1858), showing each move by the rank and
// file LEDs and the squares; pressing a square lights its LEDs (the sensory board); ПАУЗА / СБРОС.
const THREE = MUSEUM.mod['three'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { plastic, canvasTex, contactShadows, at, shadowed, bgeo, place } = MUSEUM.mod['lib/kit/core.js'];
const { pedestal, easel, slab, keyPad } = MUSEUM.mod['lib/kit/handheld.js'];
const { roundRect } = MUSEUM.mod['lib/kit/core.js'];
const { seg } = MUSEUM.mod['lib/quality.js'];

// photo pixels: body x 237…851, y 138 (top) … 913 (bottom); board x 285.5…801.5, y 209.5…725.5 (64.5 px squares)
const KMM = 0.39;                                   // mm per photo pixel (25 mm squares)
const S = 1.3 / 100, m = (mm) => mm * S;            // shown 1.3× life size
const X = (px) => m((px - 544) * KMM), Z = (py) => m((py - 913) * KMM);
const BX = 285.5, BY = 209.5, SQ = 64.5;            // board in photo px
const FILES = 'ABCDEFGH';

// Morphy – Duke of Brunswick & Count Isouard, Paris 1858 ("the Opera Game"), as from–to squares
const OPERA = 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'.split(' ');
const sq = (s) => [s.charCodeAt(0) - 97, +s[1] - 1]; // 'e2' → [file 4, rank 1]

function makeChessComputer() {
  const root = new THREE.Group();
  // photo (paper background, cool light): rim #100a0c (dark brown-black), plate brushed aluminium ~#9a9990 with
  // reflections, dark squares near black, keys black with white legends, three red keys, red logo and outlines
  const rim = plastic(0x140c0c, 0.45, { envMapIntensity: 0.25 }), body = plastic(0x0f0a0a, 0.6, { envMapIntensity: 0.2 });

  const TOPY = pedestal(root, { w: 4.4, d: 4.4, top: 0.5, z: 0.15 });
  const W = m(614 * KMM), L = m(775 * KMM), H = m(28);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 0.42, fz: 1.95, lip: 0.1 });

  // body and the raised rim around the plate
  dev.add(shadowed(new THREE.Mesh(slab(W, L, H - m(1.5), m(12 * KMM), { bev: m(3), cz: -L / 2 }), body)));
  const ring = roundRect(W, L, m(14 * KMM)), inner = new THREE.Path();
  { const iw = m(573 * KMM), il = m(735 * KMM), r = m(5 * KMM), x0 = -iw / 2, x1 = iw / 2, y0 = -il / 2, y1 = il / 2; // hole: plate outline
    inner.moveTo(x0 + r, y0); inner.lineTo(x1 - r, y0); inner.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0); inner.lineTo(x1, y1 - r); inner.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
    inner.lineTo(x0 + r, y1); inner.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI); inner.lineTo(x0, y0 + r); inner.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5); }
  ring.holes.push(inner);
  const ringGeo = new THREE.ExtrudeGeometry(ring, { depth: m(2), bevelEnabled: true, bevelThickness: m(0.6), bevelSize: m(0.4), bevelSegments: 2, curveSegments: seg(10, 4) })
    .translate(0, 0, H - m(2.6)).rotateX(-Math.PI / 2).translate(0, 0, Z(525.5));
  dev.add(shadowed(new THREE.Mesh(ringGeo, rim)));

  // the plate: everything printed on one canvas (board, names, LED captions, outlines, logo) on brushed aluminium
  const PW = 573, PH = 735, px0 = 257.5, py0 = 158;      // plate in photo px
  const tex = canvasTex(PW * 1.6, PH * 1.6, (g) => {
    g.scale(1.6, 1.6);
    g.fillStyle = '#a8a7a0'; g.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 2600; i++) { // brushing: faint horizontal streaks
      const y = Math.random() * PH, l = 20 + Math.random() * 160, x = Math.random() * PW;
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'; g.fillRect(x, y, l, 0.6);
    }
    const bx = BX - px0, by = BY - py0;
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 0.8; g.strokeRect(bx, by, SQ * 8, SQ * 8);
    g.font = '500 9.5px Arial, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'bottom';
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const dark = (r + f) % 2 === 1, x = bx + f * SQ, y = by + r * SQ;
      if (dark) { g.fillStyle = '#1d1e20'; g.fillRect(x, y, SQ, SQ); }
      g.fillStyle = dark ? '#c9c9c6' : '#55555a'; g.fillText(`${FILES[f]}${8 - r}`, x + SQ - 3, y + SQ - 2);
    }
    g.fillStyle = '#4a4a4e'; g.font = '500 8px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let r = 0; r < 8; r++) g.fillText(String(8 - r), bx - 6, by + r * SQ + SQ * 0.5);
    for (let f = 0; f < 8; f++) g.fillText(FILES[f], bx + f * SQ + 18, 737 - py0);
    // the two red outlines around the top key row
    g.strokeStyle = '#b2453f'; g.lineWidth = 1.6;
    g.beginPath(); g.roundRect(417 - px0, 756 - py0, 184, 38, 8); g.stroke();
    g.beginPath(); g.roundRect(609.5 - px0, 756 - py0, 184, 38, 8); g.stroke();
    // mode LED captions
    g.fillStyle = '#3c3c40'; g.font = '500 9px Arial, sans-serif'; g.textAlign = 'left';
    ['□', '■', 'ИГРА', 'РЕД', 'ХОД', '+', 'ИНФ', 'ТРЕНЕР'].forEach((t, i) => g.fillText(t, 323 + i * 64.5 - px0, 879 - py0));
    // the logo: a red "A" pierced by an arrow
    g.save(); g.translate(337 - px0, 810 - py0); g.fillStyle = '#c42f2a'; g.strokeStyle = '#c42f2a'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-3, 13); g.lineTo(4, -14); g.lineTo(9, -14); g.lineTo(8, 13); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke();
    g.beginPath(); g.moveTo(-20, 0); g.lineTo(-13, -5); g.lineTo(-13, 5); g.closePath(); g.fill();
    g.beginPath(); g.arc(14, -3, 5, -Math.PI / 2, Math.PI / 2); g.stroke();
    g.restore();
  });
  const plate = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.55, envMapIntensity: 0.55 });
  const plateTop = H - m(1.2);
  dev.add(new THREE.Mesh(new THREE.PlaneGeometry(m(PW * KMM), m(PH * KMM)).rotateX(-Math.PI / 2).translate(X(px0 + PW / 2), plateTop, Z(py0 + PH / 2)), plate)).receiveShadow = true;

  // LEDs: 8 ranks, 8 files, 8 modes in one mesh with two materials; the lit ones are drawn first (groups)
  const ledOff = plastic(0x3a1210, 0.4, { envMapIntensity: 0.3 });
  const ledOn = new THREE.MeshStandardMaterial({ color: 0xff1a08, emissive: 0xff1200, emissiveIntensity: 2.4, roughness: 0.4 });
  const ledGeos = [];
  for (let r = 0; r < 8; r++) ledGeos.push(place(bgeo(m(4 * KMM), m(0.8), m(10 * KMM)), X(279.5), plateTop, Z(BY + r * SQ + 30)));       // ranks 8…1
  for (let f = 0; f < 8; f++) ledGeos.push(place(bgeo(m(10 * KMM), m(0.8), m(4 * KMM)), X(BX + f * SQ + 33), plateTop, Z(735.5)));       // files A…H
  for (let i = 0; i < 8; i++) ledGeos.push(place(new THREE.CylinderGeometry(m(4 * KMM), m(4 * KMM), m(1), seg(12, 6)).toNonIndexed(), X(317 + i * 64.5), plateTop, Z(877.5)));
  for (let i = 0; i < ledGeos.length; i++) if (ledGeos[i].index) { const g = ledGeos[i].toNonIndexed(); ledGeos[i].dispose(); ledGeos[i] = g; }
  const ledGeo = mergeGeometries(ledGeos);
  const starts = [], counts = []; { let s = 0; for (const g of ledGeos) { starts.push(s); counts.push(g.attributes.position.count); s += g.attributes.position.count; } }
  ledGeos.forEach(g => g.dispose());
  const idx = new Uint32Array(ledGeo.attributes.position.count); ledGeo.setIndex(new THREE.BufferAttribute(idx, 1));
  const leds = new THREE.Mesh(ledGeo, [ledOff, ledOn]);
  dev.add(leds);
  const lit = new Uint8Array(24);
  const syncLeds = () => {
    let k = 0; ledGeo.clearGroups();
    for (const want of [1, 0]) {
      const g0 = k;
      for (let i = 0; i < 24; i++) if (lit[i] === want) for (let j = 0; j < counts[i]; j++) idx[k++] = starts[i] + j;
      if (k > g0) ledGeo.addGroup(g0, k - g0, want);
    }
    ledGeo.index.needsUpdate = true;
  };
  syncLeds();

  // the glow on the shown squares (from / to): two soft quads above the plate
  const glowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 6, 32, 32, 34); r.addColorStop(0, 'rgba(255,170,80,0.85)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const glowMat = new THREE.MeshStandardMaterial({ map: glowTex, transparent: true, depthWrite: false, roughness: 1, emissive: 0xff7a30, emissiveIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  const glows = [0, 1].map(() => { const q = new THREE.Mesh(new THREE.PlaneGeometry(m(SQ * KMM), m(SQ * KMM)).rotateX(-Math.PI / 2), glowMat); q.visible = false; q.position.y = plateTop + m(0.2); dev.add(q); return q; });
  const squareXZ = (f, r) => [X(BX + f * SQ + SQ / 2), Z(BY + (7 - r) * SQ + SQ / 2)];

  // keys: three rows of six
  const COLS = [444.5, 511, 575, 637, 702, 766], ROWS = [775, 812.5, 850], keys = [];
  const legend = (t, col = '#f2f2ee') => (g, w, h) => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${h * 0.4}px Arial, sans-serif`; g.fillText(t, w / 2, h * 0.53); };
  const pieceIcon = (ch) => (g, w, h) => { g.fillStyle = '#f2f2ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${h * 0.55}px "Segoe UI Symbol", "DejaVu Sans", serif`; g.fillText(ch, w / 2, h * 0.55); };
  const row0 = [['RESET', 'СБРОС'], ['GO', 'ПУСК'], ['PAUSE', 'ПАУЗА'], ['BOOK', 'КНИГА'], ['INFO', 'ИНФ'], ['HELP', 'ПОМ']];
  const row1 = ['♟', '♞', '♝', '♜', '♛', '♚'];
  const row2 = [['GAME', 'ИГРА'], ['EDIT', 'РЕД'], ['MOVE', 'ХОД'], ['ENTER', 'ВВОД'], ['COLOR', '□/■'], ['LEVEL', 'КЛАСС']];
  const k = (name, i, r, color, paint) => keys.push({ name, x: X(COLS[i]), z: Z(ROWS[r]), w: m(38 * KMM), d: m(24 * KMM), h: m(3.2), r: m(4 * KMM), color, paint });
  row0.forEach(([n, t], i) => k(n, i, 0, i < 3 ? '#121313' : '#b8231f', legend(t)));
  row1.forEach((p, i) => k('P' + i, i, 1, '#121313', pieceIcon(p)));
  row2.forEach(([n, t], i) => k(n, i, 2, '#121313', legend(t)));
  const pad = keyPad(keys, { cols: 6, cw: 128, ch: 80, depth: m(1.2), roughness: 0.4, envMapIntensity: 0.35 });
  pad.mesh.position.y = plateTop; dev.add(pad.mesh);

  // a hidden plane over the board: square picks
  const boardPick = new THREE.Mesh(new THREE.PlaneGeometry(m(SQ * 8 * KMM), m(SQ * 8 * KMM)).rotateX(-Math.PI / 2).translate(X(BX + SQ * 4), plateTop + m(0.3), Z(BY + SQ * 4)), new THREE.MeshBasicMaterial());
  boardPick.visible = false; dev.add(boardPick);

  root.add(contactShadows([[0, 0.004, 0.15, 5, 5], [0, TOPY + 0.003, (1.95 + back.z) / 2, W * 1.15, 1.95 - back.z + 0.3]]));

  /* ---- the computer: LEDs only ---- */
  let powered = false, playing = false, ply = 0, t = 0, phase = 0, dirty = false, test = 0;
  const MODE = { GAME: 16 + 2, EDIT: 16 + 3, MOVE: 16 + 4, INFO: 16 + 6 };
  const showSquares = (a, b) => {
    lit.fill(0, 0, 16);
    for (const [q, s] of [[glows[0], a], [glows[1], b]]) {
      q.visible = !!s; if (!s) continue;
      const [f, r] = s, [x, z] = squareXZ(f, r); q.position.x = x; q.position.z = z;
      lit[7 - r] = 1; lit[8 + f] = 1;
    }
    dirty = true;
  };
  const reset = () => { playing = false; ply = 0; t = 0; phase = 0; lit.fill(0); if (powered) lit[MODE.GAME] = 1; showSquares(null, null); };
  const keyDown = (name) => {
    if (!powered) return;
    if (name === 'RESET') reset();
    else if (name === 'GO') { if (ply >= OPERA.length) reset(); playing = true; t = 0.6; phase = 0; lit[MODE.MOVE] = 1; dirty = true; }
    else if (name === 'PAUSE') { playing = false; lit[MODE.MOVE] = 0; dirty = true; }
    else if (name === 'INFO' || name === 'HELP') { lit[MODE.INFO] ^= 1; dirty = true; }
    else if (name === 'EDIT') { lit[MODE.EDIT] ^= 1; dirty = true; }
  };
  const press = (name, down) => { const i = pad.byName.get(name); if (i !== undefined) pad.press(i, down); if (down) keyDown(name); };
  let gest = null;
  return {
    group: root, screens: [],
    view: { y: 1.3, dist: 10.5 },
    hint: 'power on, then ПУСК (Space): the computer replays Morphy’s Opera Game by its LEDs · press a square',
    keys: [['Space', 'ПУСК · ПАУЗА'], ['Backspace', 'СБРОС'], ['Mouse', 'press a square: its rank and file LEDs light']],
    onPower(on) { powered = on; test = on ? 0.9 : 0; reset(); if (!on) { lit.fill(0); showSquares(null, null); } },
    tick(now, dt) {
      if (powered && test > 0) { // power-on self test: all LEDs sweep
        test -= dt; const n = Math.floor((0.9 - test) / 0.9 * 24);
        for (let i = 0; i < 24; i++) lit[i] = test > 0 && i <= n ? 1 : 0;
        if (test <= 0) { lit.fill(0); lit[MODE.GAME] = 1; }
        dirty = true;
      } else if (powered && playing) {
        t -= dt;
        if (t <= 0) {
          const mv = OPERA[ply], a = sq(mv.slice(0, 2)), b = sq(mv.slice(2));
          if (phase === 0) { showSquares(a, null); phase = 1; t = 0.7; }
          else { showSquares(a, b); phase = 0; ply++; t = 1.5; if (ply >= OPERA.length) { playing = false; lit[MODE.MOVE] = 0; lit[MODE.INFO] = 1; } }
        }
      }
      if (dirty) { syncLeds(); dirty = false; return pad.tick(dt) || true; }
      return pad.tick(dt);
    },
    onPointer(type, pick) {
      if (type !== 'down') { if (type === 'up' && gest) { press(gest, false); gest = null; } return; }
      const hit = pick([pad.mesh, boardPick]);
      if (!hit) return false;
      if (hit.object === boardPick) {
        if (!powered) return false;
        const p = dev.worldToLocal(hit.point.clone());
        const f = Math.floor((p.x - X(BX)) / m(SQ * KMM)), r = 7 - Math.floor((p.z - Z(BY)) / m(SQ * KMM));
        if (f < 0 || f > 7 || r < 0 || r > 7) return false;
        playing = false; lit[MODE.MOVE] = 0; showSquares([f, r], null); return true;
      }
      const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
      if (i < 0) return false;
      gest = keys[i].name; press(gest, true); return true;
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = { Space: playing ? 'PAUSE' : 'GO', Backspace: 'RESET' }[e.code];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/exhibits/chess-computer.js'] = { default: makeChessComputer };
})();
