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
      var a = document.createElement('a'); a.href = './computer-museum/index.html'; a.textContent = '3D Museum';
      li.appendChild(a); ul.insertBefore(li, ul.children[1] || null);
    }
  }

  /* Jump into the screen: the hero computer's screen grows to fill the window, then opens onto the exhibits. */
  function initJump() {
    var hero = document.getElementById('hero'), ex = document.getElementById('exhibits');
    var img = hero && hero.querySelector('.hero__content-media img[data-nimg]');
    if (!hero || !ex || !img) return;
    var off = matchMedia('(max-width:900px),(prefers-reduced-motion:reduce)');
    var el = document.createElement('div'); el.id = 'jump'; el.setAttribute('aria-hidden', 'true');
    var pre = document.createElement('pre'); el.appendChild(pre); document.body.appendChild(el);
    var TEXT = 'C:\\MUSEUM> RUN EXHIBITS.EXE\n\nLOADING 29 EXHIBITS   1987 - 2006\n', last = '';
    /* the screen inside images/computer.svg (880 x 652) */
    var SX = 172 / 880, SY = 102 / 652, SW = 362 / 880, SH = 382 / 652, queued = false;
    function draw() {
      queued = false;
      if (off.matches) return;
      var vw = innerWidth, vh = innerHeight, hr = hero.getBoundingClientRect(), er = ex.getBoundingClientRect();
      var total = (er.top - hr.bottom) + vh, p = total > 0 ? (vh - hr.bottom) / total : 0;
      if (p <= 0 || p >= 1.25) { if (el.style.opacity !== '0') el.style.opacity = '0'; return; }
      var g = clamp(p / 0.45, 0, 1); g = g * g * (3 - 2 * g);
      var ir = img.getBoundingClientRect();
      var x = ir.left + ir.width * SX, y = ir.top + ir.height * SY, w = ir.width * SW, h = ir.height * SH;
      x += (0 - x) * g; y += (0 - y) * g; w += (vw - w) * g; h += (vh - h) * g;
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; el.style.width = w + 'px'; el.style.height = h + 'px';
      el.style.borderRadius = (26 * (1 - g)) + 'px';
      el.style.opacity = String(clamp(p / 0.05, 0, 1) * (1 - clamp((p - 0.9) / 0.3, 0, 1)));
      var t = clamp((p - 0.38) / 0.32, 0, 1), bars = Math.round(clamp((p - 0.55) / 0.3, 0, 1) * 24);
      var s = g < 0.9 ? '' : TEXT.slice(0, Math.round(TEXT.length * t)) + (t >= 1 ? '\n' + new Array(bars + 1).join('\u2588') + new Array(25 - bars).join('\u2591') : '_');
      if (s !== last) { pre.textContent = s; last = s; }
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); queue();
    /* the play button on the screen now jumps in instead of opening the video */
    window.addEventListener('click', function (e) {
      if (off.matches || !e.target.closest || !e.target.closest('.hero__play-button .play-button')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var link = document.querySelector('a.scroll[href="#exhibits"]');
      if (link) link.click(); else ex.scrollIntoView({ behavior: 'smooth' });
    }, true);
    /* the taller hero moves everything below it: let the page's scroll effects re-measure */
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 400);
  }

  function start() {
    addNav(); initJump();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(addNav, 200); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
