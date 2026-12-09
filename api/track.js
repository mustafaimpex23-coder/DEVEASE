// POST /api/track — counts website visits for the Analytics tab in the admin panel.
// No cookies and no personal data: a random visit id, the page, where the visitor came from
// (Google, Instagram…), their country and city (from Vercel's location headers), device,
// and how long they stayed.
const SB_URL = 'https://tkvrurqvdsjkjtqcikjf.supabase.co';
const SB_KEY = 'sb_publishable_VtRnTLxOwclmkBv3_FUhzg_0SKe3PIF';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|pingdom|monitor|curl|wget|python|vercel|semrush|ahrefs/i;

let names;
try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { names = null; }

function source(ref, q, host) {
  const u = String(q.utm_source || '').toLowerCase();
  if (q.fbclid || /facebook|^fb$|meta/.test(u)) return 'facebook';
  if (/instagram|^ig$/.test(u)) return 'instagram';
  if (q.gclid || /google/.test(u)) return 'google';
  if (u) return u.slice(0, 40);
  if (!ref) return 'direct';
  let h = '';
  try { h = new URL(ref).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) { return 'direct'; }
  if (!h || h === host) return 'direct';
  const known = [['google', 'google'], ['bing', 'bing'], ['duckduckgo', 'duckduckgo'], ['yahoo', 'yahoo'], ['ecosia', 'ecosia'],
    ['instagram', 'instagram'], ['facebook', 'facebook'], ['fb.', 'facebook'], ['linkedin', 'linkedin'], ['lnkd.in', 'linkedin'],
    ['whatsapp', 'whatsapp'], ['wa.me', 'whatsapp'], ['t.co', 'x/twitter'], ['twitter', 'x/twitter'], ['x.com', 'x/twitter'],
    ['tiktok', 'tiktok'], ['youtube', 'youtube'], ['reddit', 'reddit'], ['pinterest', 'pinterest'], ['chatgpt', 'chatgpt'],
    ['openai', 'chatgpt'], ['perplexity', 'perplexity'], ['claude.ai', 'claude'], ['gemini', 'gemini'], ['fiverr', 'fiverr'], ['upwork', 'upwork']];
  const k = known.find(([s]) => h.includes(s));
  return k ? k[1] : h.slice(0, 60);
}

function medium(src) {
  if (/google|bing|duckduckgo|yahoo|ecosia/.test(src)) return 'search';
  if (/instagram|facebook|linkedin|whatsapp|twitter|tiktok|youtube|reddit|pinterest/.test(src)) return 'social';
  if (/chatgpt|perplexity|claude|gemini/.test(src)) return 'ai';
  if (src === 'direct') return 'none';
  return 'referral';
}

function device(ua) {
  if (/ipad|tablet/i.test(ua)) return 'tablet';
  if (/mobi|android|iphone/i.test(ua)) return 'mobile';
  return 'desktop';
}

function dec(v) { try { return decodeURIComponent(String(v || '')); } catch (e) { return String(v || ''); } }

async function sb(path, body) {
  return fetch(SB_URL + path, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(body),
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  try {
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    b = b || {};
    const ua = String(req.headers['user-agent'] || '');
    if (!UUID.test(b.id || '') || BOT.test(ua)) { res.statusCode = 204; return res.end(); }
    if (b.t === 'ping') {
      await sb('/rest/v1/rpc/devease_track_ping', { p_id: b.id, p_dur: Math.round(+b.dur || 0) });
    } else {
      const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').replace(/^www\./, '').toLowerCase();
      const q = b.q || {};
      const cc = String(req.headers['x-vercel-ip-country'] || '').toUpperCase().slice(0, 2) || null;
      const src = source(String(b.ref || ''), q, host);
      await sb('/rest/v1/devease_views', {
        visit_id: b.id,
        visitor_id: String(b.sid || b.id).slice(0, 64),
        path: String(b.path || '/').slice(0, 300),
        lang: String(b.lang || '').slice(0, 8) || null,
        referrer: String(b.ref || '').slice(0, 500),
        source: src,
        medium: q.utm_medium ? String(q.utm_medium).slice(0, 60) : medium(src),
        campaign: q.utm_campaign ? String(q.utm_campaign).slice(0, 120) : null,
        country_code: cc,
        country: cc ? ((names && names.of(cc)) || cc) : null,
        city: dec(req.headers['x-vercel-ip-city']).slice(0, 80) || null,
        region: dec(req.headers['x-vercel-ip-country-region']).slice(0, 80) || null,
        timezone: String(b.tz || '').slice(0, 60),
        device: device(ua),
      });
    }
  } catch (e) { console.error('track', e && e.message); }
  res.statusCode = 204; res.end();
};
