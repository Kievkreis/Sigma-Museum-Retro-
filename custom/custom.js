/* ===== Custom behaviour (source: custom/custom.js, applied by custom/apply.py) ===== */
;(function () {
  if (window.__museumCustom) return; window.__museumCustom = true;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* 3D Museum link, second in every menu. Added after the page's own scripts have settled. */
  function addNav() {
    var uls = document.querySelectorAll('ul.menu');
    for (var i = 0; i < uls.length; i++) {
      var ul = uls[i]; if (ul.querySelector('.menu-item--3d')) continue;
      var li = document.createElement('li'); li.className = 'menu-item menu-item--3d';
      var a = document.createElement('a'); a.href = './computer-museum/rooms.html'; a.textContent = '3D Museum';
      li.appendChild(a); ul.insertBefore(li, ul.children[1] || null);
    }
  }

  /* Hero: the flat illustration is replaced by a 3D computer (an iframe so the 3D code keeps its own folder).
     Scrolling turns it to face you, flies into its screen, and comes out at the museum door. */
  function initHero() {
    var hero = document.getElementById('hero'), door = document.getElementById('door'); if (!hero || !door) return;
    var links = document.querySelectorAll('a[href="#exhibits"]'); for (var i = 0; i < links.length; i++) links[i].setAttribute('href', '#door');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var root = document.documentElement, fr = document.createElement('iframe');
    fr.id = 'hero3d'; fr.src = './computer-museum/hero.html'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.title = '3D computer';
    document.body.appendChild(fr); root.classList.add('hero3d-on');
    var el = document.createElement('div'); el.id = 'jump'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el);
    var el2 = document.createElement('div'); el2.className = 'jump__in'; el2.innerHTML = '<b>Old but Gold</b><span>ENTERING THE MUSEUM</span><i><u></u></i><em>29 EXHIBITS \u00B7 1987 \u2192 2006</em>'; el.appendChild(el2); var fillBar = el2.querySelector('u');
    var ready = false, queued = false, shown = true, mx = 0, my = 0;
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (scrollY < innerHeight) queue(); }, { passive: true });
    addEventListener('message', function (e) {
      if (e.source !== fr.contentWindow || !e.data) return;
      if (e.data.museumHeroReady) { ready = true; fr.classList.add('on'); queue(); }
      if (e.data.museumHeroFail) { ready = false; fr.remove(); root.classList.remove('hero3d-on'); window.dispatchEvent(new Event('resize')); }
    });
    function draw() {
      queued = false;
      /* The flight uses the scroll up to the moment the door section reaches the bottom of the window, so the
         3D computer never sits on top of the door. The dark screen then fades away gently while the door scrolls in. */
      var vh = innerHeight, end = door.getBoundingClientRect().top + scrollY, E = Math.max(1, end - vh), p = scrollY / E, active = p < 0.97;
      if (active !== shown) { shown = active; fr.style.visibility = active ? 'visible' : 'hidden'; }
      if (ready && fr.contentWindow) fr.contentWindow.postMessage({ museumHero: Math.min(p, 1.05), active: active, mx: mx, my: my }, '*');
      var o = clamp((p - 0.78) / 0.12, 0, 1) * (1 - clamp((scrollY - E) / (vh * 0.85), 0, 1));
      el.style.opacity = String(o); el.style.visibility = o > 0 ? 'visible' : 'hidden';
      fillBar.style.width = (clamp((p - 0.82) / 0.16, 0, 1) * 100) + '%';
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); queue();
    /* the taller hero moves everything below it: let the page's scroll effects re-measure */
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 400);
  }

  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Photo reel: replaces the scattered marquee with one line and one big photo in the middle. */
  function initReel() {
    var wrap = document.querySelector('.idea .marquee-wrap'); if (!wrap || wrap.querySelector('.reel')) return;
    var seen = {}, list = [], imgs = wrap.querySelectorAll('.marquee-item img');
    for (var i = 0; i < imgs.length; i++) { var s = imgs[i].getAttribute('src'); if (s && !seen[s]) { seen[s] = 1; list.push({ src: s, alt: imgs[i].getAttribute('alt') || '', w: imgs[i].getAttribute('width'), h: imgs[i].getAttribute('height') }); } }
    if (list.length < 3) return;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var reel = mk('div', 'reel'), track = mk('div', 'reel__track'), items = [];
    track.tabIndex = 0; track.setAttribute('role', 'group'); track.setAttribute('aria-label', 'Photos from the museum. Use the arrow keys.');
    list.forEach(function (p, i) {
      var f = mk('figure', 'reel__item'), im = mk('img'); im.src = p.src; im.alt = p.alt; im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false;
      if (p.w && p.h) { im.width = p.w; im.height = p.h; }
      f.appendChild(im); f.appendChild(mk('span', 'reel__tag', 'PHOTO ' + pad(i + 1))); track.appendChild(f); items.push(f);
    });
    var bar = mk('div', 'reel__bar'), prev = mk('button', null, '◀'), next = mk('button', null, '▶'), count = mk('span', 'reel__count'), pause = mk('button', null, 'Pause');
    prev.type = next.type = pause.type = 'button'; prev.setAttribute('aria-label', 'Previous photo'); next.setAttribute('aria-label', 'Next photo'); pause.setAttribute('aria-pressed', 'false');
    bar.appendChild(prev); bar.appendChild(count); bar.appendChild(next); bar.appendChild(pause);
    reel.appendChild(track); reel.appendChild(bar); wrap.insertBefore(reel, wrap.firstChild); wrap.classList.add('has-reel');
    var cur = -1, paused = reduce, hover = false, visible = false, queued = false;
    function center(i) { var f = items[i]; return f.offsetLeft + f.offsetWidth / 2 - track.clientWidth / 2; }
    function go(i, instant) { i = (i + items.length) % items.length; track.scrollTo({ left: center(i), behavior: instant || reduce ? 'auto' : 'smooth' }); }
    function mark() { queued = false; var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      for (var i = 0; i < items.length; i++) { var d = Math.abs(items[i].offsetLeft + items[i].offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }
      if (best !== cur) { if (cur >= 0) items[cur].classList.remove('on'); cur = best; items[cur].classList.add('on'); count.textContent = pad(cur + 1) + ' / ' + pad(items.length); } }
    track.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    prev.addEventListener('click', function () { go(cur - 1); }); next.addEventListener('click', function () { go(cur + 1); });
    pause.addEventListener('click', function () { paused = !paused; pause.textContent = paused ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', String(paused)); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); } });
    items.forEach(function (f, i) { f.addEventListener('click', function () { if (moved < 6 && i !== cur) go(i); }); });
    /* drag with the mouse */
    var down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) { track.classList.add('drag'); track.scrollLeft = sl - dx; } });
    addEventListener('pointerup', function () { if (!down) return; down = false; if (track.classList.contains('drag')) { track.classList.remove('drag'); go(cur); } });
    reel.addEventListener('pointerenter', function () { hover = true; }); reel.addEventListener('pointerleave', function () { hover = false; });
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.4 }).observe(reel); else visible = true;
    setInterval(function () { if (visible && !paused && !hover && !down && !document.hidden) go(cur + 1); }, 4500);
    addEventListener('resize', function () { if (cur >= 0) go(cur, true); });
    setTimeout(function () { go(0, true); mark(); }, 50);
  }

  /* The door: an animated pixel street. People queue, walk into the light, and new ones join. Clicking opens the 3D museum. */
  function initDoor() {
    var ex = document.getElementById('exhibits'); if (!ex || document.getElementById('door')) return;
    var W = 384, BH = 160, H = BH, EX = 0, GY = 142, DX = 280, SLOT = 21, FIRST = 240;
    var sec = mk('section', 'door'); sec.id = 'door'; sec.setAttribute('aria-label', 'Entrance to the 3D museum');
    var a = mk('a', 'door__scene'); a.href = './computer-museum/rooms.html'; a.setAttribute('aria-label', 'Enter the 3D museum');
    var cv = mk('canvas'); cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    var sign = mk('span', 'door__sign'); sign.appendChild(mk('b', null, 'Old but Gold')); sign.appendChild(mk('i', null, '3D MUSEUM · OPEN'));
    var say = mk('span', 'door__say'); say.setAttribute('role', 'status');
    a.appendChild(cv); a.appendChild(sign); a.appendChild(mk('span', 'door__tip', 'Enter the museum →')); a.appendChild(say); a.appendChild(mk('span', 'door__hint', 'Click anyone in the queue')); sec.appendChild(a);
    ex.insertAdjacentElement('afterend', sec);
    var c = cv.getContext('2d'), hot = false, hotK = 0;
    a.addEventListener('pointerenter', function () { hot = true; }); a.addEventListener('pointerleave', function () { hot = false; });
    a.addEventListener('focus', function () { hot = true; }); a.addEventListener('blur', function () { hot = false; });
    function r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    /* who is in the queue */
    var CAST = [
      { skin: '#e8b48a', hair: '#f1d36b', cut: 'long', shirt: '#2aa6a1', pants: '#e9d1b2', item: 'surf', line: "Dude. Any waves in there? No? Still going in." },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'flat', shirt: '#e84e19', pants: '#2b3a67', item: 'boombox', line: "Eight D batteries. Worth every one." },
      { skin: '#f0c9a4', hair: '#c9c4bd', cut: 'bald', shirt: '#6b7a4f', pants: '#4a3a2e', item: 'crt', line: "Careful, it weighs 20 kilos. I am donating it." },
      { skin: '#e8b48a', hair: '#7b3fa0', cut: 'bun', shirt: '#f7a918', pants: '#261b16', item: 'phone', line: "Wait. Phones had BUTTONS?" },
      { skin: '#c68a5e', hair: '#261b16', cut: 'cap', shirt: '#52ae32', pants: '#3a3f55', item: 'skate', line: "I heard there is a Sega inside." },
      { skin: '#f0c9a4', hair: '#b5482a', cut: 'long', shirt: '#d94f8c', pants: '#2b3a67', item: 'game', line: "Level 9. Do not talk to me.", kid: 1 },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'afro', shirt: '#e9d1b2', pants: '#7a2f3c', item: 'phones', line: "Cannot hear you. Mixtape, side B." },
      { skin: '#e8b48a', hair: '#3a2a20', cut: 'flat', shirt: '#3f6fd1', pants: '#5a4a3a', item: 'floppy', line: "My whole thesis is on this. 1.44 megabytes." },
      { skin: '#f0c9a4', hair: '#e9e4dc', cut: 'bun', shirt: '#7a2f3c', pants: '#3a3f55', item: 'camera', line: "Say cheese! It prints in a minute." },
      { skin: '#c68a5e', hair: '#52ae32', cut: 'mohawk', shirt: '#1a1210', pants: '#1a1210', item: 'none', line: "I was into retro before it was retro." }
    ];
    function person(p, t) {
      var s = p.s, x = p.x, walk = Math.abs(p.tx - p.x) > 0.6, k = s.kid ? 3 : 0, y = GY - (p.hop > 0 ? Math.round(Math.abs(Math.sin(p.hop / 150 * Math.PI)) * 5) : 0);
      var bob = walk ? 0 : (Math.floor(t / 520 + p.ph) % 2), fr = walk ? Math.floor(t / 130) % 2 : 0, by = y - 15 + k - bob, hy = by - 7;
      c.globalAlpha = p.a;
      if (s.item === 'surf') { r(x - 7, y - 30, 4, 28, '#f7e05a'); r(x - 6, y - 32, 2, 2, '#f7e05a'); r(x - 6, y - 26, 2, 20, '#e84e19'); }
      r(x - 2, y - 7 + k, 2, 7 - k - (walk && fr ? 1 : 0), s.pants); r(x + 1, y - 7 + k, 2, 7 - k - (walk && !fr ? 1 : 0), s.pants);
      r(x - 2, y - 1, 3, 1, '#0f0b09'); r(x + 1, y - 1, 3, 1, '#0f0b09');
      r(x - 3, by, 7, 8 - (s.kid ? 1 : 0), s.shirt); r(x - 3, by + 1, 1, 5, 'rgba(0,0,0,.25)');
      r(x - 3, hy, 7, 7, s.skin); r(x + 2, hy + 3, 1, 1, '#0f0b09'); r(x + 3, hy + 4, 1, 1, 'rgba(0,0,0,.2)');
      if (s.cut === 'long') { r(x - 4, hy - 1, 8, 2, s.hair); r(x - 4, hy, 2, 9, s.hair); }
      else if (s.cut === 'flat') { r(x - 3, hy - 1, 7, 2, s.hair); r(x - 3, hy, 1, 3, s.hair); }
      else if (s.cut === 'bald') { r(x - 3, hy + 2, 1, 3, s.hair); r(x - 2, hy + 5, 4, 2, s.hair); r(x + 1, hy + 2, 3, 1, '#0f0b09'); }
      else if (s.cut === 'bun') { r(x - 3, hy - 1, 7, 2, s.hair); r(x - 5, hy - 2, 3, 3, s.hair); }
      else if (s.cut === 'cap') { r(x - 3, hy - 1, 7, 2, '#e84e19'); r(x + 3, hy, 3, 1, '#e84e19'); r(x - 3, hy + 1, 1, 2, s.hair); }
      else if (s.cut === 'afro') { r(x - 4, hy - 3, 9, 4, s.hair); r(x - 5, hy - 1, 2, 5, s.hair); }
      else if (s.cut === 'mohawk') { r(x - 1, hy - 4, 3, 4, s.hair); }
      r(x + 1, by + 1, 2, 5, s.shirt); r(x + 2, by + 6, 2, 1, s.skin);
      if (s.item === 'boombox') { r(x + 3, by + 5, 9, 5, '#2b2b30'); r(x + 4, by + 6, 2, 2, '#9aa0a8'); r(x + 9, by + 6, 2, 2, '#9aa0a8'); r(x + 4, by + 4, 7, 1, '#9aa0a8'); if (Math.floor(t / 260) % 2) r(x + 7, by + 6, 1, 1, '#e84e19'); }
      else if (s.item === 'crt') { r(x + 2, by + 1, 8, 7, '#d9cdb0'); r(x + 3, by + 2, 5, 4, Math.floor(t / 400) % 3 ? '#52ae32' : '#7ed95a'); r(x + 9, by + 2, 1, 4, '#b8ab8c'); }
      else if (s.item === 'phone') { r(x + 3, by + 3, 2, 3, '#e9edf5'); r(x + 3, hy + 2, 2, 3, 'rgba(210,230,255,.35)'); }
      else if (s.item === 'skate') { r(x - 6, by + 3, 3, 9, '#7a2f3c'); r(x - 6, by + 4, 1, 1, '#e9d1b2'); r(x - 6, by + 10, 1, 1, '#e9d1b2'); }
      else if (s.item === 'game') { r(x + 2, by + 3, 4, 3, '#b9bcc4'); r(x + 3, by + 3, 2, 2, '#8fe06a'); }
      else if (s.item === 'phones') { r(x - 4, hy + 1, 1, 4, '#e84e19'); r(x - 3, hy - 2, 7, 1, '#e84e19'); r(x + 3, hy + 1, 1, 4, '#e84e19'); }
      else if (s.item === 'floppy') { r(x + 3, by + 3, 4, 4, '#2b3a67'); r(x + 4, by + 3, 2, 1, '#c9ccd4'); r(x + 4, by + 5, 2, 2, '#e9d1b2'); }
      else if (s.item === 'camera') { r(x + 2, by + 2, 5, 4, '#2b2b30'); r(x + 4, by + 3, 2, 2, '#9ad0ff'); if (p.flash > 0) { r(x + 2, by - 2, 9, 9, 'rgba(255,255,255,.85)'); } }
      c.globalAlpha = 1;
    }
    var queue = [], castI = 0, lastT = 0, nextMove = 2600, step = 0;
    function spawn(x, tx) { var s = CAST[castI++ % CAST.length]; queue.push({ s: s, x: x, tx: tx, a: 1, ph: Math.random() * 4, flash: 0, hop: 0, leaving: false }); }
    for (var i = 0; i < 9; i++) spawn(FIRST - i * SLOT, FIRST - i * SLOT);
    var stars = []; for (var n = 0; n < 46; n++) stars.push([(n * 97) % W, (n * 53) % 58, n % 5]);
    var sky = ['#1c1422', '#241732', '#3a1f3d', '#5c2742', '#8a3140', '#c0492f', '#e9792b', '#f7b23a'];
    function scene(t) {
      var i, x, y; hotK += ((hot ? 1 : 0) - hotK) * 0.12; var glow = 0.25 + 0.15 * hotK, bh = (104 + EX) / 8; /* steady light: it only brightens, smoothly, under the pointer */
      for (i = 0; i < sky.length; i++) r(0, i * bh, W, Math.ceil(bh) + 1, sky[i]);
      for (i = 0; i < stars.length; i++) r(stars[i][0], stars[i][1] * (1 + EX / 60), 1, 1, '#f3e7c8');
      r(40, 18, 14, 14, '#f3e7c8'); r(38, 20, 18, 10, '#f3e7c8'); r(44, 22, 3, 3, '#d9caa2'); r(49, 27, 2, 2, '#d9caa2');
      /* the upper floors of the museum, as tall as the window needs */
      if (EX > 0) { r(200, 10, 184, EX + 2, '#3a2820'); r(198, 8, 186, 4, '#6b4c3b'); r(198, 12, 186, 1, '#261b16');
        for (y = 16; y < EX + 10; y += 6) { r(200, y + 5, 184, 1, 'rgba(0,0,0,.22)'); for (x = 200 + ((y / 6 | 0) % 2 ? 0 : 6); x < W; x += 12) r(x, y, 1, 5, 'rgba(0,0,0,.22)'); }
        if (EX >= 46) for (x = 214; x < 370; x += 40) { var wy = 12 + Math.round((EX - 30) / 2); r(x - 2, wy - 2, 26, 30, '#e9d1b2'); r(x, wy, 22, 26, (x / 40 | 0) % 2 ? '#f7c96a' : '#10212a'); r(x + 10, wy, 2, 26, '#e9d1b2'); r(x, wy + 12, 22, 2, '#e9d1b2'); r(x - 2, wy + 28, 26, 2, '#b89f80'); } }
      c.save(); c.translate(0, EX);
      /* skyline */
      var sk = [[0, 30, 46], [28, 22, 62], [48, 34, 40], [80, 26, 54], [104, 40, 36], [142, 30, 58], [170, 30, 44]];
      for (i = 0; i < sk.length; i++) { r(sk[i][0], 104 - sk[i][2], sk[i][1], sk[i][2] + 4, '#160f1a'); for (y = 108 - sk[i][2]; y < 100; y += 6) for (x = sk[i][0] + 3; x < sk[i][0] + sk[i][1] - 3; x += 5) if ((x * 7 + y * 3 + i) % 4 === 0) r(x, y, 2, 2, (x + y) % 3 ? '#f7b23a' : '#8fe06a'); }
      /* low wall with posters */
      r(0, 100, 204, 30, '#2c1f1a'); r(0, 100, 204, 2, '#4a352b');
      for (x = 8; x < 196; x += 34) { r(x, 106, 20, 18, ['#f7a918', '#52ae32', '#e84e19', '#e9d1b2', '#3f6fd1', '#d94f8c'][(x / 34 | 0) % 6]); r(x + 3, 109, 14, 2, '#261b16'); r(x + 3, 113, 9, 2, '#261b16'); r(x + 3, 118, 12, 3, 'rgba(38,27,22,.5)'); }
      /* museum facade */
      r(200, 10, 184, 120, '#3a2820'); r(198, 8, 186, 4, '#6b4c3b'); r(198, 12, 186, 1, '#261b16');
      for (y = 16; y < 128; y += 6) for (x = 200 + ((y / 6) % 2 ? 0 : 6); x < W; x += 12) r(x, y, 1, 5, 'rgba(0,0,0,.22)');
      for (y = 21; y < 128; y += 6) r(200, y, 184, 1, 'rgba(0,0,0,.22)');
      /* windows with glowing screens */
      [[210, 72], [340, 72]].forEach(function (w, n) { r(w[0] - 2, w[1] - 2, 32, 34, '#e9d1b2'); r(w[0], w[1], 28, 30, '#10212a'); r(w[0] + 13, w[1], 2, 30, '#e9d1b2'); r(w[0], w[1] + 14, 28, 2, '#e9d1b2');
        r(w[0] + 4, w[1] + 18, 8, 7, '#d9cdb0'); r(w[0] + 5, w[1] + 19, 6, 4, '#52ae32'); r(w[0] + 17, w[1] + 4, 7, 6, '#d9cdb0'); r(w[0] + 18, w[1] + 5, 5, 3, (Math.floor(t / 500) + n) % 3 ? '#3f6fd1' : '#9ad0ff'); r(w[0] - 2, w[1] + 32, 32, 2, '#b89f80'); });
      /* sign board with running bulbs */
      r(230, 20, 100, 30, '#140d0b'); r(230, 20, 100, 1, '#f7a918'); r(230, 49, 100, 1, '#f7a918'); r(230, 20, 1, 30, '#f7a918'); r(329, 20, 1, 30, '#f7a918');
      for (x = 233; x < 328; x += 5) { r(x, 22, 2, 2, '#ffe9a0'); r(x, 46, 2, 2, '#ffe9a0'); }
      r(278, 50, 4, 8, '#140d0b');
      /* halo, door frame, doorway */
      c.globalAlpha = glow; r(246, 54, 68, 78, '#ffd36b'); c.globalAlpha = glow * 1.2; r(252, 60, 56, 70, '#ffe08a'); c.globalAlpha = 1;
      r(258, 64, 44, 66, '#e9d1b2'); r(256, 62, 48, 3, '#b89f80');
      var cols = ['#f7a918', '#f9bd3c', '#fbd062', '#fde38e', '#fff3c0', '#fff8dc'];
      for (x = 0; x < 36; x++) { var d = Math.abs(x - 17.5) / 18; r(262 + x, 68, 1, 62, cols[Math.min(5, Math.floor((1 - d) * 6 + (hotK > 0.5 ? 1 : 0)))]); }
      r(268, 104, 8, 6, 'rgba(120,70,10,.35)'); r(270, 110, 4, 20, 'rgba(120,70,10,.3)'); r(284, 98, 9, 8, 'rgba(120,70,10,.3)'); r(286, 106, 5, 24, 'rgba(120,70,10,.25)');
      /* open door leaf */
      for (i = 0; i < 12; i++) r(298 + i, 68 + Math.floor(i / 3), 1, 62 + Math.floor(i / 4), i % 4 === 3 ? '#4f3019' : '#6b4426'); r(306, 100, 2, 3, '#f7a918');
      /* pavement and light on the ground */
      r(0, 130, W, 30, '#6d5646'); r(0, 130, W, 1, '#8a705c'); for (x = -10; x < W; x += 24) r(x + 6, 131, 1, 22, 'rgba(0,0,0,.14)'); r(0, 153, W, 7, '#1a1210'); r(0, 153, W, 1, '#3a2a22');
      for (y = 0; y < 23; y++) { c.globalAlpha = (glow + 0.16) * (1 - y / 30); r(262 - y * 1.3, 130 + y, 36 + y * 2.6, 1, '#ffe08a'); } c.globalAlpha = 1;
      /* rope */
      r(250, 122, 2, 10, '#f7a918'); r(249, 120, 4, 2, '#ffe9a0'); r(310, 122, 2, 10, '#f7a918'); r(309, 120, 4, 2, '#ffe9a0');
      /* people, back to front */
      for (i = queue.length - 1; i >= 0; i--) person(queue[i], t);
      c.restore();
    }
    function tick(t) {
      var dt = Math.min(200, t - lastT); lastT = t; step = Math.floor(t / 240);
      nextMove -= dt;
      if (nextMove <= 0 && queue.length) { nextMove = 3400; var f = queue[0]; if (!f.leaving) { f.leaving = true; f.tx = DX + 2; for (var i = 1; i < queue.length; i++) queue[i].tx += SLOT; spawn(-14, FIRST - (queue.length - 1) * SLOT); } }
      for (var j = queue.length - 1; j >= 0; j--) { var p = queue[j], d = p.tx - p.x, v = 26 * dt / 1000; p.x += Math.abs(d) <= v ? d : (d > 0 ? v : -v);
        if (p.hop > 0) p.hop -= dt;
        if (p.flash > 0) p.flash -= dt;
        if (p.leaving && p.x > DX - 14) p.a = Math.max(0, (DX + 2 - p.x) / 16); if (p.leaving && p.x >= DX + 1.5) queue.splice(j, 1); }
      if (talker) { if (queue.indexOf(talker) < 0 || t > talkEnd) { talker = null; say.style.display = 'none'; } else { say.style.left = (talker.x / W * 100) + '%'; } }
      scene(t);
    }
    /* click a person: they hop and say their line; click anywhere else to go in */
    var talker = null, talkEnd = 0;
    a.addEventListener('click', function (e) {
      var rc = cv.getBoundingClientRect(), cx = (e.clientX - rc.left) / rc.width * W, cy = (e.clientY - rc.top) / rc.height * H - EX, best = null, bd = 9;
      for (var i = 0; i < queue.length; i++) { var d = Math.abs(queue[i].x - cx); if (d < bd && cy > GY - 36 && cy < GY + 4 && !queue[i].leaving) { bd = d; best = queue[i]; } }
      if (!best) return;
      e.preventDefault(); best.hop = 450; if (best.s.item === 'camera') best.flash = 160;
      talker = best; talkEnd = performance.now() + 3200; say.textContent = best.s.line; say.style.left = (best.x / W * 100) + '%'; say.style.top = ((GY + EX - (best.s.item === 'surf' ? 36 : 28)) / H * 100) + '%'; say.style.display = 'block';
      if (reduce) setTimeout(function () { say.style.display = 'none'; talker = null; }, 3200);
    });
    var on = false, timer = null;
    function run() { if (timer || reduce) return; timer = setInterval(function () { if (on && !document.hidden) tick(performance.now()); }, 66); }
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { on = en[0].isIntersecting; }, { rootMargin: '200px' }).observe(sec); else on = true;
    /* the section fills the window: the canvas gets as many extra rows of sky and building as the window is tall,
       and on narrow screens the scene is cropped around the door */
    var tipEl = a.querySelector('.door__tip'), hintEl = a.querySelector('.door__hint');
    function layout() {
      var vw = sec.clientWidth || innerWidth, vh = innerHeight;
      H = clamp(Math.round(W * vh / vw), BH, 260); EX = H - BH; if (cv.height !== H) cv.height = H;
      var ww = Math.max(vw, vh * W / H), tx = clamp(0.6 * vw - 0.729 * ww, vw - ww, 0);
      sec.style.height = Math.min(vh, ww * H / W) + 'px'; a.style.width = ww + 'px'; a.style.transform = 'translateX(' + tx + 'px)';
      sign.style.top = ((26.4 + EX) / H * 100) + '%'; tipEl.style.top = ((56.8 + EX) / H * 100) + '%'; hintEl.style.left = (16 - tx) + 'px';
      scene(performance.now());
    }
    addEventListener('resize', function () { layout(); window.dispatchEvent(new Event('museum:layout')); });
    lastT = performance.now(); layout(); run();
  }

  /* Screensaver: a minute without input and the title starts bouncing around a black screen. */
  function initSaver() {
    if (reduce) return;
    var el = mk('div'); el.id = 'saver'; el.setAttribute('aria-hidden', 'true'); var b = mk('b', null, 'Old but Gold'), hint = mk('i', null, 'move the mouse to wake up'); el.appendChild(b); el.appendChild(hint); document.body.appendChild(el);
    var cols = ['#52ae32', '#f7a918', '#e84e19', '#e9d1b2', '#3f6fd1'], ci = 0, x = 60, y = 60, vx = 2.4, vy = 1.8, raf = 0, idle = 0;
    function loop() { var w = innerWidth - b.offsetWidth, h = innerHeight - b.offsetHeight; x += vx; y += vy;
      if (x < 0 || x > w) { vx = -vx; x = clamp(x, 0, w); b.style.color = cols[++ci % cols.length]; } if (y < 0 || y > h) { vy = -vy; y = clamp(y, 0, h); b.style.color = cols[++ci % cols.length]; }
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; raf = requestAnimationFrame(loop); }
    function wake() { if (el.classList.contains('on')) { el.classList.remove('on'); cancelAnimationFrame(raf); } clearTimeout(idle); idle = setTimeout(function () { if (document.hidden) return wake(); b.style.color = cols[0]; el.classList.add('on'); loop(); }, 60000); }
    ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, wake, { passive: true }); }); wake();
  }

  function start() {
    addNav(); initDoor(); initReel(); initHero(); initSaver();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(addNav, 200); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
