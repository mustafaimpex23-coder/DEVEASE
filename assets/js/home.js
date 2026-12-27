/* DevEase homepage interactions (mint theme). The page works fully without this file. */
(function () {
  var d = document, root = d.documentElement, body = d.body;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };

  /* ---------- header + menu ---------- */
  var hdr = d.getElementById('hdr'), tog = d.querySelector('.burger'), mm = d.getElementById('mmenu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    tog.setAttribute('aria-expanded', open ? 'true' : 'false');
    tog.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mm.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) { var f = mm.querySelector('a'); if (f) setTimeout(function () { f.focus(); }, 300); }
  }
  if (tog && mm) {
    tog.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
    mm.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-open')) { setMenu(false); tog.focus(); } });
  }

  /* ---------- statement: words light up as you read ---------- */
  var big = d.querySelector('[data-words]'), words = [];
  if (big) {
    var out = [];
    big.childNodes.forEach(function (n) {
      var pink = n.nodeType === 1;
      (n.textContent || '').split(/\s+/).filter(Boolean).forEach(function (w) { out.push('<span' + (pink ? ' class="pk"' : '') + '>' + w + '</span>'); });
    });
    big.innerHTML = out.join(' ');
    words = big.querySelectorAll('span');
  }

  /* ---------- scroll-driven state ---------- */
  var lastY = 0, ticking = false, hero = d.querySelector('.hero'), fab = d.getElementById('wafab');
  var fog = d.getElementById('fog'), media = fog ? fog.querySelector('.media') : null, lines = fog ? fog.querySelector('.lines') : null;
  var steps = d.getElementById('steps'), stepEls = steps ? steps.querySelectorAll('.step') : [];
  var cards = d.querySelectorAll('.card[data-speed]');
  var heroF = null, fogF = null;

  function onScroll() {
    ticking = false;
    var y = scrollY, vh = innerHeight;
    var heroH = hero ? hero.offsetHeight : vh;
    if (hdr) {
      hdr.classList.toggle('scrolled', y > heroH - 80);
      hdr.classList.toggle('hide', y > lastY && y > vh && !body.classList.contains('menu-open'));
    }
    lastY = y;
    if (fab) fab.classList.toggle('show', y > vh * 0.8);
    if (heroF) heroF.setProgress(0.15 + clamp(y / (heroH * 0.8)) * 0.85);

    if (words.length) {
      var br = big.getBoundingClientRect();
      var n = Math.round(clamp((vh * 0.85 - br.top) / (vh * 0.6)) * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', reduced || i < n);
    }
    if (fog && media && !reduced) {
      var fr = fog.getBoundingClientRect();
      var p = clamp(-fr.top / (fr.height - vh));
      var g = clamp(p / 0.55);
      var w0 = innerWidth < 640 ? 86 : 62;
      media.style.setProperty('--w', (w0 + (100 - w0) * g).toFixed(2));
      media.style.setProperty('--h', (58 + 42 * g).toFixed(2));
      media.style.setProperty('--r', (14 * (1 - g)).toFixed(1));
      lines.style.setProperty('--o2', clamp((p - 0.45) / 0.25).toFixed(3));
      if (fogF) fogF.setProgress(p);
    }
    if (cards.length && innerWidth > 900 && !reduced) {
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect(), mid = r.top + r.height / 2 - vh / 2;
        c.style.setProperty('--py', (mid * parseFloat(c.dataset.speed)).toFixed(1) + 'px');
      });
    }
    if (steps) {
      var sr = steps.getBoundingClientRect();
      var sp = clamp((vh * 0.75 - sr.top) / (sr.height + vh * 0.25));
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
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el, i) { if (el.matches('.tiles a')) el.style.transitionDelay = (i % 4) * 0.09 + 's'; io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- neon frame: service ticker + gentle follow ---------- */
  var tick = d.getElementById('tick'), frame = d.querySelector('.frame-neon');
  var names = ['websites', 'online stores', 'web apps', 'android apps', 'ai automation', 'seo & care'], ti = 0;
  if (tick && !reduced) {
    setInterval(function () {
      ti = (ti + 1) % names.length;
      var target = names[ti], s = '';
      var iv = setInterval(function () { s = target.slice(0, s.length + 1); tick.textContent = s; if (s === target) clearInterval(iv); }, 45);
    }, 2200);
  }
  if (frame && hero && !reduced) {
    var move = function (x, y) {
      var r = hero.getBoundingClientRect();
      frame.style.setProperty('--fx', (((x - r.left) / r.width - 0.5) * 26).toFixed(1) + 'px');
      frame.style.setProperty('--fy', (((y - r.top) / r.height - 0.5) * 18).toFixed(1) + 'px');
    };
    hero.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') move(e.clientX, e.clientY); }, { passive: true });
    hero.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
  }

  /* ---------- time zone (display only) ---------- */
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone, tzEl = d.getElementById('tz');
    if (tz && tzEl) tzEl.textContent = 'Your time zone: ' + tz.replace(/_/g, ' ') + '. We schedule demos around it.';
  } catch (e) {}

  /* ---------- enquiry form: add country and preferred contact to the message the existing handler sends ---------- */
  var form = d.getElementById('enquiry-form');
  if (form) {
    d.addEventListener('submit', function (ev) {
      if (ev.target !== form || !form.checkValidity()) return;
      var msg = form.querySelector('[name=message]'), c = form.querySelector('[name=country]'), pf = form.querySelector('[name=pref]:checked');
      if (msg && !/^Country:/.test(msg.value)) {
        msg.value = 'Country: ' + (c ? c.value.trim() : '-') + '\nPreferred contact: ' + (pf ? pf.value : 'Email') + '\n\n' + msg.value;
      }
    }, true);
  }

  /* ---------- 3D: blurred service formation in the hero, figures in the fog ---------- */
  function webglOK() { try { var c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  function boot() {
    if (!webglOK()) { root.classList.add('no-webgl'); return; }
    import('/assets/js/signal.js?v=2').then(function (m) {
      var c1 = d.getElementById('signal'), c2 = d.getElementById('signal2');
      if (c1) heroF = m.createFormation(c1, { layout: 'product', palette: 'ink', shift: false, seed: 11, host: hero });
      if (c2) fogF = m.createFormation(c2, { layout: 'arrow', palette: 'fog', shift: false, seed: 23, host: fog });
      onScroll();
    }).catch(function () { root.classList.add('no-webgl'); });
  }
  if (d.readyState === 'complete') setTimeout(boot, 60);
  else addEventListener('load', function () { (window.requestIdleCallback || setTimeout)(boot, { timeout: 900 }); });
})();
