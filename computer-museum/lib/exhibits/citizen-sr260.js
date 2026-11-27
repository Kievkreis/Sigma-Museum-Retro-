// lib/exhibits/citizen-sr260.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit 'citizen-sr260' (catalog id = file name): export default builder → { group, screens, view, onPower, … }.
// Citizen SR-260 scientific calculator (late 80s), matched to docs/exhibits/28-…/photo.webp: black body 78 × 158 mm
// on its slide-on hard case, glossy black top panel (CITIZEN / SR-260 / SCIENTIFIC CALCULATOR, light chamfered LCD
// window), dark grey key face with 24 black oval keys (gold 2ndF, red ON/C) and 20 grey keys, yellow and cyan
// second-function legends. Stands on an acrylic easel on the pedestal (handheld kit, like the DS Lite).
// It calculates: keys are clickable (and typeable), the LCD is a 10 + 2 digit seven-segment display.
const THREE = MUSEUM.mod['three'];
const { mergeGeometries } = MUSEUM.mod['three/addons/utils/BufferGeometryUtils.js'];
const { plastic, contactShadows, at, shadowed } = MUSEUM.mod['lib/kit/core.js'];
const { decalAtlas } = MUSEUM.mod['lib/kit/laptop.js'];
const { pedestal, easel, slab, keyPad, seg7, reflectiveLCD } = MUSEUM.mod['lib/kit/handheld.js'];
const { Screen } = MUSEUM.mod['lib/kit/screen.js'];

const S = 2.8 / 100, m = (mm) => mm * S;            // mm → scene units (shown 2.8× life size)
// photo pixels → device-local units: body spans x 345…770, y 105 (top) … 970 (front edge); 0.1827 mm/px
const K = 0.1827, X = (px) => m((px - 557.5) * K), Z = (py) => m((py - 970) * K);

