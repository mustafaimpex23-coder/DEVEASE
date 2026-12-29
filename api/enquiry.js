// Emails each website enquiry to DevEase through Gmail.
// Needs two settings in Vercel: GMAIL_USER and GMAIL_APP_PASSWORD. Optional: MAIL_TO (comma-separated).
const nodemailer = require('nodemailer');

const FIELDS = { name: 120, email: 200, phone: 40, company: 160, service: 120, message: 5000, page: 300, source: 120 };
const SERVICES = { website: 'Website', loja: 'Online store', app: 'Android app', painel: 'Dashboard', automacao: 'AI automation', redesign: 'Redesign or maintenance' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const line = (s) => s.replace(/[\r\n]+/g, ' ');
const hits = new Map();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  // Only our own pages may use this address.
  let from = '';
  try { from = new URL(req.headers.origin || '').host; } catch (e) {}
  if (from !== (req.headers['x-forwarded-host'] || req.headers.host)) return res.status(403).json({ ok: false });

  const user = process.env.GMAIL_USER, pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, '');
  if (!user || !pass) return res.status(503).json({ ok: false, reason: 'not_set_up' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(), now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (recent.length >= 5) return res.status(429).json({ ok: false });
  if (hits.size > 2000) hits.clear();
  hits.set(ip, recent.concat(now));

  const body = req.body && typeof req.body === 'object' ? req.body : {}, d = {};
  if (body._honey) return res.status(200).json({ ok: true });
  for (const k in FIELDS) d[k] = typeof body[k] === 'string' ? body[k].trim().slice(0, FIELDS[k]) : '';
  if (!d.name || !d.message || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(d.email)) return res.status(400).json({ ok: false });

  const service = SERVICES[d.service] || d.service;
  const rows = [['Name', d.name], ['Email', d.email], ['WhatsApp or phone', d.phone], ['Company', d.company], ['Needs', service], ['Message', d.message], ['Sent from page', d.page], ['Found us through', d.source]].filter((r) => r[1]);
  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user, pass }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000 }).sendMail({
      from: { name: 'DevEase website', address: user },
      to: (process.env.MAIL_TO || 'deveaseorg786@gmail.com').split(',').map((s) => s.trim()).filter(Boolean),
      replyTo: { name: line(d.name), address: d.email },
      subject: line('New DevEase enquiry: ' + d.name + (service ? ' (' + service + ')' : '')),
      text: rows.map((r) => r[0] + ': ' + r[1]).join('\n\n') + '\n\nReply to this email to answer ' + d.name + ' directly.',
      html: '<div style="font:16px/1.5 Arial,sans-serif;color:#12281f;max-width:620px"><h2 style="background:#103d2e;color:#f5f0e6;padding:18px 22px;margin:0">New enquiry from the website</h2><table style="width:100%;border-collapse:collapse;background:#f5f0e6">' + rows.map((r) => '<tr><td style="padding:12px 22px;border-bottom:1px solid #e8dcc5;color:#5a6a61;vertical-align:top;width:150px">' + r[0] + '</td><td style="padding:12px 22px;border-bottom:1px solid #e8dcc5;white-space:pre-wrap">' + esc(r[1]) + '</td></tr>').join('') + '</table><p>Reply to this email to answer ' + esc(d.name) + ' directly. It is also saved in your admin panel.</p></div>'
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('enquiry email failed:', e && e.code);
    return res.status(502).json({ ok: false });
  }
};
