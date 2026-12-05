// Netlify Edge Function: share links show their own title + picture in link previews (iMessage, WhatsApp, X, Discord...)
// and as the page <title>. Handles /?song=<id> (player or &view=details), /?artist=<id>, /?u=<username>.
// Songs + Icons come from this site's /content/songs.html and /content/icons.html (same ids the app makes).
// Profiles use the public get_user_profile RPC with SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY (already set for icon.mjs).
// Only the first few KB of index.html (the <head> tags) are rewritten; the rest streams through untouched.

const TTL = 5 * 60e3;
const cache = { at: 0, songs: null, artists: null, busy: null };

const ent = s => String(s || '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|#39);/gi, (m, c) => {
  c = c.toLowerCase();
  if (c[0] === '#') { const n = c[1] === 'x' ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[c] || m;
});
const attrs = tag => { const o = {}; const re = /([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g; let m; tag = tag.replace(/^<\w+/, '');
  while ((m = re.exec(tag))) o[m[1].toLowerCase()] = ent(m[2] ?? m[3] ?? m[4] ?? ''); return o; };
const TAG = name => new RegExp(`<${name}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi');
const slug = t => (t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function parseSongs(html) {
  const used = new Set(), out = {}; let i = 0;
  for (const m of html.matchAll(TAG('ul'))) {
    const a = attrs(m[0]); if (!/(^|\s)song(\s|$)/.test(a.class || '')) continue; const idx = i++;
    const title = (a['data-track'] || '').trim(), mp3 = (a['data-mp3'] || '').trim(); if (!title || !mp3) continue;
    const artist = (a['data-artist'] || '').trim(); let id = slug(artist + '-' + title) || ('track-' + idx);
    while (used.has(id)) id = id + '-' + idx; used.add(id);
    out[id] = { title, artist, cover: (a['data-coverart'] || '').trim(), bio: (a['data-bio'] || a['data-desc'] || '').trim(), ids: (a['data-artist-id'] || '').split(',').map(x => x.trim()).filter(Boolean) };
  }
  return out;
}
function parseArtists(html) {
  const out = {}, parts = html.split(/(?=<article\b)/i);
  for (const p of parts) {
    const t = p.match(TAG('article')); if (!t) continue; const a = attrs(t[0]); if (!/(^|\s)artist(\s|$)/.test(a.class || '') || !a['data-artist-id']) continue;
    const img = [...p.matchAll(TAG('img'))].map(x => attrs(x[0])).find(x => /artist__image/.test(x.class || '')) || {};
    out[a['data-artist-id'].trim()] = { name: (a['data-name'] || '').trim(), bio: (a['data-bio'] || '').trim(), image: (img.src || a['data-bg'] || '').trim() };
  }
  return out;
}
async function catalog(origin) {
  if (cache.songs && Date.now() - cache.at < TTL) return cache;
  if (!cache.busy) cache.busy = (async () => {
    try {
      const get = p => fetch(origin + p, { headers: { 'x-share-preview': '1' } }).then(r => (r.ok ? r.text() : ''));
      const [s, a] = await Promise.all([get('/content/songs.html'), get('/content/icons.html')]);
      if (s) { cache.songs = parseSongs(s); cache.artists = parseArtists(a || ''); cache.at = Date.now(); }
    } finally { cache.busy = null; }
  })();
  await cache.busy; return cache;
}
const env = k => { try { return (globalThis.Netlify && Netlify.env.get(k)) || ''; } catch { return ''; } };
const http = u => (/^https:\/\//i.test(u || '') ? u : '');
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : s; };

async function lookup(url) {
  const q = url.searchParams, origin = url.origin;
  const song = q.get('song'), artist = q.get('artist'), u = (q.get('u') || '').replace(/^@+/, '').toLowerCase();
  if (song) {
    const c = await catalog(origin), s = c.songs && c.songs[song]; if (!s) return null;
    return { title: `${s.title} \u00b7 ${s.artist}`, desc: clip(s.bio, 180) || `Listen to \u201c${s.title}\u201d by ${s.artist} on Treesh.`, image: http(s.cover), alt: `${s.title} cover art`, type: 'music.song' };
  }
  if (artist) {
    const c = await catalog(origin), a = c.artists && c.artists[artist]; if (!a) return null;
    const n = Object.values(c.songs || {}).filter(s => s.ids.includes(artist)).length;
    return { title: a.name, desc: clip(a.bio, 180) || `${a.name} on Treesh${n ? ` \u00b7 ${n} song${n === 1 ? '' : 's'}` : ''}. Listen, sing along and read the lyrics.`, image: http(a.image), alt: a.name, type: 'profile' };
  }
  if (u && /^[a-z0-9_.]{3,20}$/.test(u)) {
    const base = env('SUPABASE_URL').replace(/\/+$/, ''), key = env('SUPABASE_PUBLISHABLE_KEY') || env('SUPABASE_ANON_KEY'); if (!base || !key) return null;
    const r = await fetch(`${base}/rest/v1/rpc/get_user_profile`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ uname: u }) });
    const d = r.ok ? await r.json() : null; if (!d || !d.username || d.suspended) return null;
    const name = d.display_name || (d.data && d.data.nickname) || d.username;
    return { title: `${name} (@${d.username})`, desc: clip(d.bio, 180) || `See ${name}\u2019s profile on Treesh.`, image: http(d.avatar_url), alt: name, type: 'profile' };
  }
  return null;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function rewriteHead(h, c, href) {
  const T = esc(c.title + ' | Treesh'), D = esc(c.desc);
  const set = (re, val) => { h = h.replace(re, (m, a, b) => a + val + b); };
  h = h.replace(/<title>[^<]*<\/title>/i, `<title>${T}</title>`);
  set(/(<meta\s+name="description"\s+content=")[^"]*(")/i, D);
  set(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, T);
  set(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, D);
  set(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, T);
  set(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, D);
  set(/(<meta\s+property="og:type"\s+content=")[^"]*(")/i, esc(c.type));
  if (c.image) {
    const I = esc(c.image);
    set(/(<meta\s+property="og:image"\s+content=")[^"]*(")/i, I);
    set(/(<meta\s+property="og:image:secure_url"\s+content=")[^"]*(")/i, I);
    set(/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i, I);
    set(/(<link\s+rel="image_src"\s+href=")[^"]*(")/i, I);
    set(/(<meta\s+property="og:image:alt"\s+content=")[^"]*(")/i, esc(c.alt));
    set(/(<meta\s+name="twitter:image:alt"\s+content=")[^"]*(")/i, esc(c.alt));
    h = h.replace(/\s*<meta\s+property="og:image:(?:type|width|height)"[^>]*>/gi, '');
  }
  return h.replace(/(<meta\s+property="og:site_name"[^>]*>)/i, `$1\n<meta property="og:url" content="${esc(href)}" />`);
}

const MARK = new TextEncoder().encode('name="mobile-web-app-capable"'), CAP = 96 * 1024;
function find(buf, len, from) {
  outer: for (let i = Math.max(0, from); i <= len - MARK.length; i++) { for (let j = 0; j < MARK.length; j++) if (buf[i + j] !== MARK[j]) continue outer; return i; }
  return -1;
}
function headStream(card, href) {
  let buf = new Uint8Array(16384), len = 0, done = false;
  const flush = (ctl, at) => {
    const cut = at < 0 ? len : buf.indexOf(62, at) + 1 || len;
    const head = new TextDecoder().decode(buf.subarray(0, cut));
    ctl.enqueue(new TextEncoder().encode(at < 0 ? head : rewriteHead(head, card, href)));
    if (cut < len) ctl.enqueue(buf.slice(cut, len)); done = true; buf = null;
  };
  return new TransformStream({
    transform(chunk, ctl) {
      if (done) { ctl.enqueue(chunk); return; }
      if (len + chunk.length > buf.length) { const nb = new Uint8Array(Math.max(buf.length * 2, len + chunk.length)); nb.set(buf.subarray(0, len)); buf = nb; }
      const from = len - MARK.length; buf.set(chunk, len); len += chunk.length;
      const at = find(buf, len, from); if (at >= 0) flush(ctl, at); else if (len > CAP) flush(ctl, -1);
    },
    flush(ctl) { if (!done) flush(ctl, -1); },
  });
}

export default async (request, context) => {
  if (request.method !== 'GET' || request.headers.get('x-share-preview')) return;
  const url = new URL(request.url), q = url.searchParams;
  if (!q.get('song') && !q.get('artist') && !q.get('u')) return;
  let card = null;
  try { card = await lookup(url); } catch (e) { console.log('share-preview lookup failed', String(e)); }
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (!card || !res.body || res.status !== 200 || !ct.includes('text/html') || res.headers.get('content-encoding')) return res;
  const h = new Headers(res.headers); h.delete('content-length'); h.delete('etag'); h.set('cache-control', 'public, max-age=0, must-revalidate');
  return new Response(res.body.pipeThrough(headStream(card, url.href)), { status: res.status, headers: h });
};

export const config = { path: ['/', '/index.html'] };