/* ---------------- the calculator itself: algebraic entry with precedence, memory, scientific functions ---------------- */
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
function evaluate(tokens) { // shunting-yard over numbers, binary ops and parentheses
  const out = [], ops = [];
  const apply = () => { const op = ops.pop(), b = out.pop(), a = out.pop();
    out.push(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? a / b : Math.pow(a, b)); };
  for (const t of tokens) {
    if (typeof t === 'number') out.push(t);
    else if (t === '(') ops.push(t);
    else if (t === ')') { while (ops.length && ops.at(-1) !== '(') apply(); ops.pop(); }
    else { while (ops.length && ops.at(-1) !== '(' && (PREC[ops.at(-1)] > PREC[t] || (PREC[ops.at(-1)] === PREC[t] && t !== '^'))) apply(); ops.push(t); }
  }
  while (ops.length) { if (ops.at(-1) === '(') ops.pop(); else apply(); }
  return out.pop() ?? 0;
}
class Calc {
  constructor() { this.mem = 0; this.drg = 0; this.clear(); }
  clear() { this.tokens = []; this.entry = ''; this.exp = null; this.val = 0; this.err = false; this.second = false; this.hyp = false; }
  get x() { return this.entry ? parseFloat(this.entry + (this.exp !== null ? 'e' + (this.exp || '0') : '')) : this.val; }
  set(v) { this.val = v; this.entry = ''; this.exp = null; if (!Number.isFinite(v)) this.err = true; }
  get depth() { return this.tokens.filter(t => t === '(').length; }
  // the number on the display goes into the expression (after ')' it is already there, unless a new one was typed)
  pushX() { const t = this.tokens; if (typeof t.at(-1) === 'number') { if (this.entry) t[t.length - 1] = this.x; } else t.push(this.x); }
  key(k) {
    const sec = this.second; this.second = false;
    if (k === '2nd') { this.second = !sec; return; }
    if (k === 'ON') { this.clear(); return; }
    if (this.err) { if (k === 'CE') this.clear(); return; }
    const ang = [Math.PI / 180, 1, Math.PI / 200][this.drg];
    const fn = (f) => { this.set(f(this.x)); this.hyp = false; };
    if (/^\d$/.test(k)) {
      if (this.exp !== null) { this.exp = (this.exp.startsWith('-') ? '-' : '') + (this.exp.replace('-', '') + k).slice(-2); return; }
      if (this.entry.replace(/[-.]/g, '').length >= 10) return;
      this.entry = this.entry === '0' ? k : this.entry === '-0' ? '-' + k : this.entry + k;
      return;
    }
    switch (k) {
      case '.': if (this.exp === null && !this.entry.includes('.')) this.entry = (this.entry || '0') + '.'; return;
      case '00': if (this.exp !== null) this.exp = null; else this.entry = this.entry.slice(0, -1); return; // 00→0: delete a digit
      case 'CE': this.entry = ''; this.exp = null; this.val = 0; return;
      case '+/-':
        if (this.exp !== null) this.exp = this.exp.startsWith('-') ? this.exp.slice(1) : '-' + this.exp;
        else if (this.entry) this.entry = this.entry.startsWith('-') ? this.entry.slice(1) : '-' + this.entry;
        else this.set(-this.val);
        return;
      case 'EXP': if (sec) this.set(Math.PI); else if (this.exp === null) { this.entry ||= '1'; this.exp = ''; } return;
      case 'DRG': this.drg = (this.drg + 1) % 3; return;
      case 'HYP': this.hyp = !this.hyp; return;
      case 'FE': this.sci = !this.sci; return;
      case 'sin': case 'cos': case 'tan': {
        const h = this.hyp, f = { sin: [Math.sin, Math.asin, Math.sinh, Math.asinh], cos: [Math.cos, Math.acos, Math.cosh, Math.acosh], tan: [Math.tan, Math.atan, Math.tanh, Math.atanh] }[k];
        return fn((x) => (h ? f[sec ? 3 : 2](x) : sec ? f[1](x) / ang : f[0](x * ang)));
      }
      case 'ln': return fn(sec ? Math.exp : Math.log);
      case 'log': return fn(sec ? (x) => Math.pow(10, x) : Math.log10);
      case 'x2': return fn(sec ? (x) => 1 / x : (x) => x * x);
      case 'sqrt': return fn(sec ? Math.cbrt : (x) => (x < 0 ? NaN : Math.sqrt(x)));
      case 'XM': { const x = this.x; this.set(this.mem); this.mem = x; return; }
      case 'M+': this.mem += this.x; this.set(this.x); return;
      case 'MR': this.set(this.mem); return;
      case '(': this.tokens.push('('); this.entry = ''; this.exp = null; this.val = 0; return;
      case ')': if (this.depth > 0) { this.pushX(); this.collapse(); } return;
      case '+': case '-': case '×': case '÷': case 'xy': {
        const op = { '+': '+', '-': '-', '×': '*', '÷': '/', xy: '^' }[k];
        const last = this.tokens.at(-1);
        if (!this.entry && typeof last === 'string' && last in PREC) this.tokens[this.tokens.length - 1] = op; // change the operator
        else { this.pushX(); this.tokens.push(op); this.partial(); }
        this.entry = ''; this.exp = null;
        return;
      }
      case '=': {
        this.pushX();
        const v = evaluate(this.tokens); this.tokens = []; this.set(v); return;
      }
      default: // a, b, a b/c, A↔B, ENG, °'" — not emulated: the key only clicks
    }
  }
  // after ')': the bracket's value replaces it in the display (and in the token list)
  collapse() {
    const i = this.tokens.lastIndexOf('('), v = evaluate(this.tokens.slice(i + 1));
    this.tokens.splice(i); this.tokens.push(v); this.set(v);
  }
  // show the running value of what can already be reduced (2 + 3 × → 3, 2 × 3 + → 6), as the real one does
  partial() {
    const t = this.tokens, op = t.at(-1), start = t.lastIndexOf('(') + 1, seg = t.slice(start, -1);
    let j = seg.length; // reduce the tail of ops with precedence ≥ the new one
    while (j >= 2 && typeof seg[j - 2] === 'string' && PREC[seg[j - 2]] >= PREC[op] && op !== '^') j -= 2;
    if (j < seg.length) { const v = evaluate(seg.slice(j - 1)); t.splice(start + j - 1, seg.length - j + 1, v); this.set(v); }
    else this.set(this.x);
  }
  // display: { mant: '-123.45', exp: '05', flags }
  view() {
    if (this.err) return { mant: '-E-', exp: '' };
    if (this.entry || this.exp !== null) {
      const e = this.entry || '0';
      const x = this.exp ?? '', xn = x.startsWith('-');
      return { mant: e.includes('.') ? e : e + '.', exp: this.exp === null ? '' : (xn ? '-' : '') + x.replace('-', '').padStart(2, '0') };
    }
    const v = this.val, a = Math.abs(v);
    if (a !== 0 && (this.sci || a >= 1e10 || a < 1e-9)) {
      let e = Math.floor(Math.log10(a)), mt = v / Math.pow(10, e);
      let s = mt.toFixed(8); if (Math.abs(parseFloat(s)) >= 10) { e++; s = (v / Math.pow(10, e)).toFixed(8); }
      if (Math.abs(e) > 99) return { mant: '-E-', exp: '' };
      s = s.replace(/0+$/, ''); return { mant: s, exp: (e < 0 ? '-' : '') + String(Math.abs(e)).padStart(2, '0') };
    }
    const int = a < 1 ? 1 : Math.floor(Math.log10(a)) + 1;
    let s = v.toFixed(Math.max(0, 10 - int));
    if (s.replace(/[-.]/g, '').length > 10) s = v.toFixed(Math.max(0, 9 - int)); // 9.99999999996 rounds up a digit
    if (s.includes('.')) s = s.replace(/0+$/, '');
    return { mant: s.includes('.') ? s : s + '.', exp: '' };
  }
}

