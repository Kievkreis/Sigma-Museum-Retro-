// lib/kit/screen.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Screens: the Screen class (CanvasTexture as emissive map, FPS-limited redraw), CRT glass, OS screens shared by several exhibits.
// Split from lib/exhibits.js (ADR-0005); quality knobs come from lib/quality.js.
const THREE = MUSEUM.mod['three'];
const { makeCanvas } = MUSEUM.mod['lib/kit/core.js'];
const { Q, seg: segs } = MUSEUM.mod['lib/quality.js'];

/* =====================================================================
   Screens — canvas textures drawn per machine, glowing when powered
   ===================================================================== */
function crtGeo(w, h, bulge) {
  const g = new THREE.PlaneGeometry(w, h, segs(24, 8), segs(24, 8)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const nx = p.getX(i) / (w / 2), ny = p.getY(i) / (h / 2);
    p.setZ(i, bulge * (1 - 0.5 * nx * nx - 0.5 * ny * ny));
  }
  g.computeVertexNormals();
  return g;
}
class Screen {
  constructor(w, h, { bulge = 0, res = [640, 480], offColor = 0x0d0f0e, draw, glow = 0xbfd0ff, pixel = false, fps = 30 }) {
    // drawn in res units; the canvas is Q.tex times that, except pixel screens (crisp LCD pixels at their own size)
    this.res = res; this.k = pixel ? 1 : Q.tex;
    this.canvas = makeCanvas(Math.round(res[0] * this.k), Math.round(res[1] * this.k));
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    if (pixel) { // crisp LCD pixels instead of a blurry upscale
      this.tex.magFilter = THREE.NearestFilter; this.tex.minFilter = THREE.LinearFilter; this.tex.generateMipmaps = false;
    }
    this.fps = fps;
    this.offColor = offColor;
    this.mat = new THREE.MeshPhysicalMaterial({
      color: offColor, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
      emissive: 0x000000, emissiveMap: this.tex, emissiveIntensity: 1,
    });
    this.mesh = new THREE.Mesh(bulge ? crtGeo(w, h, bulge) : new THREE.PlaneGeometry(w, h), this.mat);
    this.mesh.userData.screen = this;
    this.draw = draw; this.on = false; this.t0 = 0; this.lastDraw = -1;
  }
  setPower(on, now) {
    this.on = on; this.t0 = now;
    this.mat.emissive.set(on ? 0xffffff : 0x000000);
    this.mat.color.set(on ? 0x0a0a0a : this.offColor);
    if (on) this.update(now, true);
  }
  update(now, force) { // returns true when the screen image changed
    if (!this.on) return false;
    if (!force && now - this.lastDraw < 1 / this.fps - 1e-3) return false;
    this.lastDraw = now;
    const g = this.ctx, [W, H] = this.res;
    g.save(); g.setTransform(this.k, 0, 0, this.k, 0, 0); this.draw(g, W, H, now - this.t0); g.restore();
    this.tex.needsUpdate = true;
    return true;
  }
}
function crtFx(g, W, H, { scan = 0.18, vign = 0.55 } = {}) {
  g.fillStyle = `rgba(0,0,0,${scan})`;
  for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
  const rg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, `rgba(0,0,0,${vign})`);
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
}
function textScreen({ bg, fg, font, lines, lh, x = 28, y = 34, speed = 6, crt = false, glow = 0, warmup = 0.4 }) {
  return (g, W, H, t) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (t < warmup) { // power-on flash
      g.fillStyle = `rgba(255,255,255,${0.25 * (1 - t / warmup)})`; g.fillRect(0, 0, W, H);
    }
    g.font = font; g.textBaseline = 'top'; g.fillStyle = fg;
    if (glow) { g.shadowColor = fg; g.shadowBlur = glow; }
    const n = Math.min(lines.length, Math.floor(Math.max(0, t - warmup) * speed));
    for (let i = 0; i < n; i++) g.fillText(lines[i], x, y + i * lh);
    if (n === lines.length && Math.floor(t * 2.2) % 2 === 0) {
      const last = lines[n - 1];
      g.fillRect(x + g.measureText(last).width + 2, y + (n - 1) * lh + lh * 0.72, lh * 0.5, lh * 0.14);
    }
    g.shadowBlur = 0;
    if (crt) crtFx(g, W, H);
  };
}
// Windows 95/98-era desktop after a vendor boot logo (800 × 600 canvas). gradient: Windows 98 title bars
function winClassicScreen({ boot, title, line, gradient = false, bootT = 1.8 }) {
  return (g, W, H, t) => {
    if (t < bootT) {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (t > 0.3) boot(g, W, H, t);
      return;
    }
    g.fillStyle = '#008080'; g.fillRect(0, 0, W, H);
    const icon = (x, y, label, col) => {
      g.fillStyle = col; g.fillRect(x - 16, y - 16, 32, 26); g.fillStyle = '#c0c0c0'; g.fillRect(x - 10, y + 10, 20, 6);
      g.fillStyle = '#fff'; g.font = '13px Tahoma, Arial'; g.textAlign = 'center'; g.fillText(label, x, y + 32); g.textAlign = 'left';
    };
    icon(48, 44, 'My Computer', '#3a6ea5'); icon(48, 124, 'Network', '#5a8a5a'); icon(48, 204, 'Recycle Bin', '#808080'); icon(48, 284, 'Inbox', '#b8a040');
    const bar = (x, y, w, h, up = true) => {
      g.fillStyle = '#c0c0c0'; g.fillRect(x, y, w, h);
      g.fillStyle = up ? '#fff' : '#404040'; g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, h);
      g.fillStyle = up ? '#404040' : '#fff'; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x + w - 2, y, 2, h);
    };
    bar(0, H - 34, W, 34); bar(4, H - 30, 74, 26);
    g.fillStyle = '#000'; g.font = 'bold 15px Tahoma, Arial'; g.fillText('Start', 32, H - 12);
    ['#f00', '#0a0', '#00f', '#ff0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(10 + (i % 2) * 8, H - 26 + (i >> 1) * 8, 7, 7); });
    bar(W - 90, H - 30, 86, 26, false); g.fillStyle = '#000'; g.font = '14px Tahoma, Arial'; g.fillText('10:42 AM', W - 76, H - 12);
    if (t > bootT + 0.8) { // welcome window
      const x = 250, y = 150, w = 380, h = 200;
      bar(x, y, w, h);
      if (gradient) { const tg = g.createLinearGradient(x, 0, x + w, 0); tg.addColorStop(0, '#000080'); tg.addColorStop(1, '#1084d0'); g.fillStyle = tg; }
      else g.fillStyle = '#000080';
      g.fillRect(x + 3, y + 3, w - 6, 22);
      g.fillStyle = '#fff'; g.font = 'bold 14px Tahoma, Arial'; g.fillText('Welcome', x + 10, y + 19);
      g.fillStyle = '#000'; g.font = 'bold 26px Arial'; g.fillText(title, x + 20, y + 70);
      g.font = '14px Tahoma, Arial'; g.fillText(line, x + 20, y + 110);
      bar(x + w - 100, y + h - 44, 84, 28); g.fillStyle = '#000'; g.fillText('Close', x + w - 78, y + h - 25);
    }
  };
}

