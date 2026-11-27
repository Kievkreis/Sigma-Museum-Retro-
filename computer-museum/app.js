// app.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
const { CATALOG } = MUSEUM.mod['lib/catalog.js'];
const { LEVELS, LEVEL, setQuality } = MUSEUM.mod['lib/quality.js'];

const $ = (id) => document.getElementById(id);
const thumbMode = new URLSearchParams(location.search).get('thumb'); // 'a' | 'b' | null
const DEFAULT_HINT = 'esc · back to the collection &nbsp; ← → switch computer<br/>drag to look around · scroll to zoom · click a screen to power it on';

/* ---------------- quality switch (lib/quality.js): a change reloads the page ---------------- */
for (const el of [$('qGrid'), $('qRoom')]) {
  el.innerHTML = LEVELS.map(l => `<button data-q="${l}" class="${l === LEVEL ? 'on' : ''}" title="${l} quality">${l === 'medium' ? 'MED' : l.toUpperCase()}</button>`).join('');
  el.onclick = (e) => { const q = e.target.dataset?.q; if (q && q !== LEVEL) setQuality(q); };
}

/* ---------------- grid ---------------- */
const prefetch = () => MUSEUM.load('lib/room.js');  // the module and three.js only — no WebGL context yet
CATALOG.forEach((ex) => {
  const a = document.createElement('a');
  a.className = 'card'; a.href = '#' + ex.id;
  a.innerHTML = `<div class="shot"><img class="a" alt="" loading="lazy" src="img/thumbs/${ex.id}.jpg" />` +
    `<img class="b" alt="" loading="lazy" src="img/thumbs/${ex.id}-b.jpg" /></div>` +
    `<div class="meta"><span class="y">${ex.year}</span><h3>${ex.name}</h3><span>${ex.made}</span></div>`;
  const [ia, ib] = a.querySelectorAll('img');
  ia.alt = `${ex.name} (${ex.year})`;
  ia.onerror = () => { ia.onerror = null; ia.src = ex.photo; ia.classList.add('photo'); ib.remove(); }; // no thumbnail yet
  ib.onerror = () => ib.remove();
  a.addEventListener('pointerenter', prefetch, { once: true });
  a.addEventListener('focus', prefetch, { once: true });
  $('grid').appendChild(a);
});

/* ---------------- room ---------------- */
let room = null, roomP = null, current = -1, fromGrid = false, swapping = false;
const getRoom = () => roomP ||= prefetch().then((m) => (room = m.createRoom($('scene'), {
  thumb: thumbMode ? { angle: thumbMode } : null,
  onChange: syncPowerBtn,
})));

function fillPanel(i) {
  const ex = CATALOG[i], parts = room?.exhibit;
  $('pYear').textContent = ex.year;
  $('pMade').textContent = ex.made.toUpperCase();
  $('pName').textContent = ex.name;
  $('pDesc').textContent = ex.desc;
  $('pSpecs').innerHTML = ex.specs.map(s => `<li>${s}</li>`).join('');
  $('pPhoto').src = ex.photo;
  $('pPhoto').alt = `${ex.name} — photo from the Sigma Software museum`;
  $('hint').innerHTML = (parts?.hint || DEFAULT_HINT).replace('back to the collection', fromRooms ? 'back to the museum' : 'back to the collection');
  $('pKeys').innerHTML = (parts?.keys || []).map(([k, v]) => `<kbd>${k}</kbd><span>${v}</span>`).join('');
  $('now').innerHTML = `<b>${ex.year}</b><span>${ex.name}</span>`;
  $('counter').textContent = `${String(i + 1).padStart(2, '0')} / ${String(CATALOG.length).padStart(2, '0')}`;
  document.title = `${ex.name} — Computer Museum`;
  syncPowerBtn();
}
function syncPowerBtn() {
  const on = room?.isOn();
  $('powerBtn').textContent = on ? '■ POWER OFF' : '▶ POWER ON';
  $('powerBtn').classList.toggle('on', !!on);
}

async function enterRoom(i) {
  current = i;
  document.body.classList.add('in-room');
  $('room').classList.add('open'); $('room').setAttribute('aria-hidden', 'false');
  $('loading').classList.remove('done');
  fillPanel(i);
  try { const r = await getRoom(); await r.open(i); }
  catch (e) { console.error(e); $('loading').textContent = 'FAILED TO LOAD THIS COMPUTER — SEE THE CONSOLE'; return; }
  if (current !== i) return; // left or switched while loading
  fillPanel(i);
  $('loading').classList.add('done');
  window.__roomReady = true; // scripts/thumbs.mjs waits for this
}
async function switchTo(i) {
  if (!room || swapping) return;
  i = (i + CATALOG.length) % CATALOG.length;
  swapping = true; current = i;
  history.replaceState(null, '', '#' + CATALOG[i].id);
  $('scene').classList.add('swap'); $('panel').classList.add('swap');
  await new Promise(r => setTimeout(r, 220));
  await room.open(i);
  fillPanel(i);
  $('scene').classList.remove('swap'); $('panel').classList.remove('swap');
  swapping = false;
}
function leaveRoom() {
  current = -1;
  room?.close();
  $('room').classList.remove('open'); $('room').setAttribute('aria-hidden', 'true');
  document.body.classList.remove('in-room');
  document.title = 'Computer Museum — Collection';
}
// Back: return to the grid the way we came (browser history if we came from the grid)
// opened from the walk-through rooms (rooms.js saves its position before leaving): Back returns there, not to the grid
const fromRooms = (() => { try { return !!sessionStorage.getItem('museum.rooms'); } catch { return false; } })();
function back() {
  if (fromRooms) { location.href = 'rooms.html'; return; }
  if (fromGrid) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); route(); }
}

function route() {
  const i = CATALOG.findIndex(e => '#' + e.id === location.hash);
  if (i < 0) { if (current >= 0) leaveRoom(); return; }
  if (current < 0) enterRoom(i); else if (i !== current) switchTo(i);
}
addEventListener('hashchange', () => { fromGrid = location.hash.length > 1; route(); });

$('back').onclick = back;
if (fromRooms) $('back').textContent = '← MUSEUM';
$('prev').onclick = () => switchTo(current - 1);
$('next').onclick = () => switchTo(current + 1);
$('powerBtn').onclick = () => { room?.togglePower(); syncPowerBtn(); };
addEventListener('keydown', (e) => {
  if (current < 0) return;
  if (room?.handleKey(e, true)) { e.preventDefault(); return; }
  if (e.key === 'Escape') back();
  else if (e.key === 'ArrowLeft') switchTo(current - 1);
  else if (e.key === 'ArrowRight') switchTo(current + 1);
  else if ((e.key === ' ' || e.key === 'Enter') && (document.activeElement === document.body || document.activeElement === $('scene'))) {
    e.preventDefault(); room?.togglePower(); syncPowerBtn();
  }
});
addEventListener('keyup', (e) => { if (current >= 0 && room?.handleKey(e, false)) e.preventDefault(); });

if (thumbMode) document.body.classList.add('thumb');
route(); // deep link: collection.html#imac-g3 opens the room right away

MUSEUM.mod['app.js'] = {  };
})();