/* ---------------- key layout from the photo ---------------- */
const Y = '#dccb4e', C = '#3fbab4', WH = '#ece9e1';   // yellow and cyan legends, white key labels
// top block: 4 rows × 6 black oval keys; bottom block: 4 rows × 5 grey keys. [name, label]
const TOP = [
  [['2nd', '2ndF'], ['AB', 'A↔B'], ['DRG', 'DRG'], ['HYP', 'HYP'], ['abc', 'aᵇ⁄c'], ['ON', 'ON/C']],
  [['00', '00→0'], ['FE', 'F↔E'], ['ENG', 'ENG'], ['sin', 'sin'], ['cos', 'cos'], ['tan', 'tan']],
  [['EXP', 'EXP'], ['xy', 'xʸ'], ['sqrt', '√‾'], ['dms', 'o,,,→'], ['ln', 'ln'], ['log', 'log']],
  [['x2', 'x²'], ['a', 'a'], ['b', 'b'], ['(', '('], [')', ')'], ['XM', 'X→M']],
];
const BOTTOM = [
  [['7', '7'], ['8', '8'], ['9', '9'], ['M+', 'M+'], ['MR', 'MR']],
  [['4', '4'], ['5', '5'], ['6', '6'], ['×', '×'], ['÷', '÷']],
  [['1', '1'], ['2', '2'], ['3', '3'], ['+', '+'], ['-', '−']],
  [['0', '0'], ['.', '·'], ['+/-', '+/−'], ['=', 'ENTER'], ['CE', 'CE']],
];
const TX = [405, 465, 527, 590, 655, 718], TY = [440, 500, 562, 622];
const BX = [410, 485, 560, 635, 710], BY = [687, 755, 823, 890];
// printed legends above the keys: [x, y, text, colour]; [..] = boxed
const LEGENDS = [
  [465, 414, 'A←B', Y], [527, 414, 'DRG→', Y], [590, 414, 'STAT', C], [655, 414, '→d/e', Y], [718, 414, 'OFF', Y],
  [405, 476, 'CPLX', Y], [465, 476, 'TAB', Y], [527, 476, '←', Y], [590, 476, 'sin⁻¹', Y], [655, 476, 'cos⁻¹', Y], [718, 476, 'tan⁻¹', Y],
  [405, 534, 'π [A]', Y], [465, 534, 'ʸ√x [B]', Y], [527, 534, '∛‾ [C]', Y], [590, 534, '→o,,, [D]', Y], [655, 534, 'eˣ [E]', Y], [718, 534, '10ˣ [F]', Y],
  [405, 593, '1/x', Y], [465, 593, 'R→P', Y], [527, 593, 'P→R', Y], [590, 593, 'x↔y', Y], [655, 593, 'n [Σx]', C], [718, 593, 'x̄ [Σx²]', C],
  [410, 655, 'nCr', Y], [485, 655, 'nPr', Y], [560, 655, '[CP]', C], [635, 655, 'DATA [DEL]', C], [710, 655, 'S [σ]', C],
  [410, 722, 'in↔cm', Y], [485, 722, 'gal↔l', Y], [560, 722, '[CPK]', C], [635, 722, '[→OCT]', Y], [710, 722, '[→BIN]', Y],
  [410, 790, '°F↔°C', Y], [485, 790, 'lb↔kg', Y], [560, 790, 'mmHg↔kpa', Y], [635, 790, '[→DEC]', Y], [710, 790, '[→HEX]', Y],
  [410, 858, 'oz↔g', Y], [485, 858, 'RND', Y], [560, 858, '[EDIT]', C], [635, 858, '%', Y], [710, 858, 'x!', Y],
];
// a legend with boxed parts: 'DATA [DEL]'
function legend(g, x, y, text, color, size = 14) {
  g.font = `700 ${size}px Arial, sans-serif`; g.textBaseline = 'middle';
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean), pad = 2.5;
  const ws = parts.map(p => g.measureText(p.replace(/[[\]]/g, '')).width + (p.startsWith('[') ? pad * 2 : 0));
  let cx = x - ws.reduce((a, b) => a + b, 0) / 2;
  parts.forEach((p, i) => {
    const boxed = p.startsWith('['), t = p.replace(/[[\]]/g, '');
    g.fillStyle = color; g.strokeStyle = color; g.lineWidth = 1.3;
    if (boxed) g.strokeRect(cx + 0.5, y - size * 0.55, ws[i] - 1, size * 1.1);
    g.fillText(t, cx + (boxed ? pad : 0), y + 0.5);
    cx += ws[i];
  });
}

