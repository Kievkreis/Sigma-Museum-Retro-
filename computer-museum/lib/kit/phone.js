// lib/kit/phone.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Phone kit (exhibit 26 "Mobile phones" and later phones): a tiny phone "OS" state machine and the shared input
// wiring (keyPad picks, extra pick targets such as a D-pad ring, keyboard map). No three.js objects here except
// what the caller passes in. A phone module draws its own screen from `os` state.
//
// Key names: '0'–'9' '*' '#', SOFTL SOFTR CALL END, UP DOWN LEFT RIGHT, OK.
// Modes: off → boot → idle; idle: digit → dial, SOFTL/OK → menu, SOFTR → item 'Contacts';
// menu: arrows move (grid of `cols`), OK/SOFTL → item, SOFTR/END → idle; dial: CALL → call, SOFTR deletes.
class PhoneOS {
  constructor({ menu, cols = 1, boot = 2, contacts = 'Contacts' }) {
    Object.assign(this, { menu, cols, bootTime: boot, contacts, mode: 'off', t: 0, num: '', sel: 0, item: '' });
  }
  power(on) { this.mode = on ? 'boot' : 'off'; this.t = 0; this.num = ''; this.sel = 0; }
  key(k) { // true → redraw
    const d = /^[0-9*#]$/.test(k), m = this.mode, n = this.menu.length;
    if (m === 'boot' || m === 'off') return false;
    if (m === 'idle') {
      if (d) { this.mode = 'dial'; this.num = k; return true; }
      if (k === 'SOFTL' || k === 'OK') { this.mode = 'menu'; this.sel = 0; return true; }
      if (k === 'SOFTR') { this.mode = 'item'; this.item = this.contacts; return true; }
      return false;
    }
    if (m === 'dial') {
      if (d) { this.num = (this.num + k).slice(-15); return true; }
      if (k === 'SOFTR') { this.num = this.num.slice(0, -1); if (!this.num) this.mode = 'idle'; return true; }
      if (k === 'CALL' || k === 'OK') { this.mode = 'call'; this.t = 0; this.sec = -1; return true; }
      if (k === 'END') { this.mode = 'idle'; return true; }
      return false;
    }
    if (m === 'call') { if (k === 'END' || k === 'SOFTR') { this.mode = 'idle'; return true; } return false; }
    if (m === 'menu') {
      const c = this.cols;
      if (k === 'UP') this.sel = (this.sel - c + n) % n;
      else if (k === 'DOWN') this.sel = (this.sel + c) % n;
      else if (k === 'LEFT') this.sel = (this.sel - 1 + n) % n;
      else if (k === 'RIGHT') this.sel = (this.sel + 1) % n;
      else if (k === 'OK' || k === 'SOFTL') { this.mode = 'item'; this.item = this.menu[this.sel]; }
      else if (k === 'SOFTR' || k === 'END') this.mode = 'idle';
      else return false;
      return true;
    }
    if (m === 'item') { this.mode = k === 'END' || this.item === this.contacts ? 'idle' : 'menu'; return true; }
    return false;
  }
  update(dt) { // true → redraw (boot finished, call timer, idle clock)
    this.t += dt;
    if (this.mode === 'boot') { if (this.t > this.bootTime) { this.mode = 'idle'; return true; } return false; }
    if (this.mode === 'call') { const s = Math.floor(this.t); if (s !== this.sec) { this.sec = s; return true; } return false; }
    if (this.mode === 'idle') { const mm = new Date().getMinutes(); if (mm !== this.min) { this.min = mm; return true; } }
    return false;
  }
}
const pad2 = (v) => String(v).padStart(2, '0');
const clock = () => { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const date = () => { const d = new Date(); return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`; };

// Input for one phone. pad: keyPad(); scr: Screen; os: PhoneOS; root: the exhibit group (pick target).
// resolve(hit) → key name for picks that are not on the pad (e.g. a ring: compute the direction), or null.
// animKey(name) → the pad key to push down for a name (default: the same name).
const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'CALL', NumpadEnter: 'CALL',
  Backspace: 'SOFTR', KeyQ: 'SOFTL', KeyW: 'SOFTR', KeyE: 'END', Space: 'OK' };
function phoneInput({ pad, scr, os, root, resolve = () => null, animKey = (n) => n, keymap = KEYMAP }) {
  let powered = false, gest = null;
  const press = (name, down) => {
    const i = pad.byName.get(animKey(name));
    if (i !== undefined) pad.press(i, down);
    if (down && powered && os.key(name)) scr.lastDraw = -1;
  };
  return {
    press,
    onPower(on) { powered = on; os.power(on); scr.lastDraw = -1; },
    tick(dt) { if (powered && os.update(dt)) scr.lastDraw = -1; return pad.tick(dt); },
    onPointer(type, pick) {
      if (type === 'down') {
        const hit = pick([root]);
        if (!hit) return false;
        let name = null;
        if (hit.object === pad.mesh) {
          const p = pad.mesh.worldToLocal(hit.point.clone()), i = pad.keyAt(p.x, p.z);
          if (i >= 0) name = pad.keys[i].name;
        } else name = resolve(hit);
        if (!name) return false;
        gest = name; press(name, true); return true;
      }
      if (type === 'up' && gest) { press(gest, false); gest = null; }
    },
    onKey(e, down) {
      if (!powered) return false;
      const name = /^[0-9*#]$/.test(e.key) ? e.key : keymap[e.code] ?? keymap[e.key];
      if (!name) return false;
      if (!e.repeat) press(name, down);
      return true;
    },
  };
}

MUSEUM.mod['lib/kit/phone.js'] = { PhoneOS, phoneInput, KEYMAP, clock, date, pad2 };
})();