// Windows XP: vendor boot logo with the XP progress bar, then Bliss, the blue taskbar and a welcome window
function winXPScreen({ boot, title, line, bootT = 2.2 }) {
  return (g, W, H, t) => {
    if (t < bootT) {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (t > 0.3) boot(g, W, H, t);
      if (t > 1) { // the three blue blocks sliding through the progress bar
        const bx = W / 2 - 80, by = H * 0.78;
        g.strokeStyle = '#b8b8b8'; g.lineWidth = 2; g.beginPath(); g.roundRect(bx, by, 160, 18, 5); g.stroke();
        const o = ((t * 120) % 200) - 40;
        for (let i = 0; i < 3; i++) {
          const x = bx + o + i * 13;
          if (x > bx + 2 && x < bx + 148) { const bg = g.createLinearGradient(0, by, 0, by + 18); bg.addColorStop(0, '#8ab4ff'); bg.addColorStop(0.5, '#2a5ad8'); bg.addColorStop(1, '#8ab4ff'); g.fillStyle = bg; g.fillRect(x, by + 3, 10, 12); }
        }
      }
      return;
    }
    const sky = g.createLinearGradient(0, 0, 0, H * 0.7); sky.addColorStop(0, '#1f5cd6'); sky.addColorStop(1, '#a8cdf5');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [x, y, rx, ry] of [[180, 120, 90, 22], [260, 105, 60, 18], [560, 80, 110, 20], [640, 170, 70, 14]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
    const hill = g.createLinearGradient(0, H * 0.45, 0, H); hill.addColorStop(0, '#6cbf3a'); hill.addColorStop(1, '#2c7a16');
    g.fillStyle = hill; g.beginPath(); g.moveTo(0, H * 0.64); g.bezierCurveTo(W * 0.25, H * 0.44, W * 0.62, H * 0.5, W, H * 0.68); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    const icon = (x, y, label, col) => {
      g.fillStyle = col; g.fillRect(x - 16, y - 16, 32, 26); g.fillStyle = '#ddd'; g.fillRect(x - 10, y + 10, 20, 6);
      g.fillStyle = '#fff'; g.font = '13px Tahoma, Arial'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 3; g.fillText(label, x, y + 32); g.shadowBlur = 0; g.textAlign = 'left';
    };
    icon(W - 50, H - 90, 'Recycle Bin', '#7a9ab8');
    const tb = g.createLinearGradient(0, H - 30, 0, H); tb.addColorStop(0, '#3c81f3'); tb.addColorStop(0.15, '#245edb'); tb.addColorStop(1, '#1941a5');
    g.fillStyle = tb; g.fillRect(0, H - 30, W, 30);
    const sb = g.createLinearGradient(0, H - 30, 0, H); sb.addColorStop(0, '#5eac56'); sb.addColorStop(0.5, '#3c9a3c'); sb.addColorStop(1, '#2f7d2f');
    g.fillStyle = sb; g.beginPath(); g.roundRect(0, H - 30, 100, 30, [0, 12, 12, 0]); g.fill();
    g.fillStyle = '#fff'; g.font = 'italic bold 20px Tahoma, Arial'; g.fillText('start', 34, H - 9);
    ['#f25022', '#7fba00', '#00a4ef', '#ffb900'].forEach((c, i) => { g.fillStyle = c; g.fillRect(10 + (i % 2) * 9, H - 24 + (i >> 1) * 9, 8, 8); });
    g.fillStyle = '#0f8ee6'; g.fillRect(W - 90, H - 30, 90, 30);
    g.fillStyle = '#fff'; g.font = '14px Tahoma, Arial'; g.fillText('10:42 AM', W - 74, H - 10);
    if (t > bootT + 0.8) { // welcome window, XP Luna frame
      const x = 230, y = 140, w = 400, h = 200;
      g.fillStyle = '#0a246a'; g.beginPath(); g.roundRect(x, y, w, h, [8, 8, 0, 0]); g.fill();
      const tg = g.createLinearGradient(0, y, 0, y + 28); tg.addColorStop(0, '#3a8cf7'); tg.addColorStop(1, '#0a52d8');
      g.fillStyle = tg; g.beginPath(); g.roundRect(x, y, w, 28, [8, 8, 0, 0]); g.fill();
      g.fillStyle = '#ece9d8'; g.fillRect(x + 3, y + 28, w - 6, h - 31);
      g.fillStyle = '#fff'; g.font = 'bold 14px Tahoma, Arial'; g.fillText('Welcome', x + 10, y + 19);
      g.fillStyle = '#d8462a'; g.beginPath(); g.roundRect(x + w - 26, y + 5, 20, 19, 3); g.fill();
      g.fillStyle = '#000'; g.font = 'bold 24px Tahoma, Arial'; g.fillText(title, x + 20, y + 76);
      g.font = '14px Tahoma, Arial'; g.fillText(line, x + 20, y + 114);
    }
  };
}

MUSEUM.mod['lib/kit/screen.js'] = { crtGeo, Screen, crtFx, textScreen, winClassicScreen, winXPScreen };
})();