function makeCitizenSR260() {
  const root = new THREE.Group();
  // photo (background #dfe1e4): body edge and top panel black, key face #23221c, black keys #0d0a04, grey keys #7e796a,
  // 2ndF #937b5a, ON/C red, LCD window frame light grey #9a9488, print beige #c8bc9a
  const black = plastic(0x0d0d0c, 0.5, { envMapIntensity: 0.5 }), panel = plastic(0x0a0a09, 0.32), face = plastic(0x14130f, 0.8, { envMapIntensity: 0.25 });
  const caseMat = plastic(0x121210, 0.6), frameMat = plastic(0x8f897d, 0.5);

  const TOPY = pedestal(root, { w: 4.4, d: 3.6 });
  const W = m(77.7), L = m(158), H = m(10), CASE = m(4);
  const { dev, back } = easel(root, { W, L, top: TOPY, tilt: 0.95, fz: 1.05 });

  // hard case under the lower part (slid onto the back), the body, the top panel, the inset key face
  at(shadowed(new THREE.Mesh(slab(m(80), m(96), CASE, m(5), { bev: m(0.8), cz: Z(970) + m(-46) }), caseMat)), 0, 0, 0, dev);
  const b0 = CASE, top = b0 + H;
  at(shadowed(new THREE.Mesh(slab(W, L, H, m(6), { bev: m(1.4), y0: b0, cz: -L / 2 }), black)), 0, 0, 0, dev);
  const pz0 = Z(105) + m(1.2), pz1 = Z(380);
  dev.add(shadowed(new THREE.Mesh(slab(W - m(2.4), pz1 - pz0, m(0.7), m(5), { bev: m(0.3), y0: top - m(0.2), cz: (pz0 + pz1) / 2 }), panel)));
  const fz0 = Z(382), fz1 = Z(962);
  dev.add(shadowed(new THREE.Mesh(slab(W - m(4), fz1 - fz0, m(0.6), m(3), { bev: m(0.25), y0: top - m(0.2), cz: (fz0 + fz1) / 2 }), face)));
  const ftop = top + m(0.4), ptop = top + m(0.5);

  // LCD window: light chamfered frame (wider at the bottom), the glass, the LCD itself
  const lw = m(68), lz0 = Z(222), lz1 = Z(350);
  dev.add(shadowed(new THREE.Mesh(slab(lw, lz1 - lz0, m(0.5), m(1.5), { bev: m(0.3), y0: ptop - m(0.1), cz: (lz0 + lz1) / 2 }), frameMat)));
  const calc = new Calc();
  const scr = new Screen(m(59.4), m(17), { res: [240, 68], pixel: true, fps: 1, // redrawn at once after a key (lastDraw = -1)
    offColor: 0x2a2619, draw: (g, w, h) => drawLCD(g, w, h, calc) });
  reflectiveLCD(scr);
  scr.mesh.rotation.x = -Math.PI / 2;
  at(scr.mesh, 0, ptop + m(0.45), Z(279), dev);

  // print: one atlas in photo pixels (×1.6) for the top panel and the key face
  const PX = 1.6, A = decalAtlas(Math.round(425 * PX), Math.round(865 * PX), (g) => {
    g.scale(PX, PX); g.translate(-345, -105);
    const beige = '#cbbf9c';
    g.fillStyle = beige; g.font = '500 38px "Times New Roman", Georgia, serif'; g.textBaseline = 'alphabetic';
    g.save(); g.translate(378, 176); g.scale(1, 0.92); g.fillText('CITIZEN', 0, 0); g.restore();
    g.font = '600 25px Arial, sans-serif'; g.textAlign = 'right'; g.fillText('SR-260', 738, 178);
    g.fillRect(378, 186.5, 360, 2.2);
    g.textAlign = 'left'; g.font = '700 19px Arial, sans-serif'; g.fillText('SCIENTIFIC CALCULATOR', 377, 216);
    g.fillStyle = '#1c1c1a'; for (let i = 0; i < 26; i++) g.fillRect(498 + i * 4.6, 120, 2.2, 6);  // the slot row at the top edge
    for (const [x, y, t, c] of LEGENDS) legend(g, x, y, t, c);
  });
  const pr = (py0, py1, y) => A.geo([0, (py0 - 105) * PX, 425 * PX, (py1 - py0) * PX], m(425 * K), m((py1 - py0) * K), X(557.5), y, Z((py0 + py1) / 2), true);
  dev.add(new THREE.Mesh(mergeGeometries([pr(105, 380, ptop + m(0.05)), pr(380, 970, ftop + m(0.05))]), A.mat)); // panel + face

  // keys
  const keys = [];
  const label = (txt, size, color = WH) => (g, w, h) => {
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    const big = /^[0-9]$/.test(txt) || txt.length <= 2;
    g.font = `${/^x|ʸ|a$|b$/.test(txt) && txt.length < 3 ? 'italic ' : ''}700 ${h * size * (big ? 1 : 0.85)}px Arial, sans-serif`;
    let s = h * size * (big ? 1 : 0.85), mw = w * 0.86;
    while (g.measureText(txt).width > mw && s > 6) { s -= 1; g.font = g.font.replace(/\d+(\.\d+)?px/, s + 'px'); }
    g.fillText(txt, w / 2, h * 0.54);
  };
  TOP.forEach((row, r) => row.forEach(([name, lab], c) => keys.push({
    name, x: X(TX[c]), z: Z(TY[r]), w: m(9.6), d: m(5.6), h: m(2.6), y: ftop,
    color: name === '2nd' ? '#a8854f' : name === 'ON' ? '#b02c27' : '#141311',
    paint: label(lab, 0.62, name === '2nd' ? '#f4ead4' : WH),
  })));
  BOTTOM.forEach((row, r) => row.forEach(([name, lab], c) => keys.push({
    name, x: X(BX[c]), z: Z(BY[r]), w: m(11.4), d: m(7), h: m(3), r: m(2.6), y: ftop,
    color: '#615d52', paint: name === '=' ? (g, w, h) => { label('ENTER', 0.26)(g, w, h * 0.6); g.fillStyle = WH; g.fillRect(w * 0.4, h * 0.62, w * 0.2, h * 0.05); g.fillRect(w * 0.4, h * 0.72, w * 0.2, h * 0.05); } : label(lab, 0.74),
  })));
  const pad = keyPad(keys, { cols: 8, cw: 128, ch: 76, depth: m(1.2), envMapIntensity: 0.35, roughness: 0.55 });
  pad.mesh.position.y = ftop; dev.add(pad.mesh);

  root.add(contactShadows([[0, 0.004, 0.1, 4.9, 4.1], [0, TOPY + 0.003, (1.05 + back.z) / 2, W * 1.1, 1.05 - back.z + 0.4]]));

  // ---- interaction ----
  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(name);
    if (i === undefined) return;
    pad.press(i, down);
    if (down && powered) { calc.key(name); scr.lastDraw = -1; }
  };
  const KEYMAP = { Enter: '=', '=': '=', '+': '+', '-': '-', '*': '×', '/': '÷', '.': '.', ',': '.', '(': '(', ')': ')', '^': 'xy', Backspace: '00', Delete: 'CE' };
  return {
    group: root, screens: [scr],
    view: { y: 2.5, dist: 10.5 },
    hint: 'click the display or ON/C to power on · press the keys, it calculates',
    keys: [['0–9 . + − * /', 'keys'], ['( ) ^', 'brackets, power'], ['Enter', '='], ['Backspace', '00→0 (delete)'], ['Delete', 'CE']],
    onPower(on) { powered = on; calc.clear(); },
    tick: (now, dt) => pad.tick(dt),
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit || hit.object !== pad.mesh) return false;
        const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
        if (i < 0) return false;
        const name = keys[i].name;
        gest = name; pad.press(i, true);
        if (name === 'ON' && (!powered || calc.second)) return 'power';   // ON/C powers on, 2ndF ON/C = OFF
        if (powered) { calc.key(name); scr.lastDraw = -1; }
        return true;
      }
      if (type === 'up' && gest) { pad.press(pad.byName.get(gest), false); gest = null; }
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = /^\d$/.test(e.key) ? e.key : KEYMAP[e.key];
      if (!name) return false;
      if (e.repeat) return true;
      press(name, down);
      return true;
    },
  };
}

