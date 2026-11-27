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
    var W = 384, BH = 160, H = BH, EX = 0, GY = 147, DX = 280, SLOT = 22, FIRST = 238;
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
    /* ---------- 16-bit look: everything is drawn at twice the old resolution, with shading, outlines and dithering ---------- */
    function r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); }
    var shadeCache = {};
    function sh(hex, f) { var k = hex + f, v = shadeCache[k]; if (v) return v; var n = parseInt(hex.slice(1), 16), R = n >> 16, G = n >> 8 & 255, B = n & 255;
      if (f < 1) { R *= f; G *= f; B *= f; } else { R += (255 - R) * (f - 1); G += (255 - G) * (f - 1); B += (255 - B) * (f - 1); }
      return (shadeCache[k] = 'rgb(' + (R | 0) + ',' + (G | 0) + ',' + (B | 0) + ')'); }
    var INK = '#170f2e';
    /* who is in the queue */
    var CAST = [
      { skin: '#e8b48a', hair: '#f1d36b', cut: 'long', shirt: '#2aa6a1', pants: '#3a3f55', style: 'dress', acc: 'tote', bag: '#e5512a', line: 'I came for the gift shop. Fine, and the Tamagotchi.' },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'flat', shirt: '#e84e19', pants: '#2b3a67', style: 'hoodie', acc: 'backpack', bag: '#f7c948', tall: 2, line: 'Three museums today. This is the fun one.' },
      { skin: '#f0c9a4', hair: '#c9c4bd', cut: 'bald', shirt: '#6b7a4f', pants: '#4a3a2e', style: 'jacket', acc: 'scarf', beard: 1, glasses: 1, line: 'I learned to code on one of these. In 1989.' },
      { skin: '#e8b48a', hair: '#7b3fa0', cut: 'bun', shirt: '#f7a918', pants: '#261b16', style: 'stripe', acc: 'coffee', line: 'Is the queue always this long? Worth it.' },
      { skin: '#c68a5e', hair: '#261b16', cut: 'cap', shirt: '#52ae32', pants: '#3a3f55', style: 'shorts', acc: 'skate', line: 'I heard there is a Sega inside.' },
      { skin: '#f0c9a4', hair: '#b5482a', cut: 'long', shirt: '#d94f8c', pants: '#2b3a67', acc: 'balloon', bag: '#ff5a5a', kid: 1, line: 'Mum says I can press ALL the buttons.' },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'afro', shirt: '#e9d1b2', pants: '#7a2f3c', style: 'jacket', under: '#f7a918', acc: 'phones', tall: 1, line: 'Cannot hear you. Mixtape, side B.' },
      { skin: '#e8b48a', hair: '#3a2a20', cut: 'beanie', shirt: '#3f6fd1', pants: '#5a4a3a', style: 'hoodie', acc: 'dog', line: 'He just wants to see the Nokia.' },
      { skin: '#f0c9a4', hair: '#e9e4dc', cut: 'hat', shirt: '#7a2f3c', pants: '#3a3f55', style: 'dress', acc: 'camera', glasses: 1, line: 'Say cheese! It prints in a minute.' },
      { skin: '#c68a5e', hair: '#52ae32', cut: 'mohawk', shirt: '#1a1210', pants: '#1a1210', print: '#d6427a', acc: 'none', tall: 2, line: 'I was into retro before it was retro.' },
      { skin: '#f0c9a4', hair: '#5a3418', cut: 'flat', shirt: '#f3ead8', pants: '#2f6f9f', style: 'jacket', under: '#7fb2c8', acc: 'umbrella', glasses: 1, line: 'It said rain. It always says rain.' },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'bun', shirt: '#b06ad6', pants: '#261b16', acc: 'book', tall: 1, line: 'It is the manual. I actually read it.' }
    ];
    function person(p, t) {
      var s = p.s, x = p.x, walk = Math.abs(p.tx - p.x) > 0.6, kid = s.kid ? 6 : 0, tall = s.tall || 0;
      var y = GY - (p.hop > 0 ? Math.round(Math.abs(Math.sin(p.hop / 150 * Math.PI)) * 6) : 0);
      var bob = walk ? 0 : (Math.floor(t / 560 + p.ph) % 2) * 0.5, fr = walk ? Math.floor(t / 120) % 4 : -1;
      var ty = y - 21 + kid - bob - tall, hy = ty - 9.5, q = function (dx, dy, w, h, col) { r(x + dx, dy, w, h, col); };
      var dress = s.style === 'dress', legc = dress ? s.skin : s.pants, bag = s.bag || '#3f6fd1';
      c.globalAlpha = p.a * 0.3; r(x - 5.5, GY - 0.5, 11, 2, '#000'); c.globalAlpha = p.a;
      /* carried behind the body */
      if (s.acc === 'backpack') { q(-9, ty - 0.5, 6, 11.5, INK); q(-8.5, ty, 5, 10.5, bag); q(-8.5, ty, 1.5, 10.5, sh(bag, 1.3)); q(-8, ty + 5.5, 4, 4, sh(bag, 0.75)); q(-8, ty + 5.5, 4, 0.5, sh(bag, 1.4)); q(-7.5, ty - 1.5, 3, 1.5, INK); q(-6.5, ty + 2, 1.5, 1, '#f7c948'); }
      if (s.acc === 'skate') { q(-8.5, ty + 1, 4, 14, INK); q(-8, ty + 1.5, 3, 13, '#b23a52'); q(-8, ty + 1.5, 1, 13, '#d9627a'); q(-8.5, ty + 2.5, 1, 2, '#f3d3a6'); q(-8.5, ty + 11, 1, 2, '#f3d3a6'); }
      if (s.acc === 'umbrella') { q(-7.5, ty + 3, 2.5, 17, INK); q(-7, ty + 3.5, 1.5, 15, '#d6427a'); q(-7, ty + 3.5, 0.5, 15, '#ff8ab0'); q(-6.5, ty + 18.5, 0.5, 2, '#c9ccd4'); q(-7.5, ty + 1.5, 2.5, 2, '#5a3418'); }
      if (s.style === 'hoodie') { q(-6.5, hy + 2, 3.5, 8.5, INK); q(-6, hy + 2.5, 2.5, 7.5, sh(s.shirt, 0.82)); }
      /* legs and shoes */
      var l1 = fr === 1 ? -1.5 : fr === 3 ? 1 : 0, l2 = fr === 1 ? 1 : fr === 3 ? -1.5 : 0, lh = 10 - kid * 0.6 + tall, ly = y - lh - 1;
      q(-4, ly - 0.5, 8, lh + 1, INK);
      q(-3.5 + l1, ly, 3.5, lh, legc); q(-3.5 + l1, ly, 1, lh, sh(legc, 1.2)); q(0.5 + l2, ly, 3, lh, sh(legc, 0.8));
      if (s.style === 'shorts') { q(-3.5 + l1, ly + 4.5, 3.5, lh - 4.5, s.skin); q(0.5 + l2, ly + 4.5, 3, lh - 4.5, sh(s.skin, 0.85)); q(-3.5, ly + lh - 3, 7, 1.5, '#f3ead8'); }
      var shoe = s.shoe || '#f3ead8'; q(-4.5 + l1, y - 2, 5, 2, INK); q(-4 + l1, y - 2, 4.5, 1, shoe); q(0 + l2, y - 2, 5, 2, INK); q(0.5 + l2, y - 2, 4.5, 1, sh(shoe, 0.8));
      if (dress) { q(-5.5, ly - 1, 11, 7, INK); q(-5, ly - 0.5, 10, 6, s.shirt); q(-5, ly - 0.5, 1.5, 6, sh(s.shirt, 1.25)); q(2.5, ly - 0.5, 2.5, 6, sh(s.shirt, 0.75)); q(-5, ly + 4.5, 10, 1, sh(s.shirt, 0.6)); }
      /* torso */
      var th = 10.5 - kid * 0.5;
      q(-5, ty - 0.5, 10, th + 1, INK); q(-4.5, ty, 9, th, s.shirt); q(-4.5, ty, 1.5, th, sh(s.shirt, 1.28)); q(2, ty, 2.5, th, sh(s.shirt, 0.74));
      if (!dress) { q(-4.5, ty + th - 1.5, 9, 1.5, sh(s.pants, 0.6)); q(-0.5, ty + th - 1.5, 1.5, 1.5, '#f7c948'); }
      q(-1.5, ty - 1.5, 3, 2, sh(s.skin, 0.82));
      if (s.style === 'jacket') { q(-1, ty, 3, th - 1.5, s.under || '#f3ead8'); q(-1.5, ty, 0.5, th - 1.5, INK); q(2, ty, 0.5, th - 1.5, INK); q(-2.5, ty, 1.5, 2.5, sh(s.shirt, 1.4)); }
      else if (s.style === 'hoodie') { q(-2.5, ty + 5.5, 5.5, 3, sh(s.shirt, 0.7)); q(-0.5, ty + 0.5, 0.5, 3.5, '#f3ead8'); q(1, ty + 0.5, 0.5, 3.5, '#f3ead8'); }
      else if (s.style === 'stripe') { for (var k = 1.5; k < th - 2; k += 2.5) q(-4.5, ty + k, 9, 1, sh(s.shirt, 0.6)); }
      else if (!dress) { q(-3, ty + 3, 4.5, 3, s.print || sh(s.shirt, 1.45)); }
      if (s.acc === 'backpack') { q(-3.5, ty, 1.5, th - 2, sh(bag, 0.7)); }
      if (s.acc === 'scarf') { q(-5, ty - 2, 10, 3, INK); q(-4.5, ty - 1.5, 9, 2, '#e5512a'); q(-4.5, ty - 1.5, 9, 0.5, '#ff8a5a'); q(-3.5, ty + 0.5, 3, 8, INK); q(-3, ty + 0.5, 2, 7.5, '#e5512a'); q(-3, ty + 7, 2, 1, '#f7c948'); }
      /* head */
      q(-5, hy - 0.5, 10, 9.5, INK); q(-4.5, hy, 9, 8.5, s.skin); q(-4.5, hy, 2, 8.5, sh(s.skin, 0.86)); q(-4.5, hy + 7, 9, 1.5, sh(s.skin, 0.84)); q(4.5, hy + 4, 1, 1.5, s.skin); q(4.5, hy + 5.5, 1, 0.5, INK);
      var blink = Math.floor(t / 180 + p.ph * 7) % 23 === 0;
      if (blink) q(1, hy + 3.5, 2.5, 0.5, INK); else { q(1, hy + 2.5, 2.5, 2.5, '#fff'); q(2, hy + 3, 1.5, 2, INK); }
      q(0.5, hy + 1.5, 3.5, 0.5, sh(s.hair, 0.7)); q(1.5, hy + 6.5, 2.5, 0.5, '#7a2f3c'); q(-0.5, hy + 5, 1.5, 1, '#f08a8a');
      if (s.beard) { q(-2, hy + 5.5, 6.5, 3.5, s.hair); q(1.5, hy + 6.5, 2, 0.5, '#7a2f3c'); }
      if (s.glasses) { q(0, hy + 2, 4.5, 0.5, INK); q(0, hy + 2, 0.5, 3.5, INK); q(4, hy + 2, 0.5, 3.5, INK); q(0, hy + 5, 4.5, 0.5, INK); q(-4.5, hy + 2.5, 4.5, 0.5, INK); }
      if (s.cut === 'long') { q(-5.5, hy - 2, 10.5, 3.5, INK); q(-5, hy - 1.5, 9.5, 3, s.hair); q(-5.5, hy, 3.5, 13, INK); q(-5, hy, 2.5, 12.5, s.hair); q(-5, hy - 1.5, 6, 1, sh(s.hair, 1.35)); q(3, hy + 1, 1.5, 2, s.hair); }
      else if (s.cut === 'flat') { q(-5.5, hy - 2, 10.5, 3.5, INK); q(-5, hy - 1.5, 9.5, 3, s.hair); q(-5, hy, 2, 4, s.hair); q(-4, hy - 1.5, 5, 1, sh(s.hair, 1.5)); }
      else if (s.cut === 'bald') { q(-5, hy + 2, 2, 5, s.hair); q(-4.5, hy - 0.5, 9, 1, sh(s.skin, 1.2)); }
      else if (s.cut === 'bun') { q(-5.5, hy - 2, 10.5, 3.5, INK); q(-5, hy - 1.5, 9.5, 3, s.hair); q(-8, hy - 3.5, 5, 5, INK); q(-7.5, hy - 3, 4, 4, s.hair); q(-7, hy - 3, 2, 1, sh(s.hair, 1.4)); q(-5, hy, 2, 5, s.hair); }
      else if (s.cut === 'cap') { q(-5.5, hy - 2.5, 10.5, 4, INK); q(-5, hy - 2, 9.5, 3, '#e84e19'); q(4, hy, 4.5, 2, INK); q(4, hy + 0.5, 4, 1, '#e84e19'); q(-5, hy - 2, 5, 1, '#ff8a5a'); q(-5, hy + 1, 2, 3, s.hair); }
      else if (s.cut === 'afro') { q(-7, hy - 5, 14, 8, INK); q(-6.5, hy - 4.5, 13, 7, s.hair); q(-7, hy, 3.5, 6, INK); q(-6.5, hy, 2.5, 5.5, s.hair); q(-4, hy - 4.5, 6, 1, sh(s.hair, 1.6)); }
      else if (s.cut === 'mohawk') { q(-2.5, hy - 6, 5.5, 6.5, INK); q(-2, hy - 5.5, 4.5, 6, s.hair); q(-2, hy - 5.5, 1.5, 6, sh(s.hair, 1.4)); q(-4.5, hy, 1.5, 3, sh(s.skin, 0.7)); }
      else if (s.cut === 'beanie') { q(-5.5, hy - 3, 10.5, 5, INK); q(-5, hy - 2.5, 9.5, 4, '#3fae4a'); q(-5, hy + 0.5, 9.5, 1, '#2f8a3e'); q(-5, hy - 2.5, 4, 1, '#8fe06a'); q(-1.5, hy - 5, 3.5, 3, INK); q(-1, hy - 4.5, 2.5, 2, '#f3ead8'); q(-5, hy + 1.5, 2, 3, s.hair); }
      else if (s.cut === 'hat') { q(-7.5, hy - 1, 15, 2.5, INK); q(-7, hy - 0.5, 14, 1.5, '#c99a5a'); q(-4.5, hy - 5, 9, 4.5, INK); q(-4, hy - 4.5, 8, 4, '#d9b06a'); q(-4, hy - 1.5, 8, 1, '#7a2f3c'); q(-5, hy + 1.5, 2, 6, s.hair); }
      if (s.acc === 'phones') { q(-5.5, hy + 1, 2, 5.5, INK); q(-5, hy + 1.5, 1.5, 4.5, '#ff5a3a'); q(-5, hy - 3, 10, 1.5, INK); q(-4.5, hy - 2.5, 9, 0.5, '#ff5a3a'); q(4, hy + 1, 2, 5.5, INK); q(4.5, hy + 1.5, 1, 4.5, '#ff5a3a'); }
      /* front arm and what the hand does */
      var ay = ty + 1 + (walk ? (fr % 2 ? 0.5 : -0.5) : 0), up = s.acc === 'balloon' || s.acc === 'coffee';
      if (up) { q(1, ay - 0.5, 4, 5, INK); q(1.5, ay, 3, 4, sh(s.shirt, 0.9)); q(3, ay + 1.5, 4.5, 3.5, INK); q(3.5, ay + 2, 3.5, 2.5, sh(s.shirt, 0.9)); q(6, ay + 1, 3, 3.5, INK); q(6.5, ay + 1.5, 2, 2.5, s.skin); }
      else { q(1, ay - 0.5, 4, 8.5, INK); q(1.5, ay, 3, 7.5, sh(s.shirt, 0.9)); q(1.5, ay, 1, 7.5, sh(s.shirt, 1.2)); q(2, ay + 6.5, 3, 2.5, INK); q(2.5, ay + 7, 2, 1.5, s.skin); }
      if (s.acc === 'tote') { q(3, ay + 8, 0.5, 3, INK); q(5.5, ay + 8, 0.5, 3, INK); q(1, ay + 10.5, 7.5, 8, INK); q(1.5, ay + 11, 6.5, 7, '#f3ead8'); q(1.5, ay + 11, 6.5, 1, '#fff'); q(3, ay + 13, 3.5, 3, bag); q(6.5, ay + 11, 1.5, 7, '#d8ccb6'); }
      else if (s.acc === 'coffee') { q(6, ay - 2.5, 4, 5, INK); q(6.5, ay - 2, 3, 4, '#f3ead8'); q(6.5, ay - 0.5, 3, 1.5, '#a8552e'); q(6.5, ay - 2.5, 3, 1, '#5a3418'); c.globalAlpha = p.a * 0.5; var st = Math.floor(t / 400 + p.ph) % 3; q(7 + (st === 1 ? 0.5 : 0), ay - 5 - st, 1, 1.5, '#fff'); q(8 - (st === 2 ? 0.5 : 0), ay - 7 - st, 1, 1.5, '#fff'); c.globalAlpha = p.a; }
      else if (s.acc === 'balloon') { var sw = Math.sin(t / 700 + p.ph) * 1.5; for (var b2 = 0; b2 < 16; b2 += 0.5) q(7.5 + sw * (b2 / 16), ay + 1 - b2, 0.5, 0.5, '#f3ead8'); q(4 + sw, ay - 26, 8.5, 10.5, INK); q(4.5 + sw, ay - 25.5, 7.5, 9.5, bag); q(5 + sw, ay - 25, 2.5, 3, sh(bag, 1.5)); q(9.5 + sw, ay - 25.5, 2.5, 9.5, sh(bag, 0.75)); q(7.5 + sw, ay - 16, 1.5, 1.5, sh(bag, 0.75)); }
      else if (s.acc === 'book') { q(2.5, ay + 4, 7, 6.5, INK); q(3, ay + 4.5, 6, 5.5, '#2f6f9f'); q(3, ay + 4.5, 1, 5.5, '#7fb2c8'); q(4.5, ay + 6, 3.5, 1, '#f3d3a6'); q(8.5, ay + 5, 0.5, 4.5, '#f3ead8'); }
      else if (s.acc === 'camera') { q(2.5, ay + 2, 9, 7, INK); q(3, ay + 2.5, 8, 6, '#3b3d4a'); q(3, ay + 2.5, 8, 1, '#6b6e80'); q(5.5, ay + 4, 4, 4, INK); q(6, ay + 4.5, 3, 3, '#8fd0ff'); q(6.5, ay + 5, 1, 1, '#fff'); if (p.flash > 0) { c.globalAlpha = p.a * 0.85; q(1, ay - 6, 16, 16, '#fff'); c.globalAlpha = p.a * 0.4; q(-4, ay - 11, 26, 26, '#fff'); c.globalAlpha = p.a; } }
      else if (s.acc === 'dog') { var dx = 9, dyy = GY - 7.5, wag = Math.floor(t / 160 + p.ph) % 2; for (var l = 0; l < 7; l += 0.5) q(4.5 + l * 0.75, ay + 8 + l * 0.9, 0.5, 0.5, '#e5512a');
        q(dx - 0.5, dyy + 0.5, 9, 5.5, INK); q(dx, dyy + 1, 8, 4.5, '#c98a4a'); q(dx, dyy + 1, 8, 1, '#e6b070'); q(dx + 6, dyy - 3, 5.5, 5.5, INK); q(dx + 6.5, dyy - 2.5, 4.5, 4.5, '#c98a4a'); q(dx + 9.5, dyy - 0.5, 2.5, 2.5, INK); q(dx + 10, dyy, 2, 1.5, '#f3ead8'); q(dx + 11.5, dyy, 1, 1, INK); q(dx + 8.5, dyy - 1.5, 1, 1, INK); q(dx + 6, dyy - 4.5, 2, 3, INK); q(dx + 6.5, dyy - 4, 1, 2.5, '#8a5428');
        q(dx + 0.5, dyy + 5.5, 2, 2.5, INK); q(dx + 1, dyy + 5.5, 1, 2, '#c98a4a'); q(dx + 5.5, dyy + 5.5, 2, 2.5, INK); q(dx + 6, dyy + 5.5, 1, 2, '#c98a4a'); q(dx - 2, dyy - (wag ? 2 : 0.5), 2.5, 3, INK); q(dx - 1.5, dyy + 0.5 - (wag ? 2 : 0.5), 1.5, 2, '#e6b070'); q(dx + 5, dyy + 0.5, 1.5, 4.5, '#e5512a'); }
      c.globalAlpha = 1;
    }
    var queue = [], castI = 0, lastT = 0, nextMove = 2600, step = 0;
    function spawn(x, tx) { var s = CAST[castI++ % CAST.length]; queue.push({ s: s, x: x, tx: tx, a: 1, ph: Math.random() * 4, flash: 0, hop: 0, leaving: false }); }
    for (var i = 0; i < 9; i++) spawn(FIRST - i * SLOT, FIRST - i * SLOT);
    var bg = document.createElement('canvas'), SUNSET = ['#150f33', '#211448', '#33175f', '#531b74', '#7e2283', '#b02d86', '#dc4a78', '#f47261', '#f9a257', '#fdd07c'];
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    /* everything that does not move is painted once into an off-screen canvas */
    function paintBG() {
      bg.width = W * 2; bg.height = H * 2; var g = bg.getContext('2d'), oy = EX, hz = 104 + EX, i, x, y, k;
      function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x * 2), Math.round(y * 2), Math.round(w * 2), Math.round(h * 2)); }
      function A(a) { g.globalAlpha = a; }
      /* dithered sunset sky */
      var hp = hz * 2, im = g.createImageData(W * 2, hp), d = im.data, cols = SUNSET.map(function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; });
      for (y = 0; y < hp; y++) { var f = Math.pow(y / hp, 1.25) * (cols.length - 1), ci = Math.min(cols.length - 2, Math.floor(f)), fr = f - ci;
        for (x = 0; x < W * 2; x++) { var cc = cols[(BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < fr ? ci + 1 : ci], o = (y * W * 2 + x) * 4; d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2]; d[o + 3] = 255; } }
      g.putImageData(im, 0, 0);
      for (i = 0; i < 70; i++) { x = (i * 97 + 13) % 200; y = (i * 53) % Math.max(20, hz * 0.55); A(0.35 + (i % 4) * 0.2); R(x, y, i % 9 ? 0.5 : 1, i % 9 ? 0.5 : 1, '#fff6e0'); } A(1);
      /* striped retro sun, half behind the skyline */
      var sx = 104, sy = hz - 8, sr = 38;
      for (y = -sr; y < sr; y += 0.5) { var hw = Math.sqrt(sr * sr - y * y), tt = (y + sr) / (2 * sr), slit = y > -6 && ((y + 6) % (5 - tt * 1.5)) < (0.6 + tt * 2.2); if (slit) continue;
        R(sx - hw, sy + y, hw * 2, 0.5, tt < 0.3 ? '#fff3a8' : tt < 0.5 ? '#ffd76a' : tt < 0.68 ? '#ffa14e' : tt < 0.84 ? '#ff6a5e' : '#e8457c'); }
      A(0.16); for (k = 0; k < 4; k++) { g.beginPath(); g.arc(sx * 2, sy * 2, (sr + 6 + k * 7) * 2, 0, 7); g.fillStyle = '#ffb36a'; g.fill(); } A(1);
      /* two layers of skyline */
      var far = [[0, 22, 40], [20, 18, 58], [44, 26, 34], [76, 16, 66], [96, 30, 44], [130, 20, 52], [156, 24, 38], [178, 26, 60]];
      far.forEach(function (b, n) { R(b[0], hz - b[2], b[1], b[2], '#4a2478'); R(b[0], hz - b[2], 1, b[2], '#6a3a9a'); if (n % 3 === 0) { R(b[0] + b[1] / 2, hz - b[2] - 7, 0.5, 7, '#4a2478'); R(b[0] + b[1] / 2 - 0.5, hz - b[2] - 7, 1.5, 1, '#ff5a7a'); }
        for (y = hz - b[2] + 3; y < hz - 3; y += 4) for (x = b[0] + 2.5; x < b[0] + b[1] - 2; x += 3.5) if ((x * 5 + y * 3 + n) % 7 < 2) R(x, y, 1.5, 2, '#b06ad6'); });
      var near = [[-4, 34, 44], [26, 22, 60], [52, 36, 36], [84, 24, 52], [112, 40, 30], [148, 28, 56], [172, 30, 42]];
      near.forEach(function (b, n) { var top = hz + 6 - b[2]; R(b[0], top, b[1], b[2], '#1b1040'); R(b[0], top, b[1], 1, '#3a2470'); R(b[0], top, 1, b[2], '#2c1a5c'); R(b[0] + 2, top - 2, b[1] - 4, 2, '#1b1040');
        if (n === 1) { R(b[0] + 6, top - 9, 9, 5, '#1b1040'); R(b[0] + 7, top - 4, 1, 2, '#1b1040'); R(b[0] + 13, top - 4, 1, 2, '#1b1040'); R(b[0] + 6, top - 10, 9, 1, '#3a2470'); }
        if (n === 4) { R(b[0] + 8, top + 6, 24, 9, '#0d0826'); R(b[0] + 9, top + 7, 22, 1, '#ff5ab0'); R(b[0] + 9, top + 13, 22, 1, '#ff5ab0'); R(b[0] + 11, top + 9, 4, 3, '#5ae0ff'); R(b[0] + 17, top + 9, 5, 3, '#ffd76a'); R(b[0] + 24, top + 9, 4, 3, '#5ae0ff'); }
        for (y = top + 4; y < hz + 2; y += 5) for (x = b[0] + 3; x < b[0] + b[1] - 3; x += 4.5) { var hsh = (Math.floor(x) * 7 + Math.floor(y) * 3 + n * 5) % 9; if (n === 4 && y < top + 17) continue; R(x, y, 2, 2.5, hsh < 2 ? '#ffd76a' : hsh < 3 ? '#ff8ac0' : hsh < 4 ? '#7ae0ff' : '#2a1a58'); if (hsh < 4) R(x, y, 2, 0.5, '#fff6d0'); } });
      /* street wall with framed posters and a string of lights */
      R(0, 100 + oy, 204, 30, '#2a1a52'); R(0, 100 + oy, 204, 1.5, '#5a3a8c'); R(0, 101.5 + oy, 204, 0.5, '#170f2e');
      for (y = 103; y < 130; y += 3.5) for (x = ((y / 3.5 | 0) % 2 ? 0 : 4); x < 204; x += 8) { R(x, y + oy, 0.5, 3, '#1c1140'); } for (y = 106.5; y < 130; y += 3.5) R(0, y + oy, 204, 0.5, '#1c1140');
      var posters = [['#f7a918', 'pc'], ['#3fae4a', 'disk'], ['#e84e19', 'pad'], ['#f3d3a6', 'tape'], ['#3f6fd1', 'pc'], ['#d6427a', 'disk']];
      posters.forEach(function (p, n) { x = 8 + n * 33; y = 104.5 + oy; R(x - 1, y - 1, 22, 21, INK); R(x, y, 20, 19, p[0]); R(x, y, 20, 1, sh(p[0], 1.35)); R(x + 19, y, 1, 19, sh(p[0], 0.7)); R(x, y + 18, 20, 1, sh(p[0], 0.7));
        if (p[1] === 'pc') { R(x + 5, y + 3, 10, 8, INK); R(x + 6, y + 4, 8, 6, '#f3ead8'); R(x + 7, y + 5, 6, 4, '#2a1a52'); R(x + 9, y + 11, 2, 1.5, INK); R(x + 4, y + 12.5, 12, 3, INK); R(x + 5, y + 13, 10, 2, '#f3ead8'); }
        else if (p[1] === 'disk') { R(x + 5, y + 3, 10, 11, INK); R(x + 5.5, y + 3.5, 9, 10, '#2a1a52'); R(x + 7, y + 3.5, 6, 3, '#d6dbe6'); R(x + 7, y + 9, 6, 4.5, '#f3ead8'); }
        else if (p[1] === 'pad') { R(x + 3, y + 6, 14, 7, INK); R(x + 3.5, y + 6.5, 13, 6, '#f3ead8'); R(x + 5, y + 9, 3, 1, INK); R(x + 6, y + 8, 1, 3, INK); R(x + 12, y + 8, 1.5, 1.5, '#d6427a'); R(x + 14, y + 10, 1.5, 1.5, '#3f6fd1'); }
        else { R(x + 3, y + 5, 14, 9, INK); R(x + 3.5, y + 5.5, 13, 8, '#3b3d4a'); R(x + 5, y + 7, 10, 4, '#f3ead8'); R(x + 6.5, y + 8, 2, 2, INK); R(x + 11.5, y + 8, 2, 2, INK); }
        R(x + 3, y + 16, 14, 1, 'rgba(23,15,46,.55)'); });
      for (x = 2; x < 204; x += 7) { var by = 97 + oy + Math.sin(x / 204 * Math.PI * 4) * 1.2; R(x, by, 7, 0.5, '#170f2e'); var bc = ['#ffd76a', '#ff5ab0', '#5ae0ff', '#8fe06a'][(x / 7 | 0) % 4]; A(0.3); R(x + 2, by, 3.5, 3.5, bc); A(1); R(x + 3, by + 0.5, 1.5, 2, bc); }
      /* the museum: indigo brick, pilasters, ledges */
      R(200, 8, 184, 122 + oy, '#2d1d5c');
      for (y = 9; y < 130 + oy; y += 3) { R(200, y + 2.5, 184, 0.5, '#1f1345'); for (x = 200 + ((y / 3 | 0) % 2 ? 0 : 5); x < W; x += 10) { R(x, y, 0.5, 2.5, '#1f1345'); var hb = (Math.floor(x) * 13 + Math.floor(y) * 7) % 23; if (hb < 3) R(x + 0.5, y, 9.5, 2.5, '#3a2872'); else if (hb < 5) R(x + 0.5, y, 9.5, 2.5, '#261750'); } }
      R(200, 8, 2.5, 122 + oy, '#4a3486'); R(200, 8, 0.5, 122 + oy, '#ff7ac0'); R(202.5, 8, 1, 122 + oy, '#1f1345');
      R(197, 5, 187, 4.5, '#cdb8f0'); R(197, 5, 187, 1, '#f0e4ff'); R(197, 9, 187, 1.5, '#8a72c0'); R(197, 10.5, 187, 0.5, INK);
      var ly2 = 8 + oy; if (oy > 20) { R(198, ly2 - 1, 186, 3.5, '#cdb8f0'); R(198, ly2 - 1, 186, 0.5, '#f0e4ff'); R(198, ly2 + 2, 186, 1, '#8a72c0'); R(198, ly2 + 3, 186, 2.5, 'rgba(15,8,40,.45)'); }
      function win(x, y, w, h, lit, kind) { R(x - 2.5, y - 2.5, w + 5, h + 5, INK); R(x - 2, y - 2, w + 4, h + 4, '#f3d3a6'); R(x - 2, y - 2, w + 4, 1, '#fff1d6'); R(x + w + 1, y - 2, 1, h + 4, '#c9a678'); R(x - 3, y + h + 2, w + 6, 2, '#cdb8f0'); R(x - 3, y + h + 4, w + 6, 0.5, INK);
        if (lit) { R(x, y, w, h, '#ffcf70'); R(x, y, w, h * 0.35, '#ffe6a6'); R(x, y, 3.5, h, '#e86a5a'); R(x + w - 3.5, y, 3.5, h, '#e86a5a'); R(x + 1, y, 1, h, '#ff9a84'); if (kind === 1) { R(x + w / 2 - 3, y + h - 8, 6, 5, '#a8552e'); R(x + w / 2 - 1, y + h - 3, 2, 3, '#a8552e'); } if (kind === 2) { R(x + w / 2 - 2, y + h - 11, 4, 4, '#a8552e'); R(x + w / 2 - 3, y + h - 7, 6, 7, '#a8552e'); } }
        else { R(x, y, w, h, '#101a3a'); R(x, y, w, h * 0.5, '#1a2a5a'); for (k = 0; k < 3; k++) R(x + 2 + k * 2, y + h - 3 - k * 2.5, 2.5, 0.5, '#5a7ad0'); if (kind === 3) { R(x + 3, y + h - 9, 9, 7, '#e6dcc0'); R(x + 4, y + h - 8, 7, 4.5, '#3fae4a'); R(x + 5, y + h - 7, 3, 0.5, '#b6f5a0'); } if (kind === 4) { R(x + w - 12, y + 4, 8, 6, '#e6dcc0'); R(x + w - 11, y + 5, 6, 3.5, '#5ab0ff'); } }
        R(x + w / 2 - 0.75, y, 1.5, h, '#f3d3a6'); R(x, y + h / 2 - 0.75, w, 1.5, '#f3d3a6'); A(0.25); R(x, y + h + 4.5, w, 2, '#000'); A(1); }
      if (oy >= 46) { var wy = 14 + Math.round((oy - 34) / 2); [[212, 1, 1], [252, 0, 0], [292, 1, 2], [332, 0, 0], [372, 1, 0]].forEach(function (w) { win(w[0], wy, 22, 26, w[1], w[2]); }); }
      win(208, 70 + oy, 30, 32, 0, 3); win(336, 70 + oy, 30, 32, 0, 4);
      /* retro-striped banners either side of the sign */
      [[210, 0], [350, 1]].forEach(function (b) { var bx = b[0], top = 14 + oy; R(bx - 1, top - 2, 16, 1.5, '#cdb8f0'); R(bx - 0.5, top - 0.5, 15, 46, INK); ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'].forEach(function (cl, n) { R(bx + n * 2, top, 2, 45, cl); }); for (k = 0; k < 7; k++) R(bx + k * 2, top + 45, 2, k % 2 ? 2 : 3.5, ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'][k]); A(0.18); R(bx, top, 14, 6, '#000'); R(bx + 10, top, 4, 45, '#000'); A(1); });
      /* marquee sign: dark board, two neon tubes, bulbs */
      A(0.22); R(222, 12 + oy, 116, 46, '#ff8a4a'); A(0.3); R(226, 16 + oy, 108, 38, '#ffb36a'); A(1);
      R(228.5, 18.5 + oy, 103, 33, INK); R(229, 19 + oy, 102, 32, '#f7a918'); R(230, 20 + oy, 100, 30, '#0e0820'); R(231, 21 + oy, 98, 28, '#ff5ab0'); R(231.5, 21.5 + oy, 97, 27, '#0e0820');
      for (x = 234; x < 327; x += 4) { [23, 46].forEach(function (yy) { A(0.35); R(x - 0.75, yy - 0.75 + oy, 3, 3, '#ffe9a0'); A(1); R(x, yy + oy, 1.5, 1.5, '#fff6d0'); }); }
      R(277, 51 + oy, 1.5, 4, INK); R(283, 51 + oy, 1.5, 4, INK);
      /* door: stone frame, open wooden doors, warm hall, steps and carpet */
      var dy = oy; A(0.14); R(238, 48 + dy, 84, 90, '#ffd36b'); A(0.2); R(248, 56 + dy, 64, 78, '#ffe08a'); A(1);
      R(253.5, 59.5 + dy, 53, 71, INK); R(254, 60 + dy, 52, 70, '#cdb8f0'); R(254, 60 + dy, 52, 1, '#f0e4ff'); R(254, 60 + dy, 1.5, 70, '#f0e4ff'); R(303.5, 60 + dy, 2.5, 70, '#8a72c0'); R(252, 57 + dy, 56, 3.5, '#e0d0ff'); R(252, 60.5 + dy, 56, 1, '#8a72c0'); R(254, 122 + dy, 6, 8, '#b09ae0'); R(300, 122 + dy, 6, 8, '#8a72c0');
      R(261.5, 67.5 + dy, 37, 63, INK);
      var warm = ['#e8792e', '#f3962f', '#f9b445', '#fdcf66', '#ffe392', '#fff3c4', '#fffbe6'];
      for (x = 0; x < 36; x += 0.5) { var dd = Math.abs(x - 17.75) / 18; R(262 + x, 68 + dy, 0.5, 62, warm[Math.min(6, Math.floor((1 - dd) * 7.4))]); }
      A(0.5); R(262, 68 + dy, 36, 8, '#e8792e'); A(0.3); R(262, 76 + dy, 36, 5, '#e8792e'); A(1);
      /* inside: plinths with silhouettes of exhibits, receding */
      A(0.42); R(265, 108 + dy, 9, 22, '#8a4a16'); R(266, 100 + dy, 7, 7, '#8a4a16'); R(268, 107 + dy, 3, 1.5, '#8a4a16'); R(286, 104 + dy, 9, 26, '#8a4a16'); R(287, 97 + dy, 7, 6, '#8a4a16'); A(0.26); R(276, 112 + dy, 5, 18, '#8a4a16'); R(276.5, 107 + dy, 4, 4, '#8a4a16'); A(1);
      R(270, 122 + dy, 20, 8, '#a8283a'); R(270, 122 + dy, 1.5, 8, '#f7c948'); R(288.5, 122 + dy, 1.5, 8, '#f7c948');
      [[250, 262, 0], [298, 310, 1]].forEach(function (l) { var x0 = l[0], right = l[2]; for (x = 0; x < 12; x += 0.5) { var sk = right ? x / 3 : (11.5 - x) / 3; R(x0 + x, 68 + dy + Math.floor(sk), 0.5, 62 - Math.floor(sk) + Math.floor(sk / 2), (x % 4 < 0.5) ? '#4a2a16' : (x < 1 || x > 10.5) ? '#5a3418' : '#8a5428'); }
        R(x0 + 2, 76 + dy, 8, 16, '#6e4020'); R(x0 + 3, 77 + dy, 6, 14, '#9a6230'); R(x0 + 2, 98 + dy, 8, 22, '#6e4020'); R(x0 + 3, 99 + dy, 6, 20, '#9a6230'); R(x0 + (right ? 2 : 9), 94 + dy, 1.5, 3, '#f7c948'); });
      /* pavement */
      var py = 130 + oy; R(0, py, W, 30, '#4a3a70'); R(0, py, W, 1, '#8a72c0'); R(0, py + 1, W, 0.5, '#2a1a52');
      for (x = -20; x < W; x += 22) { for (k = 0; k < 22; k += 0.5) R(x + 8 + k * 0.5, py + 1.5 + k, 0.5, 0.5, '#33265a'); } for (y = 7; y < 23; y += 8) R(0, py + y, W, 0.5, '#33265a');
      for (i = 0; i < 60; i++) R((i * 61) % W, py + 2 + (i * 17) % 20, 1.5, 0.5, i % 3 ? '#5a4a86' : '#3a2c62');
      R(252, py - 1.5, 56, 2.5, '#e0d0ff'); R(252, py + 1, 56, 1, '#8a72c0'); R(248, py + 1.5, 64, 2, '#cdb8f0'); R(248, py + 3.5, 64, 1, '#7a62b0');
      for (y = 0; y < 24; y += 0.5) { A(0.5 * (1 - y / 26)); R(262 - y * 1.5, py + 4.5 + y, 36 + y * 3, 0.5, '#ffd98a'); } A(1);
      for (y = 0; y < 20; y += 0.5) { R(270 - y * 0.35, py + 4.5 + y, 20 + y * 0.7, 0.5, y % 4 < 0.5 ? '#8a1f30' : '#b02a40'); R(270 - y * 0.35, py + 4.5 + y, 1.5, 0.5, '#f7c948'); R(288.5 + y * 0.35, py + 4.5 + y, 1.5, 0.5, '#f7c948'); }
      R(0, py + 23, W, 7, '#170f2e'); R(0, py + 23, W, 1, '#6a56a0'); for (x = 6; x < W; x += 26) R(x, py + 26.5, 12, 1, '#f3d3a6');
      /* puddles that catch the sign and the door */
      [[150, 12, 26, '#ff8a4a'], [226, 16, 20, '#ffd98a'], [322, 10, 30, '#ff5ab0']].forEach(function (p) { A(0.16); R(p[0], py + p[1], p[2], 2, p[3]); A(0.3); R(p[0] + 3, py + p[1] + 0.5, p[2] - 8, 0.5, '#fff'); A(1); });
      /* a bike against the wall, a hydrant, pigeons on the ledge, a cat in the window */
      var bx = 150, by2 = py - 1; [[bx, by2 - 6], [bx + 15, by2 - 6]].forEach(function (wv) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc((wv[0] + 5) * 2, (wv[1] + 1) * 2, 10, 0, 7); g.stroke(); g.strokeStyle = '#c9ccd4'; g.lineWidth = 1; g.beginPath(); g.arc((wv[0] + 5) * 2, (wv[1] + 1) * 2, 10, 0, 7); g.stroke(); });
      g.strokeStyle = '#e5512a'; g.lineWidth = 3; g.beginPath(); g.moveTo((bx + 5) * 2, (by2 - 5) * 2); g.lineTo((bx + 11) * 2, (by2 - 13) * 2); g.lineTo((bx + 19) * 2, (by2 - 13) * 2); g.lineTo((bx + 20) * 2, (by2 - 5) * 2); g.moveTo((bx + 11) * 2, (by2 - 13) * 2); g.lineTo((bx + 13) * 2, (by2 - 5) * 2); g.lineTo((bx + 5) * 2, (by2 - 5) * 2); g.stroke();
      R(bx + 8.5, by2 - 15.5, 5, 1.5, INK); R(bx + 18, by2 - 17, 1, 4.5, INK); R(bx + 16.5, by2 - 17.5, 4, 1.5, INK);
      R(196.5, py - 9.5, 6, 10, INK); R(197, py - 9, 5, 9, '#e5512a'); R(197, py - 9, 1.5, 9, '#ff8a5a'); R(196, py - 6.5, 7, 2, INK); R(196.5, py - 6, 6, 1, '#ffb090'); R(198, py - 11.5, 3, 2.5, INK); R(198.5, py - 11, 2, 1.5, '#e5512a');
      [[262, 0], [270, 1], [330, 0]].forEach(function (pg) { var px2 = pg[0], pyy = 2.5; R(px2 - 0.5, pyy - 0.5, 5, 3.5, INK); R(px2, pyy, 4, 2.5, '#8a8fa8'); R(px2 + (pg[1] ? -1.5 : 3.5), pyy - 1.5, 2.5, 2.5, INK); R(px2 + (pg[1] ? -1 : 4), pyy - 1, 1.5, 1.5, '#b9bfd0'); R(px2 + (pg[1] ? -2 : 5.5), pyy - 0.5, 1, 0.5, '#f7a918'); });
      R(343.5, 92.5 + oy, 9, 9.5, INK); R(344, 93 + oy, 8, 9, '#2a2a34'); R(344, 91 + oy, 2.5, 2.5, '#2a2a34'); R(349.5, 91 + oy, 2.5, 2.5, '#2a2a34'); R(345.5, 95 + oy, 1.5, 1.5, '#f7e05a'); R(349, 95 + oy, 1.5, 1.5, '#f7e05a'); R(351.5, 97 + oy, 5, 1.5, '#2a2a34');
      /* rope posts, plants */
      [[246, 0], [312, 1]].forEach(function (p) { R(p[0] - 0.5, py - 11.5, 4, 12.5, INK); R(p[0], py - 11, 3, 12, '#f7c948'); R(p[0], py - 11, 1, 12, '#fff0a0'); R(p[0] - 1.5, py - 13.5, 6, 3, INK); R(p[0] - 1, py - 13, 5, 2, '#ffe07a'); R(p[0] - 2, py, 7, 1.5, INK); R(p[0] - 1.5, py, 6, 1, '#c99a2a'); });
      for (x = 0; x < 9; x += 0.5) { var sag = Math.sin(x / 9 * Math.PI) * 3; R(249 + x, py - 10 + sag, 0.5, 1.5, '#b02a40'); R(303 + x, py - 10 + sag, 0.5, 1.5, '#b02a40'); }
      [[240, 0], [319, 1]].forEach(function (p) { x = p[0]; R(x - 0.5, py - 7.5, 8, 8.5, INK); R(x, py - 7, 7, 8, '#b5553a'); R(x, py - 7, 7, 1.5, '#d9785a'); R(x + 5.5, py - 7, 1.5, 8, '#8a3a26'); [[1, -16, 5, 9], [-2, -12, 4, 6], [5, -13, 4, 7], [2, -20, 3, 5]].forEach(function (lf, n) { R(x + lf[0] - 0.5, py + lf[1] - 0.5, lf[2] + 1, lf[3] + 1, INK); R(x + lf[0], py + lf[1], lf[2], lf[3], n % 2 ? '#3fae4a' : '#2f8a3e'); R(x + lf[0], py + lf[1], 1, lf[3], '#7ad66a'); }); });
      /* street lamp */
      var lx = 190; A(0.1); g.beginPath(); g.arc((lx - 9) * 2, (py - 58) * 2, 44, 0, 7); g.fillStyle = '#ffd98a'; g.fill(); A(0.14); g.beginPath(); g.arc((lx - 9) * 2, (py - 58) * 2, 24, 0, 7); g.fill(); A(1);
      R(lx - 0.5, py - 62, 3, 62, INK); R(lx, py - 61.5, 2, 61.5, '#3a2c62'); R(lx, py - 61.5, 0.5, 61.5, '#7a62b0'); R(lx - 2, py - 3, 6, 3, INK); R(lx - 1.5, py - 2.5, 5, 2.5, '#3a2c62'); R(lx - 11, py - 63, 13, 2, INK); R(lx - 10.5, py - 62.5, 12, 1, '#3a2c62'); R(lx - 13.5, py - 62, 8, 5, INK); R(lx - 13, py - 61.5, 7, 3, '#3a2c62'); R(lx - 12.5, py - 58.5, 6, 1.5, '#fff3c4');
      for (y = 0; y < 60; y += 0.5) { A(0.11 * (1 - y / 70)); R(lx - 9.5 - y * 0.28, py - 57 + y, 1 + y * 0.56, 0.5, '#ffe6a6'); } A(1);
    }
    function scene(t) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(bg, 0, 0);
      /* clouds drift slowly across the sky, left of the museum */
      c.save(); c.setTransform(2, 0, 0, 2, 0, 0); c.beginPath(); c.rect(0, 0, 197, 104 + EX); c.clip();
      var top = Math.max(26, (104 + EX) - 74);
      [[18, 0.12, 34, 0.9], [150, 0.34, 46, 0.55], [84, 0.62, 28, 1.2], [210, 0.84, 24, 0.75]].forEach(function (cl) { var cx = ((cl[0] + t / 1000 * cl[3]) % 260) - 50, cy = 8 + cl[1] * (top - 14);
        r(cx, cy, cl[2], 3, '#f4a6c0'); r(cx + 4, cy - 2, cl[2] - 12, 2, '#ffc9d8'); r(cx + 8, cy - 3.5, cl[2] * 0.4, 1.5, '#ffe3ea'); r(cx + 2, cy + 3, cl[2] - 6, 1.5, '#c9649c'); r(cx - 3, cy + 1, 4, 2, '#f4a6c0'); r(cx + cl[2] - 1, cy + 1, 5, 1.5, '#f4a6c0'); });
      c.restore();
      c.setTransform(2, 0, 0, 2, 0, EX * 2);
      for (var i = queue.length - 1; i >= 0; i--) person(queue[i], t);
      c.setTransform(1, 0, 0, 1, 0, 0);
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
      for (var i = 0; i < queue.length; i++) { var d = Math.abs(queue[i].x - cx); if (d < bd && cy > GY - 46 && cy < GY + 4 && !queue[i].leaving) { bd = d; best = queue[i]; } }
      if (!best) return;
      e.preventDefault(); best.hop = 450; if (best.s.acc === 'camera') best.flash = 160;
      talker = best; talkEnd = performance.now() + 3200; say.textContent = best.s.line; say.style.left = (best.x / W * 100) + '%'; say.style.top = ((GY + EX - (best.s.acc === 'balloon' ? 50 : 40 + (best.s.tall || 0))) / H * 100) + '%'; say.style.display = 'block';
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
      H = clamp(Math.round(W * vh / vw), BH, 260); EX = H - BH; cv.width = W * 2; cv.height = H * 2; paintBG();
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

  /* The journey: replaces the green playlist panel. A 3D drive (computer-museum/journey.html in a frame) along a
     retro-striped road; scrolling drives the car, the camera changes angle from chapter to chapter, the year counter
     runs from 1987 to today, and a click gives the car a boost. Texts and buttons live here, over the frame. */
  function initJourney() {
    var main = document.getElementById('main'); if (!main || document.getElementById('journey')) return;
    var old = document.querySelector('.panel--green a[href*="spotify"]'), spotify = old ? old.href : 'https://open.spotify.com/';
    var sec = mk('section', 'journey'); sec.id = 'journey'; sec.setAttribute('aria-label', 'Old but Gold: the story in four chapters');
    var pin = mk('div', 'journey__pin'), fr = mk('iframe', 'journey__frame'); fr.src = './computer-museum/journey.html'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.title = 'The road';
    var ui = mk('div', 'journey__ui'), year = mk('div', 'journey__year'), yNum = mk('b', null, '1987'), bar = mk('i'), fill = mk('u'); bar.appendChild(fill); year.appendChild(yNum); year.appendChild(bar); year.appendChild(mk('span', null, 'scroll to drive · move to steer · click for a boost'));
    var coin = mk('em', 'journey__coins', '0 / 17'); year.appendChild(coin); var tally = mk('p', 'journey__tally', '');
    var CH = [
      { a: 0.03, b: 0.2, k: '1987', h: 'A beige box lands on a desk.', p: 'It weighs twenty kilos, hums all night and never really leaves.' },
      { a: 0.27, b: 0.44, k: 'The 90s', h: 'Modems scream.', p: 'Games fit on one floppy, and every toy is 100 in 1.' },
      { a: 0.5, b: 0.67, k: 'The 2000s', h: 'Phones lose their antennas.', p: 'Then their buttons. Everything gets thinner and nothing lasts a week.' },
      { a: 0.72, b: 0.88, k: 'Today', h: 'We kept all of it.', p: 'It still works, and you are allowed to touch it.' }
    ];
    var caps = CH.map(function (c2, i) { var d = mk('div', 'journey__cap' + (i % 2 ? ' journey__cap--r' : '')); d.appendChild(mk('b', null, c2.k)); d.appendChild(mk('h3', null, c2.h)); d.appendChild(mk('p', null, c2.p)); ui.appendChild(d); return d; });
    var end = mk('div', 'journey__end'); end.appendChild(mk('b', null, 'Old but Gold')); end.appendChild(mk('p', null, 'Feel the vibes. Our playlist for the road.')); end.appendChild(tally);
    var row = mk('div', 'journey__row'), a1 = mk('a', 'journey__btn', 'Listen on Spotify ↗'), a2 = mk('a', 'journey__btn journey__btn--ghost', 'Enter the museum →');
    a1.href = spotify; a1.target = '_blank'; a1.rel = 'noopener'; a2.href = './computer-museum/rooms.html'; row.appendChild(a1); row.appendChild(a2); end.appendChild(row);
    ui.appendChild(year); ui.appendChild(end); pin.appendChild(fr); pin.appendChild(ui); sec.appendChild(pin); main.appendChild(sec);
    var ready = false, failed = false, queued = false, mx = 0, my = 0, boostNext = false, lastYear = '', moved = false;
    addEventListener('message', function (e) { if (e.source !== fr.contentWindow || !e.data) return; if (typeof e.data.museumJourneyScore === 'number') { coin.textContent = e.data.museumJourneyScore + ' / ' + e.data.total; coin.classList.remove('hit'); void coin.offsetWidth; coin.classList.add('hit'); tally.textContent = e.data.museumJourneyScore === e.data.total ? 'All ' + e.data.total + ' gold coins. Nothing gets past you.' : e.data.museumJourneyScore + ' of ' + e.data.total + ' gold coins picked up. Scroll back for the rest.'; }
      if (e.data.museumJourneyReady) { if (e.data.total) coin.textContent = '0 / ' + e.data.total; ready = true; fr.classList.add('on'); queue(); } if (e.data.museumJourneyFail) { failed = true; sec.classList.add('journey--flat'); fr.remove(); window.dispatchEvent(new Event('resize')); } });
    pin.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (e.pointerType === 'mouse') moved = true; queue(); });
    pin.addEventListener('click', function (e) { if (e.target.closest('a')) return; boostNext = true; queue(); });
    function draw() {
      queued = false; if (failed) return;
      var vh = innerHeight, r = sec.getBoundingClientRect(), span = sec.offsetHeight - vh, p = clamp(-r.top / span, 0, 1), active = r.bottom > -vh * 0.2 && r.top < vh * 1.2;
      /* pinned by hand (the page's containers clip position:sticky) */
      if (r.top > 0) { pin.style.position = 'absolute'; pin.style.top = '0'; } else if (r.bottom < vh) { pin.style.position = 'absolute'; pin.style.top = span + 'px'; } else { pin.style.position = 'fixed'; pin.style.top = '0'; }
      if (ready && fr.contentWindow) fr.contentWindow.postMessage({ museumJourney: p, active: active, mx: mx, my: my, steer: moved, boost: boostNext }, '*'); boostNext = false;
      if (!active) return;
      caps.forEach(function (el, i) { var c2 = CH[i], o = clamp((p - c2.a) / 0.035, 0, 1) * (1 - clamp((p - c2.b) / 0.035, 0, 1)); el.style.opacity = String(o); el.style.transform = 'translateY(' + ((1 - o) * 24) + 'px)'; el.style.visibility = o > 0 ? 'visible' : 'hidden'; });
      var eo = clamp((p - 0.92) / 0.05, 0, 1); end.style.opacity = String(eo); end.style.visibility = eo > 0 ? 'visible' : 'hidden'; end.style.transform = 'translateY(' + ((1 - eo) * 30) + 'px)';
      var NOW = new Date().getFullYear(), YK = [[0, 1987], [0.2, 1989], [0.27, 1990], [0.44, 1999], [0.5, 2000], [0.67, 2009], [0.72, 2015], [0.9, NOW], [1, NOW]], yi = 0; while (yi < YK.length - 2 && p > YK[yi + 1][0]) yi++;
      var y = String(Math.round(YK[yi][1] + (YK[yi + 1][1] - YK[yi][1]) * clamp((p - YK[yi][0]) / (YK[yi + 1][0] - YK[yi][0]), 0, 1))); if (y !== lastYear) { yNum.textContent = y; lastYear = y; } fill.style.width = (p * 100) + '%';
      year.style.opacity = String(1 - clamp((p - 0.93) / 0.04, 0, 1));
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); queue();
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 300);
  }

  function start() {
    addNav(); initDoor(); initReel(); initJourney(); initHero(); initSaver();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(addNav, 200); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
