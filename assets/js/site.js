/* DevEase Innovations — site script: menu, reveal, lightbox, traffic, enquiry form */
(function () {
  'use strict';
  var SB_URL = 'https://tkvrurqvdsjkjtqcikjf.supabase.co';
  var SB_KEY = 'sb_publishable_VtRnTLxOwclmkBv3_FUhzg_0SKe3PIF';
  var NOTIFY_EMAIL = 'deveaseinnovations@gmail.com';
  var LANG = document.documentElement.lang && document.documentElement.lang.indexOf('pt') === 0 ? 'pt' : 'en';

  function store(kind) { try { return window[kind]; } catch (e) { return null; } }
  function sget(kind, k) { try { var s = store(kind); return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function sset(kind, k, v) { try { var s = store(kind); if (s) s.setItem(k, v); } catch (e) {} }

  /* ---------- mobile menu ---------- */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- lightbox for real screenshots ---------- */
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<img alt="">';
  document.body.appendChild(lb);
  document.querySelectorAll('[data-zoom]').forEach(function (el) {
    el.addEventListener('click', function (ev) {
      ev.preventDefault();
      var img = lb.querySelector('img');
      img.src = el.getAttribute('data-zoom'); img.alt = el.getAttribute('data-alt') || '';
      lb.classList.add('open');
    });
  });
  lb.addEventListener('click', function () { lb.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });

  /* ---------- remember the language the visitor picks ---------- */
  document.querySelectorAll('[data-setlang]').forEach(function (a) {
    a.addEventListener('click', function () { sset('localStorage', 'devease_lang', a.getAttribute('data-setlang')); });
  });

  /* ---------- language hint (no auto-redirect, good for SEO) ---------- */
  var alt = document.querySelector('link[rel=alternate][hreflang="' + (LANG === 'pt' ? 'en' : 'pt-PT') + '"]');
  var hint = document.querySelector('.lang-hint');
  var navLang = (navigator.language || 'en').toLowerCase();
  if (hint && alt && !sget('localStorage', 'devease_lang_hint')) {
    var wantsPt = navLang.indexOf('pt') === 0;
    if ((LANG === 'pt' && !wantsPt) || (LANG === 'en' && wantsPt)) {
      hint.classList.add('show');
      hint.querySelector('a').href = alt.getAttribute('href');
    }
    hint.querySelector('button').addEventListener('click', function () {
      hint.classList.remove('show'); sset('localStorage', 'devease_lang_hint', '1');
    });
  }

  /* ---------- traffic source tracking (for the admin panel) ---------- */
  var TZ_COUNTRY = {
    'Europe/Lisbon': 'Portugal', 'Atlantic/Madeira': 'Portugal', 'Atlantic/Azores': 'Portugal',
    'Europe/London': 'United Kingdom', 'Europe/Dublin': 'Ireland', 'Europe/Madrid': 'Spain', 'Atlantic/Canary': 'Spain',
    'Europe/Paris': 'France', 'Europe/Berlin': 'Germany', 'Europe/Amsterdam': 'Netherlands', 'Europe/Brussels': 'Belgium',
    'Europe/Rome': 'Italy', 'Europe/Zurich': 'Switzerland', 'Europe/Luxembourg': 'Luxembourg', 'Europe/Vienna': 'Austria',
    'Europe/Stockholm': 'Sweden', 'Europe/Oslo': 'Norway', 'Europe/Copenhagen': 'Denmark', 'Europe/Warsaw': 'Poland',
    'Europe/Prague': 'Czechia', 'Europe/Athens': 'Greece', 'Europe/Helsinki': 'Finland', 'Europe/Bucharest': 'Romania',
    'America/Sao_Paulo': 'Brazil', 'America/New_York': 'United States', 'America/Chicago': 'United States',
    'America/Denver': 'United States', 'America/Los_Angeles': 'United States', 'America/Toronto': 'Canada',
    'America/Vancouver': 'Canada', 'Asia/Dubai': 'United Arab Emirates', 'Africa/Luanda': 'Angola', 'Africa/Maputo': 'Mozambique',
    'Atlantic/Cape_Verde': 'Cape Verde', 'Australia/Sydney': 'Australia'
  };
  function classify(ref, params) {
    var utm = params.get('utm_source');
    if (utm) return { source: utm.toLowerCase().slice(0, 60), medium: (params.get('utm_medium') || 'campaign').slice(0, 60), campaign: (params.get('utm_campaign') || null) };
    if (params.get('gclid')) return { source: 'google', medium: 'ads' };
    if (params.get('fbclid')) return { source: 'facebook/instagram', medium: 'social' };
    if (!ref) return { source: 'direct', medium: 'none' };
    var h = '';
    try { h = new URL(ref).hostname.replace(/^www\./, ''); } catch (e) { return { source: 'other', medium: 'referral' }; }
    if (h === location.hostname) return null;
    var map = [
      [/google\./, 'google', 'organic'], [/bing\./, 'bing', 'organic'], [/duckduckgo/, 'duckduckgo', 'organic'], [/yahoo\./, 'yahoo', 'organic'], [/ecosia/, 'ecosia', 'organic'],
      [/instagram/, 'instagram', 'social'], [/facebook|fb\.com|m\.me/, 'facebook', 'social'], [/linkedin|lnkd\.in/, 'linkedin', 'social'],
      [/whatsapp|wa\.me/, 'whatsapp', 'social'], [/t\.co$|twitter|x\.com/, 'x/twitter', 'social'], [/tiktok/, 'tiktok', 'social'],
      [/youtube|youtu\.be/, 'youtube', 'social'], [/reddit/, 'reddit', 'social'], [/chatgpt|openai/, 'chatgpt', 'ai'],
      [/perplexity/, 'perplexity', 'ai'], [/claude\.ai/, 'claude', 'ai'], [/gemini\.google/, 'gemini', 'ai'],
      [/mail\.|outlook|gmail/, 'email', 'email'], [/fiverr/, 'fiverr', 'referral'], [/upwork/, 'upwork', 'referral']
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(h)) return { source: map[i][1], medium: map[i][2] };
    return { source: h.slice(0, 60), medium: 'referral' };
  }
  function visitorId() {
    var id = sget('localStorage', 'devease_vid');
    if (!id) { id = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); sset('localStorage', 'devease_vid', id); }
    return id;
  }
  function firstTouch() {
    var params = new URLSearchParams(location.search);
    var c = classify(document.referrer, params);
    var saved = sget('sessionStorage', 'devease_src');
    if (c && (!saved || c.source !== 'direct')) { sset('sessionStorage', 'devease_src', c.source); }
    return c || { source: saved || 'internal', medium: 'internal' };
  }
  var touch = firstTouch();
  var noTrack = sget('localStorage', 'devease_notrack') === '1' || /^(localhost|127\.)/.test(location.hostname) || location.protocol === 'file:';
  if (!noTrack && window.fetch) {
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    function uuid() {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
    }
    var visitId = uuid(), started = Date.now(), active = 0, lastTick = Date.now();
    var q = {}; ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'].forEach(function (k) { var v = new URLSearchParams(location.search).get(k); if (v) q[k] = v.slice(0, 120); });
    function send(body) {
      var data = JSON.stringify(body);
      try { if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([data], { type: 'application/json' }))) return; } catch (e) {}
      fetch('/api/track', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: data }).catch(function () {});
    }
    send({ t: 'view', id: visitId, sid: visitorId(), path: location.pathname, ref: document.referrer || '', q: q, lang: LANG, tz: tz });
    function tick() { if (!document.hidden) active += (Date.now() - lastTick) / 1000; lastTick = Date.now(); }
    setInterval(function () { tick(); if (!document.hidden) send({ t: 'ping', id: visitId, dur: Math.round(active) }); }, 15000);
    document.addEventListener('visibilitychange', function () { tick(); if (document.hidden) send({ t: 'ping', id: visitId, dur: Math.round(active) }); });
    window.addEventListener('pagehide', function () { tick(); send({ t: 'ping', id: visitId, dur: Math.round(active) }); });
  }

  /* ---------- enquiry form: saved to admin panel + emailed ---------- */
  var form = document.getElementById('enquiry-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var submit = form.querySelector('button[type=submit]');
    var T = LANG === 'pt'
      ? { wait: 'A enviar o seu pedido…', ok: 'Obrigado! Recebemos o seu pedido e respondemos em até 24 horas úteis.', err: 'Não foi possível enviar agora. Tente novamente ou fale connosco pelo WhatsApp.', btn: 'A enviar…' }
      : { wait: 'Sending your request…', ok: 'Thank you! We have your request and will reply within one business day.', err: 'We could not send it right now. Please try again or message us on WhatsApp.', btn: 'Sending…' };
    var params = new URLSearchParams(location.search);
    var pre = params.get('servico') || params.get('service');
    if (pre) { var sel = form.querySelector('[name=service]'); if (sel) Array.prototype.forEach.call(sel.options, function (o) { if (o.value === pre) sel.value = pre; }); }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form.querySelector('[name=_honey]').value) return;
      var fd = new FormData(form);
      var data = {
        name: String(fd.get('name') || '').trim().slice(0, 120),
        email: String(fd.get('email') || '').trim().slice(0, 200),
        phone: String(fd.get('phone') || '').trim().slice(0, 40) || null,
        company: String(fd.get('company') || '').trim().slice(0, 160) || null,
        service: String(fd.get('service') || '').slice(0, 120) || null,
        message: String(fd.get('message') || '').trim().slice(0, 5000),
        lang: LANG, page: location.pathname.slice(0, 300),
        source: (sget('sessionStorage', 'devease_src') || touch.source || 'direct').slice(0, 120)
      };
      var origLabel = submit.innerHTML;
      submit.disabled = true; submit.textContent = T.btn;
      status.className = 'form-status wait'; status.textContent = T.wait;

      var save = fetch(SB_URL + '/rest/v1/devease_queries', {
        method: 'POST',
        headers: { 'apikey': SB_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify(data)
      }).then(function (r) { if (!r.ok) throw new Error('save ' + r.status); return true; });

      var mail = new FormData();
      mail.append('Name', data.name); mail.append('Email', data.email);
      mail.append('Phone / WhatsApp', data.phone || '-'); mail.append('Company', data.company || '-');
      mail.append('Service', data.service || '-'); mail.append('Message', data.message);
      mail.append('Language', data.lang); mail.append('Came from', data.source); mail.append('Page', data.page);
      mail.append('_subject', 'New DevEase enquiry — ' + data.name);
      mail.append('_template', 'table'); mail.append('_captcha', 'false'); mail.append('_replyto', data.email);
      var notify = fetch('https://formsubmit.co/ajax/' + NOTIFY_EMAIL, { method: 'POST', headers: { 'Accept': 'application/json' }, body: mail })
        .then(function (r) { return r.ok; }).catch(function () { return false; });

      Promise.allSettled([save, notify]).then(function (res) {
        var saved = res[0].status === 'fulfilled';
        var mailed = res[1].status === 'fulfilled' && res[1].value;
        if (saved || mailed) {
          status.className = 'form-status ok'; status.textContent = T.ok; form.reset();
          if (window.gtag) try { window.gtag('event', 'generate_lead'); } catch (e) {}
        } else {
          status.className = 'form-status err'; status.textContent = T.err;
        }
      }).finally(function () { submit.disabled = false; submit.innerHTML = origLabel; });
    });
  }

  var y = document.querySelectorAll('[data-year]');
  y.forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