// 10 + 2 digit seven-segment LCD with the indicator row
function drawLCD(g, w, h, calc) {
  g.fillStyle = '#a9ae99'; g.fillRect(0, 0, w, h);
  const ink = '#24271f';
  g.fillStyle = ink; g.font = '700 7px Arial, sans-serif'; g.textBaseline = 'top';
  const ind = [[calc.second, '2ndF', 6], [calc.hyp, 'HYP', 34], [true, ['DEG', 'RAD', 'GRAD'][calc.drg], 60], [calc.mem !== 0, 'M', 96], [calc.err, 'E', 112], [calc.depth > 0, '( )', 128], [calc.sci, 'FIX', 150]];
  for (const [on, t, x] of ind) if (on) g.fillText(t, x, 3);
  const v = calc.view(), cw = 19, x0 = 10, y0 = 15, dh = 46;
  // mantissa: right-aligned into 10 cells, the sign in its own cell at the left
  let s = v.mant, neg = s.startsWith('-') && s !== '-E-';
  if (neg) s = s.slice(1);
  const cells = [];
  for (const ch of s) { if (ch === '.') { if (cells.length) cells[cells.length - 1].dot = true; else cells.push({ ch: '0', dot: true }); } else cells.push({ ch, dot: false }); }
  const n = Math.min(10, cells.length), start = 10 - n;
  cells.slice(0, 10).forEach((c, i) => seg7(g, c.ch, x0 + (start + i) * cw, y0, cw - 5, dh, { dot: c.dot, t: 3.4 }));
  if (neg) g.fillRect(x0 + (start - 1) * cw + 4, y0 + dh / 2 - 1.7, 10, 3.4); // the sign just before the number
  if (v.exp) { // exponent: two small digits top right, its sign before them
    let e = v.exp, en = e.startsWith('-'); if (en) e = e.slice(1);
    [...e].forEach((ch, i) => seg7(g, ch, 208 + i * 15, 12, 11, 24, { t: 2.6 }));
    if (en) g.fillRect(200, 23, 7, 2.6);
  }
}

MUSEUM.mod['lib/exhibits/citizen-sr260.js'] = { default: makeCitizenSR260 };
})();
