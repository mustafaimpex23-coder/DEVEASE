/* DevEase homepage interactions. The page works fully without this file. */
(function () {
  var d = document, root = d.documentElement, body = d.body;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header + mobile menu ---------- */
  var hdr = d.getElementById('hdr'), tog = d.querySelector('.menu-toggle'), mm = d.getElementById('mmenu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    tog.setAttribute('aria-expanded', open ? 'true' : 'false');
    mm.setAttribute('aria-hidden', open ? 'false' : 'true');
    tog.querySelector('span').textContent = open ? 'close' : 'menu';
    if (open) { var f = mm.querySelector('a'); if (f) setTimeout(function () { f.focus(); }, 250); }
  }
  if (tog && mm) {
    tog.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
    mm.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-open')) { setMenu(false); tog.focus(); } });
  }

  /* ---------- scroll-driven state (one rAF-throttled handler) ---------- */
  var lastY = 0, ticking = false, hero = d.querySelector('.hero'), stage = d.getElementById('stage'), fab = d.getElementById('wafab');
  var steps = d.getElementById('steps'), stepEls = steps ? steps.querySelectorAll('.step') : [];
  var words = [], cta = d.querySelector('.cta');
  var formation = null, formation2 = null;

  var big = d.querySelector('[data-words]');
  if (big) {
    big.innerHTML = big.textContent.trim().split(/\s+/).map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
    words = big.querySelectorAll('span');
  }

  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (hdr) {
      hdr.classList.toggle('scrolled', y > 24);
      hdr.classList.toggle('hide', y > lastY && y > vh * 0.9 && !body.classList.contains('menu-open'));
    }
    lastY = y;
    if (fab) fab.classList.toggle('show', y > vh * 0.8);

    if (hero && stage && !reduced && innerWidth > 640) {
      var hy = Math.min(y, hero.offsetHeight);
      stage.style.transform = 'translate3d(0,' + (hy * 0.55).toFixed(1) + 'px,0)';
    }
    if (hero && formation) {
      var hh = hero.offsetHeight;
      formation.setProgress(0.18 + Math.min(1, y / (hh * 0.75)) * 0.82);
    }
    if (cta && formation2) {
      var r = cta.getBoundingClientRect();
      formation2.setProgress(Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9))));
    }
    if (words.length) {
      var br = big.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.85 - br.top) / (vh * 0.55)));
      var n = Math.round(p * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n || reduced);
    }
    if (steps) {
      var sr = steps.getBoundingClientRect();
      var sp = Math.min(1, Math.max(0, (vh * 0.75 - sr.top) / (sr.height + vh * 0.25)));
      steps.style.setProperty('--prog', reduced ? 1 : sp.toFixed(3));
      for (var k = 0; k < stepEls.length; k++) stepEls[k].classList.toggle('on', reduced || sp >= (k + 0.3) / stepEls.length);
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req, { passive: true });
  onScroll();

  /* ---------- reveals ---------- */
  var rv = d.querySelectorAll('[data-rv]');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(function (el, i) { el.style.transitionDelay = (el.matches('.svc,.items li') ? (i % 6) * 0.06 : 0) + 's'; io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- visitor's time zone (display only) ---------- */
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone, tzEl = d.getElementById('tz');
    if (tz && tzEl) tzEl.textContent = 'Your time zone: ' + tz.replace(/_/g, ' ') + '. We schedule demos around it.';
  } catch (e) {}

  /* ---------- the Signal Formation (loaded after the page is usable) ---------- */
  function webglOK() { try { var c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  function boot() {
    if (!webglOK()) { root.classList.add('no-webgl'); return; }
    import('/assets/js/signal.js?v=1').then(function (m) {
      var c1 = d.getElementById('signal'), c2 = d.getElementById('signal2');
      if (c1) formation = m.createFormation(c1, { layout: 'product', seed: 11, initial: 0, host: hero });
      if (c2) formation2 = m.createFormation(c2, { layout: 'arrow', seed: 23, initial: 0, host: cta });
      if (!formation && !formation2) root.classList.add('no-webgl');
      onScroll();
    }).catch(function () { root.classList.add('no-webgl'); });
  }
  if (d.readyState === 'complete') setTimeout(boot, 60);
  else addEventListener('load', function () { (window.requestIdleCallback || setTimeout)(boot, { timeout: 900 }); });
})();
