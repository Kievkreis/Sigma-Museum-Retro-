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
    /* the street is a Blender render (images/entrance/street.jpg); the visitors are 3D sprites rendered with the same light.
       All positions below are in the pixels of that 2560 x 1506 picture. */
    var IW = 2560, IH = 1506, PPM = 149.3, GROUND = IH * (1 - 0.0834), DOORX = IW * 0.7297, STEP = 94, SLOT = PPM * 1.34, FIRST = DOORX - PPM * 2.1;
    var SW = 296, SH = 492, FX = 87, FY = SH - 17, BASE = './images/entrance/', FR_MS = 110;
    var LINES = ['I came for the gift shop. Fine, and the Tamagotchi.', 'Three museums today. This is the fun one.', 'I learned to code on one of these. In 1989.', 'Is the queue always this long? Worth it.', 'I heard there is a Sega inside.', 'Mum says I can press ALL the buttons.', 'Cannot hear you. Mixtape, side B.', 'He just wants to see the Nokia.', 'Say cheese! It prints in a minute.', 'I was into retro before it was retro.', 'It said rain. It always says rain.', 'It is the manual. I actually read it.'];
    var TALL = [1.72, 1.86, 1.72, 1.72, 1.74, 1.42, 1.9, 1.76, 1.82, 1.9, 1.72, 1.8];
    var sec = mk('section', 'door'); sec.id = 'door'; sec.setAttribute('aria-label', 'Entrance to the 3D museum');
    var a = mk('a', 'door__scene'); a.href = './computer-museum/rooms.html'; a.setAttribute('aria-label', 'Old but Gold, 3D museum, open. Enter the museum');
    var cv = mk('canvas'); cv.setAttribute('aria-hidden', 'true');
    var say = mk('span', 'door__say'); say.setAttribute('role', 'status'); var tip = mk('span', 'door__tip', 'Enter the museum');
    a.appendChild(cv); a.appendChild(tip); a.appendChild(say); a.appendChild(mk('span', 'door__hint', 'Click anyone in the queue')); sec.appendChild(a);
    ex.insertAdjacentElement('afterend', sec);
    var c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bg = new Image(), walkImg = new Image(), idleImg = new Image(), moreImg = new Image(), okBg = false, okP = 0, okMore = false; bg.onload = function () { okBg = true; }; walkImg.onload = idleImg.onload = function () { okP++; }; moreImg.onload = function () { okMore = true; };
    bg.src = BASE + (Math.max(innerWidth, innerHeight * 1.7) * Math.min(devicePixelRatio || 1, 2) > 1500 ? 'street.webp' : 'street-s.webp'); walkImg.src = BASE + 'people-walk.webp'; idleImg.src = BASE + 'people-idle.webp'; moreImg.src = BASE + 'people-more.webp';
    var cw = 1, ch = 1, dpr = 1, s = 1, ox = 0, oy = 0;
    function layout() {
      cw = sec.clientWidth; ch = sec.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      s = Math.max(cw / IW, ch / IH); var vw = cw / s, vh = ch / s; ox = clamp(DOORX - vw * (cw < 700 ? 0.6 : 0.72), 0, IW - vw); oy = IH - vh;
      tip.style.left = ((DOORX - ox) * s) + 'px'; tip.style.top = ((IH * 0.612 - oy) * s) + 'px';
    }
    var queue = [], castI = 0, lastT = 0, nextMove = 2600;
    function spawn(x, tx) { var n = castI++ % 12; queue.push({ n: n, x: x, tx: tx, a: 1, ph: Math.random() * 6, hop: 0, flash: 0, enter: 0, leaving: false, walkT: Math.random() * 800, mode: 'idle', modeT: 1500 + Math.random() * 5000, talk: 0, mate: null, chat: 0, sp: 0.82 + Math.random() * 0.36, v: 0, delay: 0, off: (Math.random() - 0.5) * 44, dz: Math.round((Math.random() - 0.5) * 30) }); }
    for (var i = 0; i < 9; i++) { spawn(FIRST - i * SLOT, FIRST - i * SLOT); if (i) { queue[i].x += queue[i].off; queue[i].tx += queue[i].off; } }
    /* what people do while they wait: chat with a neighbour (one turns round), look up at the sign, or just shift their weight */
    var CHAT = ['…', '?', 'ha!', '!', '…', 'oh'];
    function setMode(p, m, ms) { p.mode = m; p.modeT = ms; }
    function behave(dt) {
      var line = queue.filter(function (p) { return !p.leaving; });
      line.forEach(function (p, k) {
        var moving = Math.abs(p.tx - p.x) > 1.5;
        if (moving) { if (p.mode !== 'idle') { if (p.mate) { p.mate.mate = null; setMode(p.mate, 'idle', 1200); } p.mate = null; setMode(p, 'idle', 1500 + Math.random() * 3000); } return; }
        p.modeT -= dt; if (p.chat > 0) p.chat -= dt;
        if (p.mode === 'idle' && p.modeT <= 0) {
          var behind = line[k + 1], r = Math.random();
          if (r < 0.6 && behind && behind.mode === 'idle' && Math.abs(behind.tx - behind.x) < 1.5 && p.n !== 7 && k > 0) { var len = 4200 + Math.random() * 3800; setMode(p, 'back', len); setMode(behind, 'fwd', len); p.mate = behind; behind.mate = p; p.talk = 0; behind.talk = 700; }
          else if (p.n === 8 && r < 0.9) { setMode(p, 'photo', 1400); p.flash = 220; }
          else if (p.n === 5 && r < 0.85) { setMode(p, 'idle', 1200 + Math.random() * 1500); p.hop = 450; }
          else if (p.n === 3 && r < 0.92) setMode(p, 'sip', 1500 + Math.random() * 900);
          else if (p.n === 7 && r < 0.86) { setMode(p, 'bend', 2200 + Math.random() * 1400); p.chat = 650; p.word = ['good boy', 'sit!', 'soon, soon'][Math.random() * 3 | 0]; }
          else if (r < 0.68) setMode(p, 'look', 1600 + Math.random() * 1600);
          else if (r < 0.76) setMode(p, 'phone', 2200 + Math.random() * 2600);
          else if (r < 0.84) setMode(p, 'round', 1400 + Math.random() * 1600);
          else if (r < 0.87 && p.n !== 7 && p.n !== 5) setMode(p, 'bend', 1500 + Math.random() * 800);
          else if (r < 0.86) setMode(p, 'wave', 1500 + Math.random() * 900);
          else setMode(p, 'idle', 1800 + Math.random() * 3000);
        } else if (p.mode !== 'idle' && p.modeT <= 0) { if (p.mate) { p.mate.mate = null; setMode(p.mate, 'idle', 1500 + Math.random() * 3000); p.mate = null; } setMode(p, 'idle', 1200 + Math.random() * 3200); }
        if (p.mode === 'back' || p.mode === 'fwd') { p.talk -= dt; if (p.talk <= -700) { p.talk = 700; p.chat = 650; p.word = CHAT[Math.random() * CHAT.length | 0]; } }
      });
    }
    function person(p, t) {
      var walking = (Math.abs(p.tx - p.x) > 1.5 && (p.delay <= 0 || p.leaving)) || (p.leaving && p.enter < 1), img = idleImg, fr = 0;
      if (walking && !still) { img = walkImg; fr = Math.floor(p.walkT / FR_MS) % 8; }
      else if (p.mode === 'back') fr = p.talk > 0 && p.talk < 600 ? 2 : 1; else if (p.mode === 'fwd') fr = p.talk > 0 && p.talk < 600 ? 3 : 0; else if (p.mode === 'look') fr = 4; else if (okMore && (p.mode === 'sip' || p.mode === 'bend' || p.mode === 'phone' || p.mode === 'round')) { img = moreImg; fr = p.mode === 'sip' ? 0 : p.mode === 'bend' ? 1 : p.mode === 'phone' ? 2 : 3; } else if (p.mode === 'wave') fr = Math.floor(t / 320) % 2 ? 3 : 0;
      var e = p.enter, sc = 1.14 * (1 - e * 0.085), hop = p.hop > 0 ? Math.abs(Math.sin(p.hop / 150 * Math.PI)) * 26 : 0, sway = walking || still ? 0 : Math.sin(t / 1500 + p.ph) * 0.011, breathe = walking || still ? 1 : 1 + Math.sin(t / 1100 + p.ph * 2) * 0.006;
      var dz = p.dz * (1 - Math.min(1, e * 2)) * (p.leaving ? Math.max(0, Math.min(1, (DOORX - p.x) / 200)) : 1), gx = p.x, gy = GROUND + dz - e * STEP; sc *= 1 + dz / 700;
      c.globalAlpha = p.a * 0.42; var g = c.createRadialGradient(gx, gy, 0, gx, gy, 62 * sc); g.addColorStop(0, 'rgba(8,4,24,.9)'); g.addColorStop(1, 'rgba(8,4,24,0)'); c.fillStyle = g;
      c.save(); c.translate(gx + 8, gy + 2); c.scale(1, 0.26); c.translate(-gx, -gy); c.fillRect(gx - 70, gy - 70, 140, 140); c.restore();
      c.globalAlpha = p.a; c.save(); c.translate(gx, gy - hop); c.rotate(sway); c.scale(1, breathe); c.drawImage(img, fr * SW, p.n * SH, SW, SH, -FX * sc, -FY * sc, SW * sc, SH * sc); c.restore();
      if (p.chat > 0 && !walking) { var k = Math.min(1, (650 - p.chat) / 120) * Math.min(1, p.chat / 150), bx = gx + (p.mode === 'back' ? -46 : 46), by = gy - TALL[p.n] * PPM * 1.14 - 26; c.globalAlpha = p.a * k; c.font = '600 28px SigmaSans, system-ui, sans-serif'; var tw = Math.max(46, c.measureText(p.word).width + 30);
        c.fillStyle = '#fff'; c.beginPath(); c.roundRect(bx - tw / 2, by - 44 - (1 - k) * 8, tw, 44, 20); c.fill(); c.beginPath(); c.moveTo(bx - 8, by - 2); c.lineTo(bx + (p.mode === 'back' ? 12 : -12), by + 12); c.lineTo(bx + 8, by - 2); c.fill();
        c.fillStyle = '#261b16'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.word, bx, by - 22 - (1 - k) * 8); }
      if (p.flash > 0) { var fx = gx + 88, fy = gy - 150 - hop; c.globalAlpha = Math.min(1, p.flash / 120); var f = c.createRadialGradient(fx, fy, 0, fx, fy, 190); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.25, 'rgba(255,250,230,.55)'); f.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = f; c.fillRect(fx - 190, fy - 190, 380, 380); }
      c.globalAlpha = 1;
    }
    var bubbleFor = null, bubbleT = 0;
    function placeBubble() { if (!bubbleFor) return; say.style.left = clamp((bubbleFor.x - ox) * s, 110, cw - 110) + 'px'; say.style.top = ((GROUND - TALL[bubbleFor.n] * PPM * 1.14 - (bubbleFor.n === 5 ? 215 : 36) - oy) * s) + 'px'; }
    a.addEventListener('click', function (e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / s + ox, y = (e.clientY - r.top) / s + oy, best = null;
      queue.forEach(function (p) { if (p.leaving) return; if (Math.abs(x - p.x - 6) < 58 && y < GROUND + 14 && y > GROUND - TALL[p.n] * PPM * 1.14 - 20) { if (!best || Math.abs(x - p.x) < Math.abs(x - best.x)) best = p; } });
      if (!best) return;
      e.preventDefault(); best.hop = 450; if (best.n === 8) best.flash = 200;
      bubbleFor = best; bubbleT = 3600; say.textContent = LINES[best.n]; say.classList.add('on'); placeBubble();
    });
    cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / s + ox, y = (e.clientY - r.top) / s + oy;
      sec.classList.toggle('door--person', queue.some(function (p) { return !p.leaving && Math.abs(x - p.x - 6) < 58 && y < GROUND + 14 && y > GROUND - TALL[p.n] * PPM * 1.14 - 20; })); });
    /* the sky is alive behind the rendered street: a striped sun, drifting clouds, slow stars, now and then a shooting star and a blimp */
    var STARS = []; for (var si = 0; si < 90; si++) STARS.push([Math.random() * IW * 0.6, Math.random() * 560, 1.5 + Math.random() * 2.5, Math.random() * 6]);
    var CLOUDS = [[200, 250, 420, 0.012], [900, 150, 520, 0.008], [1500, 330, 360, 0.016], [520, 430, 300, 0.02]], shoot = { t0: 4000, x: 300, y: 120 };
    function sky(t) {
      var g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#3b1d6e'); g.addColorStop(0.24, '#7a2a8c'); g.addColorStop(0.62, '#e0567e'); g.addColorStop(0.9, '#ffab5e'); g.addColorStop(1, '#ffd08a'); c.fillStyle = g; c.fillRect(0, 0, IW, 900);
      STARS.forEach(function (s2) { c.globalAlpha = still ? 0.7 : 0.35 + 0.5 * Math.abs(Math.sin(t / 1600 + s2[3])); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(s2[0], s2[1], s2[2], 0, 7); c.fill(); }); c.globalAlpha = 1;
      var sx = 530, sy = 600, sr = 365, sg = c.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, '#fff3a8'); sg.addColorStop(0.4, '#ffc45e'); sg.addColorStop(0.75, '#ff7a4e'); sg.addColorStop(1, '#e8457c');
      var halo = c.createRadialGradient(sx, sy, sr * 0.8, sx, sy, sr * 2.1); halo.addColorStop(0, 'rgba(255,170,100,' + (0.42 + (still ? 0 : 0.06 * Math.sin(t / 2600))).toFixed(3) + ')'); halo.addColorStop(1, 'rgba(255,170,100,0)'); c.fillStyle = halo; c.fillRect(sx - sr * 2.2, sy - sr * 2.2, sr * 4.4, sr * 4.4);
      c.save(); c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.clip(); c.fillStyle = sg; c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
      c.globalCompositeOperation = 'destination-out'; var off = still ? 0 : (t / 90) % 64; for (var k = 0; k < 9; k++) { var yy = sy - 40 + k * 64 + off, hh = 6 + (yy - sy + 40) / 14; if (hh > 1) c.fillRect(sx - sr, yy, sr * 2, hh); } c.restore();
      c.globalCompositeOperation = 'destination-over'; c.fillStyle = g; c.fillRect(0, 0, IW, 900); c.globalCompositeOperation = 'source-over';
      CLOUDS.forEach(function (cl, i) { var x = ((cl[0] + (still ? 0 : t * cl[3])) % (IW * 0.75 + cl[2] * 2)) - cl[2]; c.globalAlpha = 0.85; [['#f4a6c0', 0, 0, 1], ['#ffc9d8', 0.12, -14, 0.7], ['#c9649c', 0.05, 18, 0.85]].forEach(function (b) { c.fillStyle = b[0]; c.beginPath(); c.roundRect(x + cl[2] * b[1], cl[1] + b[2], cl[2] * b[3], 26, 13); c.fill(); }); }); c.globalAlpha = 1;
      if (!still) { var st = (t - shoot.t0) / 900; if (st > 1) { shoot.t0 = t + 5000 + Math.random() * 9000; shoot.x = 150 + Math.random() * 900; shoot.y = 40 + Math.random() * 200; } else if (st > 0) { var x0 = shoot.x + st * 380, y0 = shoot.y + st * 150, lg = c.createLinearGradient(x0 - 150, y0 - 60, x0, y0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,' + (1 - st).toFixed(2) + ')'); c.strokeStyle = lg; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 - 150, y0 - 60); c.lineTo(x0, y0); c.stroke(); }
        var bx = ((t * 0.02) % (IW * 0.8 + 400)) - 200, by = 210 + Math.sin(t / 3000) * 14; c.fillStyle = '#2a1a52'; c.beginPath(); c.ellipse(bx, by, 86, 30, 0, 0, 7); c.fill(); c.fillRect(bx - 22, by + 26, 44, 13); c.beginPath(); c.moveTo(bx - 80, by); c.lineTo(bx - 112, by - 24); c.lineTo(bx - 112, by + 24); c.fill();
        c.fillStyle = '#ffd98a'; c.font = '700 19px PixelBold, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OLD BUT GOLD', bx + 4, by + 1); c.fillStyle = Math.sin(t / 400) > 0 ? '#ff5a7a' : '#7a2a3a'; c.beginPath(); c.arc(bx + 86, by, 4, 0, 7); c.fill(); }
    }
    /* headlights sweep along the road at the very bottom of the picture */
    var cars = [{ x: -400, v: 0.9, col: '255,236,190' }, { x: IW + 900, v: -0.7, col: '255,90,110' }];
    function traffic(t) { if (still) return; cars.forEach(function (k) { k.x += k.v * 16; if (k.v > 0 && k.x > IW + 2600) k.x = -600 - Math.random() * 2500; if (k.v < 0 && k.x < -2600) k.x = IW + 600 + Math.random() * 2500;
        var y = IH - 16, g2 = c.createRadialGradient(k.x, y, 0, k.x, y, 260); g2.addColorStop(0, 'rgba(' + k.col + ',.55)'); g2.addColorStop(1, 'rgba(' + k.col + ',0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g2; c.save(); c.translate(k.x, y); c.scale(1.8, 0.22); c.translate(-k.x, -y); c.fillRect(k.x - 260, y - 260, 520, 520); c.restore(); c.globalCompositeOperation = 'source-over'; }); }
    function tick(t) {
      requestAnimationFrame(tick);
      var r = sec.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) { lastT = t; return; }
      var dt = Math.min(60, t - (lastT || t)); lastT = t;
      if (sec.clientWidth !== cw || sec.clientHeight !== ch) layout();
      if (!still) { nextMove -= dt; if (nextMove <= 0) { nextMove = 5200; var first = queue.filter(function (p) { return !p.leaving; })[0]; if (first) { first.leaving = true; first.tx = DOORX - 4; if (bubbleFor === first) bubbleT = 0; }
          var n = 0; queue.forEach(function (p) { if (!p.leaving) { p.tx = FIRST - n * SLOT + (n ? p.off : 0); p.delay = n * 330 + Math.random() * 380; n++; } }); spawn(Math.min(ox - 220, FIRST - n * SLOT - 400), FIRST - n * SLOT); queue[queue.length - 1].tx += queue[queue.length - 1].off; } }
      queue.forEach(function (p) { var d = p.tx - p.x; if (p.delay > 0 && !p.leaving) { p.delay -= dt; d = 0; }
        var want = Math.abs(d) > 1.5 ? 0.187 * p.sp * Math.min(1, 0.35 + Math.abs(d) / 90) : 0; p.v += (want - p.v) * Math.min(1, dt / 160);
        if (Math.abs(d) > 1.5) { var st = Math.min(Math.abs(d), Math.max(0.03, p.v) * dt); p.x += Math.sign(d) * st; p.walkT += st / 0.187 ; } else if (p.leaving) { p.enter = Math.min(1.25, p.enter + dt / 1500); p.walkT += dt; p.a = clamp((1.2 - p.enter) / 0.4, 0, 1); }
        if (p.hop > 0) p.hop -= dt; if (p.flash > 0) p.flash -= dt; });
      queue = queue.filter(function (p) { return p.enter < 1.25; }); if (!still) behave(dt);
      if (bubbleT > 0) { bubbleT -= dt; placeBubble(); if (bubbleT <= 0 || (bubbleFor && bubbleFor.leaving && bubbleFor.enter > 0.2)) { say.classList.remove('on'); bubbleFor = null; bubbleT = 0; } }
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1c1422'; c.fillRect(0, 0, cv.width, cv.height);
      if (!okBg) return;
      c.setTransform(s * dpr, 0, 0, s * dpr, -ox * s * dpr, -oy * s * dpr); c.imageSmoothingQuality = 'high';
      sky(t); c.drawImage(bg, 0, 0, IW, IH); traffic(t);
      /* the doorway breathes very slowly: no flicker, just warmth */
      var glow = 0.1 + 0.05 * Math.sin(t / 2300), gy = IH * 0.73, gr = c.createRadialGradient(DOORX, gy, 30, DOORX, gy, 620); gr.addColorStop(0, 'rgba(255,196,120,' + glow.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,196,120,0)');
      c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(DOORX - 620, gy - 620, 1240, 1240); c.globalCompositeOperation = 'source-over';
      if (okP > 1) { var order = queue.slice().sort(function (p, q) { return (q.enter - p.enter) || (p.dz - q.dz); }); for (var i = 0; i < order.length; i++) person(order[i], t); }
    }
    layout(); addEventListener('resize', layout); requestAnimationFrame(tick);
  }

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
    var pin = mk('div', 'journey__pin'), fr = mk('iframe', 'journey__frame'); fr.src = './computer-museum/journey.html?q=low'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.title = 'The road';
    var ui = mk('div', 'journey__ui'), year = mk('div', 'journey__year'), yNum = mk('b', null, '1987'), bar = mk('i'), fill = mk('u'); bar.appendChild(fill); year.appendChild(yNum); year.appendChild(bar); year.appendChild(mk('span', null, 'scroll to drive · mouse or A / D to steer · click, Space or blue arrows to boost'));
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
    var SNAPS = ['4Q4A0457', '4Q4A0470', '4Q4A0495', '4Q4A0507', '4Q4A0518', '4Q4A0533', '4Q4A0541', '4Q4A0553', '4Q4A0563'], snap = mk('figure', 'journey__snap'), snapA = mk('img'), snapB = mk('img'), snapCap = mk('figcaption', null, 'From the real museum in Lviv'), snapI = -1, snapTop = snapA;
    snapA.alt = snapB.alt = ''; snapA.decoding = snapB.decoding = 'async'; snap.appendChild(snapA); snap.appendChild(snapB); snap.appendChild(snapCap); ui.appendChild(snap);
    ui.appendChild(year); ui.appendChild(end); pin.appendChild(fr); pin.appendChild(ui); sec.appendChild(pin); main.appendChild(sec);
    var ready = false, failed = false, queued = false, mx = 0, my = 0, boostNext = false, lastYear = '', moved = false;
    addEventListener('message', function (e) { if (e.source !== fr.contentWindow || !e.data) return; if (typeof e.data.museumJourneyScore === 'number') { coin.textContent = e.data.museumJourneyScore + ' / ' + e.data.total; coin.classList.remove('hit'); void coin.offsetWidth; coin.classList.add('hit'); tally.textContent = e.data.museumJourneyScore === e.data.total ? 'All ' + e.data.total + ' gold coins. Nothing gets past you.' : e.data.museumJourneyScore + ' of ' + e.data.total + ' gold coins picked up. Scroll back for the rest.'; }
      if (e.data.museumJourneyReady) { if (e.data.total) coin.textContent = '0 / ' + e.data.total; ready = true; fr.classList.add('on'); queue(); } if (e.data.museumJourneyFail) { failed = true; sec.classList.add('journey--flat'); fr.remove(); window.dispatchEvent(new Event('resize')); } });
    pin.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (e.pointerType === 'mouse') moved = true; queue(); });
    pin.addEventListener('click', function (e) { if (e.target.closest('a')) return; boostNext = true; queue(); });
    var pinned = false, kx = 0, kdir = 0, kt = null;
    addEventListener('keydown', function (e) { if (!pinned || e.metaKey || e.ctrlKey || /input|textarea/i.test((e.target.tagName || ''))) return; var k = e.key.toLowerCase(); if (k === 'a' || k === 'd') { kdir = k === 'a' ? -1 : 1; moved = true; if (!kt) kt = setInterval(function () { kx = clamp(kx + kdir * 0.09, -1, 1); mx = kx; queue(); if (!kdir) { clearInterval(kt); kt = null; } }, 30); } else if (e.key === ' ') { e.preventDefault(); boostNext = true; queue(); } });
    addEventListener('keyup', function (e) { var k = e.key.toLowerCase(); if (k === 'a' || k === 'd') kdir = 0; });
    function draw() {
      queued = false; if (failed) return;
      var vh = innerHeight, r = sec.getBoundingClientRect(), span = sec.offsetHeight - vh, p = clamp(-r.top / span, 0, 1), active = r.bottom > -vh * 0.2 && r.top < vh * 1.2;
      /* pinned by hand (the page's containers clip position:sticky) */
      if (r.top > 0) { pin.style.position = 'absolute'; pin.style.top = '0'; pinned = false; } else if (r.bottom < vh) { pin.style.position = 'absolute'; pin.style.top = span + 'px'; pinned = false; } else { pin.style.position = 'fixed'; pin.style.top = '0'; pinned = true; }
      if (ready && fr.contentWindow) fr.contentWindow.postMessage({ museumJourney: p, active: active, mx: mx, my: my, steer: moved, boost: boostNext }, '*'); boostNext = false;
      if (!active) return;
      caps.forEach(function (el, i) { var c2 = CH[i], o = clamp((p - c2.a) / 0.035, 0, 1) * (1 - clamp((p - c2.b) / 0.035, 0, 1)); el.style.opacity = String(o); el.style.transform = 'translateY(' + ((1 - o) * 24) + 'px)'; el.style.visibility = o > 0 ? 'visible' : 'hidden'; });
      var eo = clamp((p - 0.92) / 0.05, 0, 1); end.style.opacity = String(eo); end.style.visibility = eo > 0 ? 'visible' : 'hidden'; end.style.transform = 'translateY(' + ((1 - eo) * 30) + 'px)';
      var NOW = new Date().getFullYear(), YK = [[0, 1987], [0.2, 1989], [0.27, 1990], [0.44, 1999], [0.5, 2000], [0.67, 2009], [0.72, 2015], [0.9, NOW], [1, NOW]], yi = 0; while (yi < YK.length - 2 && p > YK[yi + 1][0]) yi++;
      var y = String(Math.round(YK[yi][1] + (YK[yi + 1][1] - YK[yi][1]) * clamp((p - YK[yi][0]) / (YK[yi + 1][0] - YK[yi][0]), 0, 1))); if (y !== lastYear) { yNum.textContent = y; lastYear = y; } fill.style.width = (p * 100) + '%';
      year.style.opacity = String(1 - clamp((p - 0.93) / 0.04, 0, 1));
      var si = p < 0.06 || p > 0.9 ? -1 : Math.floor((p - 0.06) / 0.84 * SNAPS.length); snap.classList.toggle('on', si >= 0);
      if (si >= 0 && si !== snapI) { snapI = si; var next = snapTop === snapA ? snapB : snapA; next.src = './api/media/file/' + SNAPS[si % SNAPS.length] + '.webp'; next.classList.add('top'); snapTop.classList.remove('top'); snapTop = next; snap.style.setProperty('--tilt', ((si % 2 ? 1 : -1) * (2 + si % 3)) + 'deg'); }
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); queue();
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 300);
  }

  /* Footer: a night-time sign-off with a huge wordmark, a ticker and a way back to the top */
  function initFooter() {
    var f = document.getElementById('footer'); if (!f || f.querySelector('.footx')) return;
    var x = mk('div', 'footx'), stripes = mk('div', 'footx__stripes'); ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'].forEach(function (cl) { var i = mk('i'); i.style.background = cl; stripes.appendChild(i); });
    var word = mk('div', 'footx__word', 'Old but Gold'); word.setAttribute('aria-hidden', 'true');
    var tick = mk('div', 'footx__tick'), run = mk('div', null, ''); run.textContent = new Array(7).join('THANK YOU FOR VISITING  ✦  INSERT COIN TO CONTINUE  ✦  29 MACHINES, ALL STILL WORKING  ✦  '); tick.appendChild(run); tick.setAttribute('aria-hidden', 'true');
    var row = mk('div', 'footx__row'), a1 = mk('a', 'journey__btn', 'Walk the 3D museum'), a2 = mk('a', 'journey__btn journey__btn--ghost', 'Back to the top ↑'); a1.href = './computer-museum/rooms.html'; a2.href = '#hero';
    a2.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }); row.appendChild(a1); row.appendChild(a2);
    x.appendChild(stripes); x.appendChild(word); x.appendChild(row); x.appendChild(tick); f.insertBefore(x, f.firstChild);
    f.addEventListener('pointermove', function (e) { var r = word.getBoundingClientRect(); word.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); });
  }

  function start() {
    addNav(); initDoor(); initReel(); initJourney(); initHero(); initSaver(); initFooter();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(addNav, 200); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
