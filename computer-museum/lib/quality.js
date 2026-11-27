// lib/quality.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
/* =====================================================================
   Quality (ADR-0005): one place for everything that trades looks for speed in collection.html.
   Models never hard-code these: segments go through seg(), canvas textures and screens are scaled in
   canvasTex() / Screen, the renderer settings are read by room.js. No three.js here (the grid imports it).
   ===================================================================== */
const PRESETS = {
  //       render scale  shadow map  floor mirror  canvas textures  geometry segments  texture filtering
  low:    { dpr: 1,   shadowMap: 1024, mirror: 0.4, tex: 0.75, seg: 0.6, aniso: 2 },
  medium: { dpr: 1.5, shadowMap: 2048, mirror: 0.6, tex: 1,    seg: 1,   aniso: 8 },  // = museum.html
  high:   { dpr: 2,   shadowMap: 3072, mirror: 0.8, tex: 1.4,  seg: 1.5, aniso: 16 },  // 4096² / ×1.5: 155–180 MB GPU, over budget
};
const LEVELS = Object.keys(PRESETS);
const KEY = 'museum.quality';

// ?q=low|medium|high → thumbnails (?thumb) at high → the viewer's saved choice → by device
function pick() {
  const p = new URLSearchParams(location.search);
  if (PRESETS[p.get('q')]) return p.get('q');
  if (p.has('thumb')) return 'high';
  try { const s = localStorage.getItem(KEY); if (PRESETS[s]) return s; } catch {}
  const touch = matchMedia('(pointer: coarse)').matches, lowMem = (navigator.deviceMemory ?? 8) <= 4;
  return touch || lowMem ? 'medium' : 'high';
}
const LEVEL = pick();
const Q = { level: LEVEL, ...PRESETS[LEVEL] };

// segment count for curved geometry: the model's value at medium, scaled by the level
const seg = (n, min = 3) => Math.max(min, Math.round(n * Q.seg));

// remember the choice and reload: geometry and textures are built for one level
function setQuality(level) {
  try { localStorage.setItem(KEY, level); } catch {}
  const u = new URL(location.href);
  u.searchParams.delete('q');
  if (u.href === location.href) location.reload(); // same URL with a #hash would not reload
  else location.replace(u);
}

MUSEUM.mod['lib/quality.js'] = { PRESETS, LEVELS, LEVEL, Q, seg, setQuality };
})();
