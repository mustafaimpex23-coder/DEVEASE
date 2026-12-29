/* DevEase Innovations: opening film, gold thread, automation demo, enquiry form */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var here = document.currentScript.src;
  function get(k, s) { try { return window[s || 'sessionStorage'].getItem(k); } catch (e) { return null; } }

  var isHome = !!$('film');
  if (isHome) {
  /* ---------- live 3D logo ---------- */
  var mounted = false;
  function logo() {
    if (mounted) return; mounted = true;
    import(new URL('logo3d.js', here).href).then(function (m) { m.mountLogo($('logo3d'), still); $('logo3d').classList.add('live'); }).catch(function () {});
  }

  /* ---------- opening film ---------- */
  var film = $('film'), reel = $('reel'), sound = $('sound'), timer;
  function endFilm() {
    clearTimeout(timer); logo(); playBack();
    film.classList.add('out'); root.style.overflow = document.body.style.overflow = 'visible';
    setTimeout(function () { root.classList.remove('has-film'); root.style.overflow = document.body.style.overflow = ''; reel.pause(); layout(); }, 900);
  }
  var tall = innerHeight > innerWidth * 1.2, waiting = true;                      // waiting: the browser is holding the sound back until the first touch
  function startFilm() {
    reel.src = tall ? 'media/film-phone.mp4' : innerWidth < 900 ? 'media/film-small.mp4' : 'media/film.mp4';
    timer = setTimeout(endFilm, 20000);                                           // very slow connection: go straight to the site
    reel.addEventListener('playing', function () { clearTimeout(timer); film.classList.remove('ask'); film.classList.add('on'); label(); });
    // play() is called at once: many phones do not download a video before they are told to play it
    reel.muted = false;
    go().catch(function (e) {
      if (e.name === 'AbortError') return;
      reel.muted = true; label();
      go().catch(function (e) { if (e.name !== 'AbortError') { clearTimeout(timer); film.classList.add('ask'); } });   // battery saver: one tap starts it
    });
    ['pointerdown', 'pointerup', 'touchend', 'click'].forEach(function (n) { film.addEventListener(n, touch); });
    addEventListener('keydown', touch);
  }
  function go() { var p = reel.play(); return p || Promise.resolve(); }
  function hear(on) {
    reel.muted = !on; label();
    go().catch(function () { if (on && !film.classList.contains('out')) { reel.muted = true; waiting = true; label(); go().catch(function () {}); } });
  }
  function touch(e) { if (!waiting || e.type === 'pointerdown' && e.pointerType !== 'mouse' || e.key === 'Escape' || e.target.closest && e.target.closest('.bar')) return; waiting = false; if (reel.muted || reel.paused) hear(true); }
  function label() { sound.textContent = reel.muted ? 'Sound on' : 'Sound off'; film.classList.toggle('quiet', reel.muted && waiting); }
  sound.addEventListener('click', function () { waiting = false; hear(reel.muted); });
  $('skip').addEventListener('click', endFilm); reel.addEventListener('ended', endFilm); reel.addEventListener('error', endFilm);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('has-film')) endFilm(); });
  if (root.classList.contains('has-film')) startFilm(); else { logo(); addEventListener('load', function () { playBack(); }); }

  /* ---------- the film keeps playing behind the 3D logo (clean version, no text) ---------- */
  var back = $('back'), backOn = false;
  function playBack() {
    if (still || backOn) return; backOn = true;
    back.src = innerWidth <= 860 ? 'media/back-phone.mp4' : 'media/back.mp4';
    if (innerWidth > 860) back.addEventListener('loadedmetadata', function () { back.currentTime = 1.4; }, { once: true });
    back.addEventListener('playing', function () { back.classList.add('on'); }, { once: true });
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) back.play().catch(function () {}); else back.pause(); }).observe(back);
  }

  }

  /* ---------- menu: a gold dot follows the pointer, Work and Services open a panel ---------- */
  var menu = $('menu'), nav = $('nav'), wide = matchMedia('(min-width:861px)'), tidy, soon;
  function open(v) { if (v && !wide.matches) nav.style.height = innerHeight - nav.closest('.top').getBoundingClientRect().bottom + 'px'; nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Close' : 'Menu'; if (!wide.matches) document.body.style.overflow = v ? 'hidden' : ''; }
  menu.addEventListener('click', function () { open(!nav.classList.contains('open')); });
  [].forEach.call(nav.children, function (c, i) { c.style.setProperty('--k', i); });
  var groups = [].slice.call(nav.querySelectorAll('.has')), dotEl = document.createElement('i');
  dotEl.className = 'navdot'; dotEl.setAttribute('aria-hidden', 'true'); nav.append(dotEl);
  var tops = [].slice.call(nav.querySelectorAll(':scope > a:not(.btn), .has > a')), now = nav.querySelector('[aria-current]');
  function dotTo(a) { if (!a || !wide.matches) { dotEl.classList.remove('on'); return; } var r = a.getBoundingClientRect(), b = nav.parentNode.parentNode.getBoundingClientRect(); dotEl.style.transform = 'translateX(' + (r.left - b.left + r.width / 2) + 'px)'; dotEl.classList.add('on'); }
  function show(g) {
    groups.forEach(function (x) { var on = x === g; x.classList.toggle('open', on); x.querySelector('.chev').setAttribute('aria-expanded', on); });
    if (g) { var im = g.querySelector('.peek img'); if (!im.src && wide.matches) { im.src = im.dataset.src; g.querySelectorAll('[data-i]').forEach(function (a) { new Image().src = a.dataset.i; }); } }
  }
  groups.forEach(function (g) {
    g.querySelector('.chev').addEventListener('click', function () { show(g.classList.contains('open') ? null : g); });
    g.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || !wide.matches) return; clearTimeout(tidy); soon = setTimeout(function () { show(g); }, 110); });
    g.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse' || !wide.matches) return; clearTimeout(soon); tidy = setTimeout(function () { show(null); }, 220); });
    var peek = g.querySelector('.peek'), im = peek.querySelector('img'), job;
    g.querySelectorAll('[data-i]').forEach(function (a) { ['pointerenter', 'focus'].forEach(function (n) { a.addEventListener(n, function () { if (!wide.matches || im.getAttribute('src') === a.dataset.i) return; clearTimeout(job); peek.classList.add('swap'); job = setTimeout(function () { im.src = a.dataset.i; peek.classList.remove('swap'); }, 150); }); }); });
  });
  tops.forEach(function (a) { ['pointerenter', 'focus'].forEach(function (n) { a.addEventListener(n, function () { dotTo(a); }); }); });
  nav.addEventListener('pointerleave', function () { dotTo(now); }); nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) { dotTo(now); if (wide.matches) show(null); } });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { show(null); if (nav.classList.contains('open')) { open(false); menu.focus(); } } });
  document.addEventListener('pointerdown', function (e) { if (wide.matches && !nav.contains(e.target)) show(null); });
  addEventListener('resize', function () { dotTo(now); }); document.fonts.ready.then(function () { dotTo(now); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) { open(false); show(null); } });

  var hold = $('hold');
  if (hold) hold.addEventListener('click', function () { var on = hold.parentNode.classList.toggle('held'); hold.setAttribute('aria-pressed', on); hold.setAttribute('aria-label', on ? 'Play the moving headline' : 'Pause the moving headline'); });

  /* ---------- round WhatsApp button: choose a ready message ---------- */
  var waBox = $('wabox');
  if (waBox) {
    var waWrap = waBox.parentNode, waBtn = waWrap.querySelector('.wabtn');
    var showChat = function (v) { waBox.hidden = !v; waWrap.classList.toggle('open', v); waBtn.setAttribute('aria-expanded', v); if (v) waBox.querySelector('.waq a').focus({ preventScroll: true }); };
    waBtn.setAttribute('role', 'button'); waBtn.setAttribute('aria-controls', 'wabox'); waBtn.setAttribute('aria-expanded', 'false');
    waBtn.addEventListener('click', function (e) { e.preventDefault(); showChat(waBox.hidden); });
    waBtn.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); showChat(waBox.hidden); } });
    waBox.addEventListener('click', function (e) { if (e.target.closest('a')) showChat(false); });
    document.addEventListener('pointerdown', function (e) { if (!waBox.hidden && !waWrap.contains(e.target)) showChat(false); });
    if ($('enquiry') && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { var on = es[0].isIntersecting && innerWidth < 861; waWrap.classList.toggle('away', on); if (on && !waBox.hidden) showChat(false); }, { rootMargin: '-55% 0px 0px 0px' }).observe($('enquiry'));   // phones: never cover the form
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waBox.hidden) { showChat(false); waBtn.focus(); } });
  }

  /* ---------- work page: show one type at a time ---------- */
  var cards = $('cards'), tabs = $('tabs');
  if (cards) {
    var pickType = function (f, quiet) {
      if (!tabs.querySelector('[data-f="' + f + '"]')) f = 'selected';
      var go = function () {
        cards.dataset.f = f; [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', b.dataset.f === f); });
        [].forEach.call(cards.children, function (c) { c.hidden = f !== 'all' && c.dataset.c.split(' ').indexOf(f) < 0; });
      };
      if (!quiet && !still && document.startViewTransition) { [].forEach.call(cards.children, function (c, i) { c.style.viewTransitionName = 'c' + i; }); document.startViewTransition(go).finished.finally(function () { [].forEach.call(cards.children, function (c) { c.style.viewTransitionName = ''; }); }); } else go();
    };
    var fromHash = function (q) { var f = location.hash.slice(1); pickType(f || 'selected', q); if (f) tabs.scrollIntoView({ block: 'start' }); };
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; pickType(b.dataset.f); history.replaceState(null, '', '#' + b.dataset.f); });
    addEventListener('hashchange', function () { fromHash(); }); fromHash(true);
  }
  var rail = $('rail');
  if (rail) document.querySelectorAll('.arrows button').forEach(function (b) { b.addEventListener('click', function () { rail.scrollBy({ left: b.dataset.r * rail.clientWidth * .7, behavior: still ? 'auto' : 'smooth' }); }); });

  /* ---------- recordings play only while visible ---------- */
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!still) v.play().catch(function () {}); } else v.pause(); });
  }, { rootMargin: '120px' });
  document.querySelectorAll('video[data-src]').forEach(function (v) { if (still) v.controls = true; seen.observe(v); });

  /* ---------- the gold thread: runs down every page ---------- */
  var svg = $('thread'), way = svg.children[0], run = svg.children[1], halo = svg.children[2], dot = svg.children[3], len = 0, table = [], at = 0, want = 0, busy = false;
  function layout() {
    var m = svg.parentNode.getBoundingClientRect(), W = m.width, side = Math.max(9, Math.min(36, W * .025));
    var p = [].map.call(svg.parentNode.querySelectorAll('.node'), function (n) { var r = n.getBoundingClientRect(); return [r.left - m.left, r.top - m.top]; });
    if (p.length < 2) { svg.style.display = 'none'; return; }
    svg.setAttribute('width', W); svg.setAttribute('height', m.height);
    var d = 'M' + p[0], r = 22;
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], b = p[i];
      if (Math.abs(a[1] - b[1]) < 6 || (Math.abs(a[0] - b[0]) < 4 && b[1] - a[1] < 400)) { d += 'L' + b; continue; }                   // steps side by side
      var lane = i % 2 ? side : W - side, y1 = a[1] + r, y2 = b[1] - 34;
      if (W < 860 || !isHome || y2 - y1 < 90) { lane = side; }
      var s1 = Math.sign(lane - a[0]) || 1, s2 = Math.sign(b[0] - lane) || 1, q1 = Math.min(r, Math.abs(lane - a[0]) / 2), q2 = Math.min(r, Math.abs(b[0] - lane) / 2);
      if (y2 - y1 < 60) { d += 'L' + b; continue; }
      var flat = i > 1 && Math.abs(p[i - 2][1] - a[1]) < 6;                        // leaving the steps: keep going sideways
      d += (flat ? '' : 'V' + (y1 - q1) + 'q0 ' + q1 + ' ' + s1 * q1 + ' ' + q1) + 'H' + (lane - s1 * q1) + 'q' + s1 * q1 + ' 0 ' + s1 * q1 + ' ' + q1 +
        'V' + (y2 - q2) + 'q0 ' + q2 + ' ' + s2 * q2 + ' ' + q2 + 'H' + (b[0] - s2 * q2) + 'q' + s2 * q2 + ' 0 ' + s2 * q2 + ' ' + q2 + 'V' + b[1];
    }
    way.setAttribute('d', d); run.setAttribute('d', d); len = way.getTotalLength(); run.style.strokeDasharray = len;
    table = []; for (var k = 0; k <= 400; k++) table.push(way.getPointAtLength(len * k / 400).y);
    at = -1; aim();
  }
  function aim() {
    if (!table.length) return;
    var y = innerHeight * .6 - svg.parentNode.getBoundingClientRect().top, k = 0; while (k < 400 && table[k + 1] <= y) k++;
    var span = (table[k + 1] || y) - table[k]; want = len * Math.min(1, (k + (span > .5 ? Math.max(0, Math.min(1, (y - table[k]) / span)) : 0)) / 400);
    if (at < 0 || still) at = want;
    if (!busy) { busy = true; requestAnimationFrame(move); }
  }
  function move() {
    at += (want - at) * .14; if (Math.abs(want - at) < .5) at = want;
    var p = way.getPointAtLength(at); run.style.strokeDashoffset = len - at;
    [dot, halo].forEach(function (c) { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); });
    if (at !== want) requestAnimationFrame(move); else busy = false;
  }
  addEventListener('scroll', aim, { passive: true }); new ResizeObserver(layout).observe(svg.parentNode);

  /* ---------- automation demo ---------- */
  if ($('pick')) {
  var DEMO = [
    { q: 'Do you have red roses for tomorrow?', s: ['Telegram, 11:04 pm', 'A stock question', 'Red roses, needed tomorrow', '48 stems in stock, delivery open', 'Sent at 11:04 pm'], a: 'Yes, we have red roses for tomorrow. A bouquet of 12 can arrive before noon. Shall I reserve one for you?' },
    { q: 'Where is my order 1042?', s: ['Telegram, 11:20 pm', 'An order question', 'Order number 1042', 'Out for delivery tomorrow, 9 to 11 am', 'Sent at 11:20 pm'], a: 'Order 1042 is packed and arrives tomorrow between 9 and 11 am. You will get a message when the driver sets off.' },
    { q: 'My flowers arrived damaged.', s: ['Telegram, 11:47 pm', 'A complaint, marked urgent', 'Damaged on arrival, customer upset', 'Delivered today, still covered', 'Reply sent, owner alerted'], a: 'I am sorry about that. Please send a photo here. I have told the shop owner, who will contact you first thing in the morning.' }
  ];
  var steps = $('steps').children, chat = $('chat'), pick = $('pick'), jobs = [];
  DEMO.forEach(function (d, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = d.q; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { demo(i); }); pick.append(b); });
  function say(cls, text) { var m = document.createElement('div'); m.className = 'msg ' + cls; m.textContent = text; chat.append(m); return m; }
  function demo(i) {
    jobs.forEach(clearTimeout); jobs = []; var d = DEMO[i];
    [].forEach.call(pick.children, function (b, k) { b.setAttribute('aria-pressed', k === i); });
    chat.querySelectorAll('.msg').forEach(function (m) { m.remove(); });
    [].forEach.call(steps, function (li, k) { li.className = ''; li.querySelector('span').textContent = d.s[k]; });
    say('me', d.q); var wait;
    [].forEach.call(steps, function (li, k) {
      jobs.push(setTimeout(function () {
        li.classList.add('on'); if (k) steps[k - 1].classList.add('done');
        if (k === 2) wait = say('bot', 'Typing…');
        if (k === 4) { if (wait) wait.remove(); say('bot', d.a); }
      }, still ? 0 : 250 + k * 950));
    });
  }
  new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); demo(0); } }, { threshold: .4 }).observe($('steps'));
  }

  /* ---------- full-screen message while an enquiry is sent, and after ---------- */
  function status(name) {
    var d = document.createElement('dialog'); d.className = 'send'; d.setAttribute('aria-labelledby', 'send-h');
    d.innerHTML = '<div class="sendin"><svg viewBox="0 0 360 150" aria-hidden="true"><path class="way" d="M24 108C96 108 96 40 180 40S264 75 300 75"/><path class="run" pathLength="1" d="M24 108C96 108 96 40 180 40S264 75 300 75"/><circle class="from" cx="24" cy="108" r="9"/><circle class="dot" r="9"/><circle class="ring" cx="300" cy="75" r="36"/><circle class="disc" cx="300" cy="75" r="36"/><path class="tick" pathLength="1" d="M283 76l12 12 23-25"/></svg><div role="status"><h2 id="send-h" tabindex="-1">Your query is being submitted</h2><p>This takes a moment.</p></div><div class="btns" hidden></div></div>';
    document.body.append(d); d.showModal(); var h = d.querySelector('h2'), p = d.querySelector('p'), b = d.querySelector('.btns'), busy = true; h.focus();
    d.addEventListener('cancel', function (e) { if (busy) e.preventDefault(); }); d.addEventListener('close', function () { d.remove(); });
    return function (good) {
      busy = false; d.classList.add(good ? 'done' : 'fail');
      h.textContent = good ? 'Your query has been submitted' : 'Your query was not sent';
      p.textContent = good ? 'Thank you, ' + name.split(' ')[0] + '. Our team will contact you within 24 hours.' : 'Check your connection and try again. What you typed is still in the form.';
      b.innerHTML = '<button class="btn" type="button">' + (good ? 'Done' : 'Back to the form') + '</button><a class="btn line" target="_blank" rel="noopener" href="https://wa.me/447394499329">' + (good ? 'Need it sooner? WhatsApp us' : 'Message us on WhatsApp') + '</a>';
      b.hidden = false; b.firstChild.addEventListener('click', function () { d.close(); }); b.firstChild.focus({ preventScroll: true });
    };
  }

  /* ---------- enquiry form: saved to the admin panel and emailed (same table as the current site) ---------- */
  var SB_URL = 'https://tkvrurqvdsjkjtqcikjf.supabase.co', SB_KEY = 'sb_publishable_VtRnTLxOwclmkBv3_FUhzg_0SKe3PIF';
  var form = $('enquiry'), sent = $('sent'), live = /devease/.test(location.hostname);
  if (form) {
  if ($('list')) $('list').addEventListener('click', function (e) { var s = e.target.dataset.s; if (!s) return; $('f-service').value = s; $('contact').scrollIntoView(); $('f-name').focus({ preventScroll: true }); });
  if (location.hash.length > 1 && form.querySelector('option[value="' + CSS.escape(location.hash.slice(1)) + '"]')) $('f-service').value = location.hash.slice(1);
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (!form.reportValidity() || form._honey.value) return;
    var v = function (n, max) { return String(form.elements[n].value).trim().slice(0, max) || null; };
    var data = { name: v('name', 120), email: v('email', 200), phone: v('phone', 40), company: v('company', 160), service: v('service', 120), message: v('message', 5000), lang: 'en', page: location.pathname.slice(0, 300), source: (get('devease_src') || 'direct').slice(0, 120) };
    var btn = form.querySelector('button'); btn.disabled = true; sent.textContent = '';
    var box = status(data.name), t0 = Date.now(), job;
    if (!live) job = new Promise(function (r) { setTimeout(r, 1500); });                       // preview: shows the messages, sends nothing
    else {
      var save = fetch(SB_URL + '/rest/v1/devease_queries', { method: 'POST', keepalive: true, headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(data) }).then(function (r) { if (!r.ok) throw 0; });
      var mail = fetch('/api/enquiry', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) { if (!r.ok) throw 0; });
      job = Promise.any([save, mail]);                                                          // one of the two is enough for the visitor; the other carries on
    }
    var ok = function (v) { return function () { setTimeout(function () { box(v); btn.disabled = false; if (v) form.reset(); }, Math.max(0, 1900 - (Date.now() - t0))); }; };
    job.then(ok(true), ok(false));
  });
  }

  /* ---------- visit counting for the admin panel (same endpoint as before, no cookies) ---------- */
  if (live && get('devease_notrack', 'localStorage') !== '1') {
    var qs = new URLSearchParams(location.search), q = {}, id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
    ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'].forEach(function (k) { if (qs.get(k)) q[k] = qs.get(k).slice(0, 120); });
    var vid = get('devease_vid', 'localStorage') || Date.now().toString(36) + Math.random().toString(36).slice(2, 10), from = '', tz = '';
    try { localStorage.setItem('devease_vid', vid); from = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (from !== location.hostname && (from || q.utm_source || !get('devease_src'))) sessionStorage.setItem('devease_src', q.utm_source || from || 'direct'); } catch (e) {}
    var secs = 0, last = Date.now(), post = function (b) { var d = JSON.stringify(b); try { if (navigator.sendBeacon('/api/track', new Blob([d], { type: 'application/json' }))) return; } catch (e) {} fetch('/api/track', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: d }).catch(function () {}); };
    var ping = function () { if (!document.hidden) secs += (Date.now() - last) / 1000; last = Date.now(); post({ t: 'ping', id: id, dur: Math.round(secs) }); };
    post({ t: 'view', id: id, sid: vid, path: location.pathname, ref: document.referrer || '', q: q, lang: 'en', tz: tz });
    setInterval(function () { if (!document.hidden) ping(); }, 15000); addEventListener('pagehide', ping);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { secs += (Date.now() - last) / 1000; last = Date.now(); post({ t: 'ping', id: id, dur: Math.round(secs) }); } else last = Date.now(); });
  }
  $('year').textContent = new Date().getFullYear();
})();
