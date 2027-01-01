// Treesh M.A.D. secure GitHub proxy (Netlify Function). GITHUB_TOKEN never leaves the server.
// Netlify env vars: GITHUB_TOKEN (required), MAD_PASSCODE (required, 12+ chars), MAD_SESSION_SECRET (optional), MAD_REPO (optional, default TreeshWoodz/Treesh)
// ImageKit uploads (optional): IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY
// GitHub sign-in (optional): GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET, MAD_GITHUB_USERS (comma list, default TreeshWoodz). Callback: https://<site>/api/github/oauth/callback
// Email alerts (optional): RESEND_API_KEY, MAD_ALERT_EMAIL (MAD_ALERT_KEY also accepted), MAD_ALERT_FROM (default "Treesh M.A.D. <mad@treesh.app>", falls back to onboarding@resend.dev until treesh.app is verified in Resend), MAD_URL (default https://treesh.app/tools/mad)
// Signed audio uploads (optional, no preset needed): CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_CLOUD_NAME (default treesh)
// Weekly link check: netlify/functions/link-check.mjs (Mondays 9:00 AM Eastern) emails broken song/artist links through the alert settings above.
// Icon accounts (optional): SUPABASE_URL, SUPABASE_ANON_KEY, MAD_ICON_TABLE (default profiles), MAD_ICON_VERIFIED_COL (default verified), MAD_ICON_ARTIST_COL (default verified_icon)
// Accounts + applications: needs SUPABASE_URL and SUPABASE_ANON_KEY. In Supabase → Authentication → URL Configuration, allow the MAD_URL address so confirm/reset links return to M.A.D.
// Needs "@netlify/blobs" in the repo's package.json dependencies (sign-in activity + reliable lockout).
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';

export const config = { path: ['/api/github', '/api/github/*'] };

const REPO = process.env.MAD_REPO || 'TreeshWoodz/Treesh';
const COOKIE = 'mad_session';
const MAX_AGE = 60 * 60 * 24 * 30;
const MIN_PASSCODE = 12;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const MAX_LOG = 100;
const OAUTH_COOKIE = 'mad_oauth';
const APP_PATH = '/tools/mad';
const memFails = new Map();

// Only the GitHub calls M.A.D. actually makes, relative to /repos/<REPO>
const ALLOW = [
  ['GET', /^$/],
  ['GET', /^\/contents\/[^?#]+$/],
  ['PUT', /^\/contents\/[^?#]+$/],
  ['GET', /^\/git\/ref\/heads\/[^?#]+$/],
  ['POST', /^\/git\/refs$/],
  ['GET', /^\/pulls$/],
  ['GET', /^\/commits$/],
  ['GET', /^\/pulls\/\d+\/files$/],
  ['PUT', /^\/pulls\/\d+\/merge$/],
  ['PATCH', /^\/pulls\/\d+$/],
  ['POST', /^\/issues\/\d+\/comments$/],
  ['POST', /^\/pulls$/]
];

const json = (status, body, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers }
});
const digest = s => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(digest(a), digest(b));
const secret = () => process.env.MAD_SESSION_SECRET || createHash('sha256').update(`${passcode()}|${process.env.GITHUB_TOKEN}`).digest('hex');
const sign = data => createHmac('sha256', secret()).update(data).digest('base64url');
const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/api/github; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
const passcode = () => (process.env.MAD_PASSCODE || '').trim();

/* ---------- storage (Netlify Blobs, memory fallback) ---------- */
let store = null;
function blobs(){
  if (store === null){ try { store = getStore({ name: 'mad-security', consistency: 'strong' }); } catch { store = false; } }
  return store || null;
}
async function readKey(key, fallback){
  const s = blobs();
  if (!s) return key.startsWith('fail:') ? memFails.get(key) || fallback : fallback;
  try { return (await s.get(key, { type: 'json' })) ?? fallback; } catch { return fallback; }
}
async function writeKey(key, value){
  const s = blobs();
  if (!s){ if (key.startsWith('fail:')) value ? memFails.set(key, value) : memFails.delete(key); return; }
  try { value ? await s.setJSON(key, value) : await s.delete(key); } catch {}
}

/* ---------- activity ---------- */
function maskIp(ip){
  if (!ip || ip === 'unknown') return 'Unknown';
  if (ip.includes('.')) return ip.split('.').slice(0, 2).join('.') + '.•••.•••';
  return ip.split(':').filter(Boolean).slice(0, 2).join(':') + ':••••';
}
function device(ua = ''){
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux' : 'Unknown device';
  const br = /EdgiOS|Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : /curl|python|node|axios|wget/i.test(ua) ? 'Script / bot' : 'Unknown browser';
  return `${os} · ${br}`;
}
async function logEvent(req, context, result, sid, extra = {}){
  const geo = context.geo || {};
  const entry = {
    t: Date.now(), result,
    city: geo.city || '', country: (geo.country && geo.country.name) || '',
    device: device(req.headers.get('user-agent') || ''),
    ip: maskIp(clientIp(req, context)),
    ...extra,
    ...(sid ? { sid } : {})
  };
  const log = await readKey('activity', []);
  await writeKey('activity', [entry, ...(Array.isArray(log) ? log : [])].slice(0, MAX_LOG));
}
const clientIp = (req, context) => context.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
const failKey = ip => 'fail:' + createHash('sha256').update(ip).digest('hex').slice(0, 32);

/* ---------- sessions ---------- */
function newSession(login, extra = {}){
  const exp = Date.now() + MAX_AGE * 1000, sid = randomBytes(9).toString('base64url');
  const data = Buffer.from(JSON.stringify({ exp, sid, ...(login ? { login } : {}), ...extra })).toString('base64url');
  return { value: `${data}.${sign(data)}`, exp, sid };
}
function readSession(req){
  const m = readCookie(req, COOKIE);
  if (!m) return null;
  const [data, sig] = m.split('.');
  if (!data || !sig || !same(sig, sign(data))) return null;
  try { const p = JSON.parse(Buffer.from(data, 'base64url').toString()); return p.exp > Date.now() ? p : null; } catch { return null; }
}
function sameOrigin(req){
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') !== 'cross-site';
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

async function session(req, context, method){
  if (method === 'GET'){
    const s0 = readSession(req); let s = s0 && s0.role === 'icon' && await iconRevoked(s0) ? null : s0, up = {};
    if (s && s.role === 'applicant'){ const ok = (await iconList('icon-approved'))[s.uid]; if (ok && ok.artistId){ const n = newSession(s.login, { role: 'icon', artistId: ok.artistId, uid: s.uid, email: s.email }); s = { ...s, role: 'icon', artistId: ok.artistId, exp: n.exp }; up = { 'Set-Cookie': cookie(n.value, MAX_AGE) }; } }
    if (!s) return json(200, { signedIn: false });
    if (s.role === 'applicant') return json(200, { signedIn: true, role: 'applicant', login: s.login, account: s.email, uid: s.uid, expires: s.exp });
    return json(200, { uid: (s && s.uid) || null, accounts: accountsReady(), account: s && s.role === 'applicant' ? s.email : null, signedIn: !!s, expires: s ? s.exp : null, login: (s && s.login) || null, role: (s && s.role) || (s ? 'admin' : null), artistId: (s && s.artistId) || null, repo: REPO, activity: !!blobs(), oauth: oauthReady(), email: s && !s.role && emailReady() ? maskEmail(alertTo()) : null, version: MAD_VERSION, features: { email: emailReady(), imagekit: !!((process.env.IMAGEKIT_PUBLIC_KEY || '').trim() && (process.env.IMAGEKIT_PRIVATE_KEY || '').trim()), icons: !!((process.env.SUPABASE_URL || '').trim() && (process.env.SUPABASE_ANON_KEY || '').trim()), oauth: oauthReady(), audio: cloudReady() } }, up);
  }
  if (method === 'DELETE'){ const r = json(200, { signedIn: false }, { 'Set-Cookie': cookie('', 0) }); r.headers.append('Set-Cookie', staffCookie('', 0)); return r; }
  if (method !== 'POST') return json(405, { message: 'Method not allowed.' });
  const key = failKey(clientIp(req, context));
  const f = await readKey(key, { n: 0, until: 0 });
  if (f.until > Date.now()){
    await logEvent(req, context, 'locked');
    return json(429, { message: `Too many wrong tries. Wait ${Math.ceil((f.until - Date.now()) / 60000)} min and try again.`, code: 'locked' });
  }
  let body = {};
  try { body = await req.json(); } catch {}
  if (typeof body.passcode !== 'string' || !same(body.passcode.trim(), passcode())){
    const n = f.n + 1, locked = n >= MAX_FAILS;
    await writeKey(key, locked ? { n: 0, until: Date.now() + LOCK_MS } : { n, until: 0 });
    await logEvent(req, context, locked ? 'locked' : 'wrong');
    await new Promise(r => setTimeout(r, 800));
    return locked
      ? json(429, { message: 'Too many wrong tries. Sign-in is locked for 15 min.', code: 'locked' })
      : json(401, { message: `Wrong passcode. ${MAX_FAILS - n} ${MAX_FAILS - n === 1 ? 'try' : 'tries'} left before a 15 min lock.`, code: 'passcode' });
  }
  await writeKey(key, null);
  const s = newSession();
  await logEvent(req, context, 'signin', s.sid);
  return json(200, { signedIn: true, expires: s.exp, repo: REPO }, { 'Set-Cookie': cookie(s.value, MAX_AGE) });
}

/* ---------- GitHub sign-in (OAuth App web flow; the OAuth token is used once and dropped) ---------- */
const oauthReady = () => !!(process.env.GITHUB_OAUTH_CLIENT_ID && process.env.GITHUB_OAUTH_CLIENT_SECRET);
const allowedUsers = () => (process.env.MAD_GITHUB_USERS || 'TreeshWoodz').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
const safeReturn = r => (typeof r === 'string' && /^\/(?![\/\\])[\w\-./]*$/.test(r) ? r : APP_PATH);
function readCookie(req, name){
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}
function redirect(to, cookies = []){
  const h = new Headers({ Location: to, 'Cache-Control': 'no-store' });
  cookies.forEach(c => h.append('Set-Cookie', c));
  return new Response(null, { status: 302, headers: h });
}
const oauthCookie = (value, maxAge) => `${OAUTH_COOKIE}=${value}; Path=/api/github/oauth; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
function oauthStart(url){
  const ret = safeReturn(url.searchParams.get('return'));
  if (!oauthReady()) return redirect(`${ret}?signin=setup`);
  const state = signState(ret);
  const auth = new URL('https://github.com/login/oauth/authorize');
  auth.search = new URLSearchParams({ client_id: process.env.GITHUB_OAUTH_CLIENT_ID.trim(), redirect_uri: `${url.origin}/api/github/oauth/callback`, state, allow_signup: 'false' });
  return redirect(auth.toString(), [oauthCookie(state, 600)]);
}
// Signed state (nonce + return path + expiry) so sign-in still works if Safari drops the state cookie on the way back from github.com
function signState(ret){
  const data = Buffer.from(JSON.stringify({ n: randomBytes(12).toString('base64url'), r: ret, e: Date.now() + 600000 })).toString('base64url');
  return `${data}.${createHmac('sha256', secret()).update(`oauth.${data}`).digest('base64url')}`;
}
function readState(state){
  const [data, sig] = String(state || '').split('.');
  if (!data || !sig || !same(sig, createHmac('sha256', secret()).update(`oauth.${data}`).digest('base64url'))) return null;
  try { const o = JSON.parse(Buffer.from(data, 'base64url').toString()); return o.e > Date.now() ? o : null; } catch { return null; }
}
async function oauthCallback(req, context, url){
  const state = url.searchParams.get('state'), code = url.searchParams.get('code'), st = readState(state), saved = readCookie(req, OAUTH_COOKIE);
  const ret = safeReturn(st && st.r);
  // Same-site hop (not a 302) so the session cookie is sent on the very next request
  const done = (result, extraCookies = [], why = '') => {
    const to = JSON.stringify(`${ret}?signin=${result}${why ? `&why=${encodeURIComponent(why)}` : ''}`), h = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    [oauthCookie('', 0), ...extraCookies].forEach(c => h.append('Set-Cookie', c));
    return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>M.A.D.</title><body style="background:#0b0a10;color:#aaa;font:15px system-ui;display:grid;place-items:center;height:100vh;margin:0">Signing you in…<script>location.replace(${to})</script>`, { status: 200, headers: h });
  };
  const fail = async why => { await logEvent(req, context, 'gh_error', null, { via: 'github', why }); return done('error', [], why); };
  const ghErr = url.searchParams.get('error');
  if (ghErr) return ghErr === 'access_denied' ? done('cancelled') : fail(ghErr);
  if (!oauthReady()) return done('setup');
  if (!code || !st) return fail(state ? 'state_expired' : 'state_missing');
  if (saved && !same(saved, state)) return fail('state_mismatch');
  let login = '';
  try {
    const t = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'treesh-mad' },
      body: new URLSearchParams({ client_id: process.env.GITHUB_OAUTH_CLIENT_ID.trim(), client_secret: process.env.GITHUB_OAUTH_CLIENT_SECRET.trim(), code, redirect_uri: `${url.origin}/api/github/oauth/callback` })
    });
    const tj = await t.json().catch(() => ({}));
    if (!tj.access_token) return fail(tj.error || `token_http_${t.status}`);
    const u = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${tj.access_token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'treesh-mad' } });
    if (!u.ok) return fail(`user_http_${u.status}`);
    login = String((await u.json()).login || '');
  } catch { return fail('network'); }
  if (!login) return fail('no_login');
  if (!allowedUsers().includes(login.toLowerCase())){
    await logEvent(req, context, 'denied', null, { via: 'github', login });
    return done('denied', [], login);
  }
  const s = newSession(login);
  await logEvent(req, context, 'signin', s.sid, { via: 'github', login });
  return done('github', [cookie(s.value, MAX_AGE)]);
}

/* ---------- Icon accounts: verified Treesh (Supabase) users edit only their own content, always through admin review ---------- */
const ICON_FILES = ['content/songs.html', 'content/icons.html', 'content/lyrics.html'], MODEL_FILES = ['content/models.html'];
const isModelIcon = id => /^m\d+$/.test(String(id || ''));
const modelOwner = id => b => /\bmodel\b/i.test(attrOf(b, 'class')) && attrOf(b, 'data-model-id') === String(id).slice(1);
const iconStore = () => blobs();
async function iconList(key){ const s = iconStore(); if (!s) return {}; try { return (await s.get(key, { type: 'json' })) || {}; } catch { return {}; } }
async function iconSave(key, v){ const s = iconStore(); if (s) try { await s.setJSON(key, v); } catch {} }
async function supaUser(token){
  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, ''), anon = process.env.SUPABASE_ANON_KEY || '';
  if (!base || !anon || !token) return null;
  const h = { apikey: anon, Authorization: `Bearer ${token}` };
  const u = await fetch(`${base}/auth/v1/user`, { headers: h }).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!u || !u.id) return null;
  const t = process.env.MAD_ICON_TABLE || 'profiles', vc = process.env.MAD_ICON_VERIFIED_COL || 'verified', ac = process.env.MAD_ICON_ARTIST_COL || 'verified_icon';
  const rows = await fetch(`${base}/rest/v1/${encodeURIComponent(t)}?id=eq.${encodeURIComponent(u.id)}&select=*`, { headers: h }).then(r => r.ok ? r.json() : []).catch(() => []);
  const p = (Array.isArray(rows) && rows[0]) || {};
  return { uid: u.id, email: u.email || '', confirmed: !!(u.email_confirmed_at || u.confirmed_at || u.phone_confirmed_at), name: p.display_name || p.username || p.name || (u.user_metadata && u.user_metadata.display_name) || (u.email || '').split('@')[0], verified: p[vc] === true, artistId: p[ac] != null ? String(p[ac]) : '' };
}
async function iconSession(req, context){
  let body = {}; try { body = await req.json(); } catch {}
  const u = await supaUser(body.access_token);
  if (!u) return json(401, { message: 'Your Treesh sign-in has expired. Open treesh.app so it refreshes, then try again.', code: 'icon_signin' });
  const approved = (await iconList('icon-approved'))[u.uid];
  const artistId = (approved && approved.artistId) || (u.verified ? u.artistId : '');
  if (!artistId) return json(403, { message: 'Your Treesh account isn’t verified for M.A.D. yet.', code: 'icon_unverified', name: u.name, requested: !!(await iconList('icon-requests'))[u.uid] });
  const s = newSession(u.name, { role: 'icon', artistId, uid: u.uid });
  await logEvent(req, context, 'signin', s.sid, { via: 'treesh', login: u.name });
  return json(200, { signedIn: true, role: 'icon', artistId, login: u.name, expires: s.exp, repo: REPO }, { 'Set-Cookie': cookie(s.value, MAX_AGE) });
}
async function iconRequest(req){
  let body = {}; try { body = await req.json(); } catch {}
  const me = readSession(req), u = me && me.role === 'applicant' ? { uid: me.uid, name: me.login, email: me.email, artistId: '' } : await supaUser(body.access_token);
  if (!u) return json(401, { message: 'Your Treesh sign-in has expired. Open treesh.app so it refreshes, then try again.', code: 'icon_signin' });
  const all = await iconList('icon-requests'), fresh = !all[u.uid];
  all[u.uid] = { uid: u.uid, name: u.name, email: u.email, artistId: String(body.artistId || u.artistId || '').replace(/[^\w-]/g, ''), note: String(body.note || '').slice(0, 300), t: Date.now() };
  await iconSave('icon-requests', all);
  if (fresh){ const r = all[u.uid]; await sendAlert('icon-access', `${u.name} asked for Icon access`, `${u.name} asked for Icon access in M.A.D.`, [['Name', u.name], ['Email', u.email], ['Says they are', r.artistId ? `Icon #${r.artistId}` : ''], ['Note', r.note]]); }
  return json(200, { ok: true });
}
async function iconAdmin(req, method){
  const reqs = await iconList('icon-requests'), ok = await iconList('icon-approved');
  if (method === 'GET') return json(200, { requests: Object.values(reqs).sort((a, b) => b.t - a.t), approved: Object.values(ok) });
  let body = {}; try { body = await req.json(); } catch {}
  const uid = String(body.uid || ''), r = reqs[uid] || ok[uid];
  if (!r) return json(404, { message: 'Request not found.', code: 'icon_req' });
  if (body.action === 'approve'){ ok[uid] = { ...r, artistId: String(body.artistId || r.artistId || '').replace(/[^\w-]/g, ''), approvedAt: Date.now() }; if (!ok[uid].artistId) return json(400, { message: 'Pick which icon this account belongs to.', code: 'icon_req' }); }
  if (body.action === 'revoke'){ delete ok[uid]; const rv = await iconList('icon-revoked'); rv[uid] = Date.now(); await iconSave('icon-revoked', rv); }
  delete reqs[uid];
  await iconSave('icon-requests', reqs); await iconSave('icon-approved', ok);
  return json(200, { ok: true });
}
// Review results for a signed-in Treesh Icon (treesh.app shows these as notifications). No M.A.D. session needed.
const REJECT_RE = /\*\*Not approved:\*\* ([\s\S]*?)\n<!-- mad-reject -->/;
async function iconUpdates(req, token){
  let body = {}; try { body = await req.json(); } catch {}
  const u = await supaUser(body.access_token);
  if (!u) return json(401, { message: 'Sign in to Treesh first.', code: 'icon_signin' });
  const ok = (await iconList('icon-approved'))[u.uid], artistId = (ok && ok.artistId) || (u.verified ? u.artistId : '');
  if (!artistId) return json(200, { updates: [] });
  const since = Math.max(0, +body.since || 0);
  const r = await fetch(`https://api.github.com/repos/${REPO}/pulls?state=closed&sort=updated&direction=desc&per_page=50`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'treesh-mad' } }).catch(() => null);
  const list = r && r.ok ? await r.json() : [];
  const updates = (Array.isArray(list) ? list : []).filter(p => p.head && String(p.head.ref).startsWith(`icon/${artistId}/`) && Date.parse(p.closed_at) > since)
    .map(p => ({ number: p.number, title: String(p.title || '').replace(/^[^:]+:\s*/, ''), result: p.merged_at ? 'approved' : 'rejected', note: p.merged_at ? '' : ((String(p.body || '').match(REJECT_RE) || [])[1] || ''), at: Date.parse(p.closed_at) }));
  return json(200, { updates, name: u.name });
}
// Email alerts to the admin through Resend (optional): RESEND_API_KEY, MAD_ALERT_EMAIL, MAD_ALERT_FROM, MAD_URL.
const escH = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const MAD_VERSION = '2026-12-31';
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const alertTo = () => [process.env.MAD_ALERT_EMAIL, process.env.MAD_ALERT_KEY].map(v => (v || '').trim()).find(v => EMAIL_RE.test(v)) || '';
const BRAND_FROM = 'Treesh M.A.D. <mad@treesh.app>', TEST_FROM = 'Treesh M.A.D. <onboarding@resend.dev>';
const emailReady = () => !!((process.env.RESEND_API_KEY || '').trim() && alertTo());
const maskEmail = e => e.replace(/^(.)[^@]*(@.*)$/, '$1•••$2');
const madUrl = () => { const u = (process.env.MAD_URL || '').trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : 'https://treesh.app/tools/mad'; };
function alertHtml(head, lines){
  const rows = lines.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 0;color:#8a8794;font-size:13px;width:110px;vertical-align:top">${escH(k)}</td><td style="padding:6px 0;color:#f5f5f7;font-size:14px">${escH(v)}</td></tr>`).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0b;padding:28px 12px;font-family:Arial,Helvetica,sans-serif"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#141219;border:1px solid #2a2433;border-radius:18px"><tr><td style="padding:26px 28px 8px"><div style="font-size:11px;letter-spacing:3px;color:#b779ff;font-weight:bold">TREESH M.A.D.</div><h1 style="margin:10px 0 0;font-size:20px;line-height:1.35;color:#ffffff">${escH(head)}</h1></td></tr><tr><td style="padding:12px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr><tr><td style="padding:10px 28px 28px"><a href="${escH(madUrl())}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#9328ff;color:#ffffff;font-weight:bold;font-size:14px;text-decoration:none">Open Icon review</a></td></tr></table><p style="max-width:520px;margin:14px auto 0;font-size:11px;line-height:1.5;color:#6d6a75">Sent by Treesh M.A.D. to the admin alert address. To stop these, remove MAD_ALERT_EMAIL in Netlify.</p></td></tr></table>`;
}
// Sends from mad@treesh.app (or MAD_ALERT_FROM); until the domain is verified in Resend it falls back to Resend's test sender.
async function sendAlert(kind, subject, head, lines){
  if (!emailReady()) return { ok: false, message: `Email alerts aren’t set up. In Netlify add ${(process.env.RESEND_API_KEY || '').trim() ? '' : 'RESEND_API_KEY'}${!(process.env.RESEND_API_KEY || '').trim() && !alertTo() ? ' and ' : ''}${alertTo() ? '' : 'MAD_ALERT_EMAIL (your email address)'}, then redeploy.` };
  const payload = from => JSON.stringify({ from, to: [alertTo()], subject, html: alertHtml(head, lines), text: [head, '', ...lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', `Open Icon review: ${madUrl()}`].join('\n'), tags: [{ name: 'kind', value: kind }] });
  const post = from => fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(6000), headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json' }, body: payload(from) });
  try {
    const first = (process.env.MAD_ALERT_FROM || '').trim() || BRAND_FROM;
    let from = first, r = await post(from), d = r.ok ? {} : await r.json().catch(() => ({}));
    if (!r.ok && from !== TEST_FROM && /domain/i.test(d.message || '') && /verif/i.test(d.message || '')){ from = TEST_FROM; r = await post(from); d = r.ok ? {} : await r.json().catch(() => ({})); }
    const sender = from.replace(/^.*<([^>]+)>.*$/, '$1');
    if (r.ok) return { ok: true, to: maskEmail(alertTo()), from: sender, fallback: from !== first };
    return { ok: false, message: `Resend: ${d.message || `error ${r.status}`}` };
  } catch { return { ok: false, message: 'Couldn’t reach Resend. Try again.' }; }
}
// Signed Cloudinary audio uploads: the secret stays here; icons are pinned to their own folder.
const cloudKeys = () => ({ cloud: (process.env.CLOUDINARY_CLOUD_NAME || 'treesh').trim(), key: (process.env.CLOUDINARY_API_KEY || '').trim(), secret: (process.env.CLOUDINARY_API_SECRET || '').trim() });
const cloudReady = () => { const c = cloudKeys(); return !!(c.key && c.secret); };
function cloudSign(sess){
  const c = cloudKeys();
  if (!cloudReady()) return json(503, { message: 'Audio uploads aren’t set up yet. Add CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Netlify, then redeploy. Or use “Host on JukeHost”.', code: 'cloudinary' });
  const folder = sess.role === 'icon' ? `treesh/music/icons/${sess.artistId}` : 'treesh/music', timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${c.secret}`).digest('hex');
  return json(200, { cloudName: c.cloud, apiKey: c.key, folder, timestamp, signature, maxBytes: 100 * 1024 * 1024 });
}

// Link report: confirms every song's audio/cover and every artist's photo/banner still answers with the right kind of file.
const LINK_OK = { audio: /^(audio\/|video\/|application\/octet-stream|binary\/octet-stream)/i, image: /^image\//i };
const LINK_WHY = { missing: 'No link', slow: 'Too slow to answer', 'bad:type': 'Not an audio/image file anymore', 'bad:net': 'Host not reachable' };
async function probeLink(url, kind){
  if (!/^https?:\/\//i.test(url || '')) return 'missing';
  try {
    const r = await fetch(url, { headers: { Range: 'bytes=0-1', 'User-Agent': 'Mozilla/5.0 (compatible; TreeshMAD-LinkCheck/1.0)' }, redirect: 'follow', signal: AbortSignal.timeout(7000) });
    try { await r.body?.cancel(); } catch {}
    if (!r.ok) return `bad:${r.status}`;
    const ct = (r.headers.get('content-type') || '').split(';')[0].trim();
    return !ct || LINK_OK[kind].test(ct) ? 'ok' : 'bad:type';
  } catch (e){ return e && e.name === 'TimeoutError' ? 'slow' : 'bad:net'; }
}
async function repoText(path, token){
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}?ref=main`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw+json', 'User-Agent': 'treesh-mad' } });
  return r.ok ? r.text() : '';
}
export async function linkReport({ always = false } = {}){
  const token = process.env.GITHUB_TOKEN, deadline = Date.now() + 22000, items = [];
  const [songs, icons] = await Promise.all([repoText('content/songs.html', token), repoText('content/icons.html', token)]);
  blocksOf(songs).blocks.filter(b => /\bsong\b/i.test(attrOf(b, 'class'))).forEach(b => {
    const name = attrOf(b, 'data-track'), by = attrOf(b, 'data-artist'), k = titleKey(name);
    items.push({ key: `song|${k}|audio`, kind: 'audio', what: 'Audio', name, by, url: attrOf(b, 'data-mp3') }, { key: `song|${k}|cover`, kind: 'image', what: 'Cover', name, by, url: attrOf(b, 'data-coverart') });
  });
  blocksOf(icons).blocks.filter(b => /\bartist\b/i.test(attrOf(b, 'class'))).forEach(b => {
    const id = attrOf(b, 'data-artist-id'), name = attrOf(b, 'data-name') || `Icon #${id}`, photo = (b.match(/<img\b[^>]*class="[^"]*artist__image[^"]*"[^>]*\bsrc="([^"]*)"/i) || b.match(/<img\b[^>]*\bsrc="([^"]*)"/i) || [])[1] || '', bg = attrOf(b, 'data-bg');
    items.push({ key: `artist|${id}|photo`, kind: 'image', what: 'Photo', name, by: 'Icon profile', url: photo });
    if (bg) items.push({ key: `artist|${id}|banner`, kind: 'image', what: 'Banner', name, by: 'Icon profile', url: bg });
  });
  const seen = new Map(); let next = 0, checked = 0;
  const work = async () => { while (next < items.length && Date.now() < deadline){ const it = items[next++], k = it.kind + '|' + it.url; if (!seen.has(k)) seen.set(k, probeLink(it.url, it.kind)); it.status = await seen.get(k); checked++; } };
  await Promise.all(Array.from({ length: 12 }, work));
  const prev = new Set((await iconList('link-check-last')).keys || []), problems = items.filter(it => it.status && it.status !== 'ok');
  problems.forEach(p => { p.fresh = !prev.has(p.key); p.why = LINK_WHY[p.status] || (p.status.startsWith('bad:') ? `Broken (${p.status.slice(4)})` : p.status); });
  await iconSave('link-check-last', { keys: problems.map(p => p.key), at: Date.now() });
  const fresh = problems.filter(p => p.fresh).length, skipped = items.length - checked;
  let emailed = null;
  if (problems.length || always){
    const head = problems.length ? `${problems.length} link${problems.length === 1 ? '' : 's'} on Treesh need${problems.length === 1 ? 's' : ''} a look${fresh ? ` (${fresh} new this week)` : ''}` : `All ${checked} Treesh links answered fine`;
    const lines = problems.slice(0, 60).map(p => [`${p.what}${p.fresh ? ' · NEW' : ''}`, `${p.name}${p.by ? ` — ${p.by}` : ''}: ${p.why}`]);
    if (problems.length > 60) lines.push(['More', `${problems.length - 60} more. Run “Check links” in M.A.D.`]);
    if (skipped) lines.push(['Not checked', `${skipped} links (ran out of time)`]);
    emailed = await sendAlert('link-check', head, head, lines);
  }
  return { total: items.length, checked, skipped, problems: problems.map(({ key, what, name, by, url, why, fresh }) => ({ key, what, name, by, url, why, fresh })), fresh, emailed };
}
// A revoked icon's older sessions stop working.
async function iconRevoked(sess){ const at = (await iconList('icon-revoked'))[sess.uid]; return !!at && at > sess.exp - MAX_AGE * 1000; }
// Top-level content blocks (artists, songs, lyrics, models) with balanced nesting; comments and everything else is "rest".
function blocksOf(text){
  const out = [], re = /<!--[\s\S]*?-->|<(article|div|ul)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi; let m, last = 0, rest = '';
  while ((m = re.exec(text))){
    if (!m[1]) continue;
    const cm = m[2].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!cm || !(cm[1] ?? cm[2]).split(/\s+/).some(c => /^(artist|song|lyric|model)$/i.test(c))) continue;
    const tok = new RegExp(`<${m[1]}\\b|<\\/${m[1]}\\s*>`, 'gi'); tok.lastIndex = re.lastIndex; let depth = 1, t;
    while (depth && (t = tok.exec(text))) depth += t[0][1] === '/' ? -1 : 1;
    if (depth) break;
    rest += text.slice(last, m.index); out.push(text.slice(m.index, tok.lastIndex)); last = re.lastIndex = tok.lastIndex;
  }
  return { blocks: out, rest: rest + text.slice(last) };
}
const attrOf = (b, n) => { const m = b.slice(0, b.indexOf('>') + 1).match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')); return m ? (m[1] ?? m[2]) : ''; };
const idsOf = b => attrOf(b, 'data-artist-id').split(/[\s,]+/).filter(Boolean);
const titleKey = s => String(s).toLowerCase().replace(/&amp;/g, '&').replace(/[^a-z0-9]+/g, '');
const ownerOf = (id, titles) => b => { const cls = attrOf(b, 'class'); if (/\bmodel\b/i.test(cls)) return false; const ids = idsOf(b); return ids.includes(id) || (/\blyric\b/i.test(cls) && !ids.length && titles.has(titleKey(attrOf(b, 'data-track')))); };
// Icons may add, change, move or remove only their own blocks; everyone else's blocks must stay identical and in the same order.
function scopeOk(base, next, own){
  const a = blocksOf(base), b = blocksOf(next);
  if (a.rest.replace(/\s+/g, '') !== b.rest.replace(/\s+/g, '')) return false;
  const others = l => l.filter(x => !own(x)).join('\n');
  return others(a.blocks) === others(b.blocks);
}
async function iconGuard(sess, method, rest, text, token){
  const deny = m => json(403, { message: m, code: 'icon_scope' }), pre = `icon/${sess.artistId}/`;
  if (method === 'GET') return null;
  let body = {}; try { body = JSON.parse(text || '{}'); } catch { return deny('Bad request.'); }
  if (method === 'POST' && rest === '/git/refs') return String(body.ref || '').startsWith('refs/heads/' + pre) && /^refs\/heads\/[\w./-]+$/.test(body.ref) ? null : deny('Icons can only create review branches.');
  if (method === 'POST' && rest === '/pulls') return String(body.head || '').startsWith(pre) && body.base === 'main' ? null : deny('Icons can only open review requests.');
  if (method === 'PUT' && rest.startsWith('/contents/')){
    const path = decodeURIComponent(rest.slice('/contents/'.length));
    if (!(isModelIcon(sess.artistId) ? MODEL_FILES : ICON_FILES).includes(path)) return deny('Icons can’t edit that file.');
    if (!String(body.branch || '').startsWith(pre)) return deny('Icon changes always go to admin review.');
    const get = async (p, ref) => { const g = await fetch(`https://api.github.com/repos/${REPO}/contents/${p.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(ref)}`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'treesh-mad' } }); return g.ok ? Buffer.from((await g.json()).content || '', 'base64').toString('utf8') : ''; };
    const titles = new Set();
    if (path === 'content/lyrics.html') for (const ref of ['main', body.branch]) blocksOf(await get('content/songs.html', ref)).blocks.filter(x => idsOf(x).includes(sess.artistId)).forEach(x => titles.add(titleKey(attrOf(x, 'data-track'))));
    const next = Buffer.from(body.content || '', 'base64').toString('utf8');
    return scopeOk(await get(path, 'main'), next, isModelIcon(sess.artistId) ? modelOwner(sess.artistId) : ownerOf(sess.artistId, titles)) ? null : deny('That change touches content that isn’t yours. Only your own profile, songs and lyrics can be edited.');
  }
  return deny('That action isn’t available to icon accounts.');
}

/* ---------- M.A.D. accounts + applications: email/password through Treesh's Supabase project; applicants only ever reach their own forms ---------- */
const supaBase = () => (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const accountsReady = () => !!(supaBase() && process.env.SUPABASE_ANON_KEY);
async function supaAuth(path, body, { method = 'POST', token } = {}){
  const anon = process.env.SUPABASE_ANON_KEY;
  const r = await fetch(`${supaBase()}/auth/v1${path}`, { method, signal: AbortSignal.timeout(9000), headers: { apikey: anon, Authorization: `Bearer ${token || anon}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  return { ok: !!r && r.ok, status: r ? r.status : 0, data: r ? await r.json().catch(() => ({})) : {} };
}
async function underLimit(name, max, ms){
  const key = 'fail:limit:' + createHash('sha256').update(name).digest('hex').slice(0, 32), now = Date.now(), v = await readKey(key, null), cur = v && v.until > now ? v : { n: 0, until: now + ms };
  if (cur.n >= max) return false;
  await writeKey(key, { n: cur.n + 1, until: cur.until });
  return true;
}
const PASS_MIN = 8;
const tooMany = () => json(429, { message: 'Too many tries. Wait a few minutes and try again.', code: 'limit' });
async function startAccount(u, req, context){
  if (!u.confirmed) return json(403, { message: 'Confirm your email first. Open the link we sent you, then sign in.', code: 'confirm' });
  const ok = (await iconList('icon-approved'))[u.uid], artistId = (ok && ok.artistId) || (u.verified ? u.artistId : '');
  const extra = artistId ? { role: 'icon', artistId, uid: u.uid, email: u.email } : { role: 'applicant', uid: u.uid, email: u.email };
  const s = newSession(u.name, extra);
  await logEvent(req, context, 'signin', s.sid, { via: 'account', login: u.name });
  return json(200, { signedIn: true, role: extra.role, artistId: artistId || null, uid: u.uid, login: u.name, account: u.email, expires: s.exp }, { 'Set-Cookie': cookie(s.value, MAX_AGE) });
}
async function account(req, context, action){
  if (!accountsReady()){ console.error('M.A.D. accounts: add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify, then redeploy.'); return json(503, { message: 'Accounts aren’t available right now. Try again later.', code: 'accounts' }); }
  let b = {}; try { b = await req.json(); } catch {}
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200), password = String(b.password || ''), ip = clientIp(req, context), back = encodeURIComponent(madUrl());
  const badEmail = () => json(400, { message: 'Enter a valid email address.', code: 'email' }), badPass = () => json(400, { message: `Use at least ${PASS_MIN} characters for your password.`, code: 'password' });
  if (action === 'signup'){
    const name = plain(b.name, 60);
    if (!name) return json(400, { message: 'Tell us your name.', code: 'name' });
    if (!EMAIL_RE.test(email)) return badEmail();
    if (password.length < PASS_MIN || password.length > 72) return badPass();
    if (!await underLimit(`signup:${ip}`, 6, 36e5)) return tooMany();
    const r = await supaAuth(`/signup?redirect_to=${back}`, { email, password, data: { display_name: name, name, full_name: name } });
    if (!r.ok) return json(r.status === 429 ? 429 : 400, { message: r.status === 429 ? 'Too many sign-ups right now. Try again in a few minutes.' : /weak|password/i.test(r.data.msg || r.data.message || '') ? 'Pick a stronger password.' : 'Couldn’t create that account. If you already have one, sign in instead.', code: 'signup' });
    if (r.data.access_token){ const u = await supaUser(r.data.access_token); if (u) return startAccount(u, req, context); }
    return json(200, { signedIn: false, confirm: true });
  }
  if (action === 'login'){
    if (!EMAIL_RE.test(email) || !password) return json(400, { message: 'Enter your email and password.', code: 'login' });
    if (!await underLimit(`login:${ip}:${email}`, 8, 9e5) || !await underLimit(`login:${ip}`, 40, 9e5)) return tooMany();
    const r = await supaAuth('/token?grant_type=password', { email, password });
    if (!r.ok) return r.data.error_code === 'email_not_confirmed' || /not confirmed/i.test(r.data.msg || r.data.error_description || '') ? json(403, { message: 'Confirm your email first. Open the link we sent you, then sign in.', code: 'confirm' }) : json(r.status >= 500 || !r.status ? 502 : 401, { message: r.status >= 500 || !r.status ? 'Couldn’t reach Treesh accounts. Try again.' : 'That email and password don’t match.', code: 'login' });
    const u = await supaUser(r.data.access_token);
    return u ? startAccount(u, req, context) : json(502, { message: 'Couldn’t load your account. Try again.', code: 'login' });
  }
  if (action === 'token'){
    const u = await supaUser(b.access_token);
    return u ? startAccount(u, req, context) : json(401, { message: 'That sign-in link has expired. Sign in with your email and password.', code: 'icon_signin' });
  }
  if (action === 'forgot' || action === 'resend'){
    if (!EMAIL_RE.test(email)) return badEmail();
    if (!await underLimit(`mail:${ip}`, 5, 36e5) || !await underLimit(`mail:${email}`, 3, 36e5)) return tooMany();
    await supaAuth(action === 'forgot' ? `/recover?redirect_to=${back}` : `/resend?redirect_to=${back}`, action === 'forgot' ? { email } : { type: 'signup', email });
    return json(200, { ok: true });
  }
  if (action === 'password'){
    if (password.length < PASS_MIN || password.length > 72) return badPass();
    const r = await supaAuth('/user', { password }, { method: 'PUT', token: String(b.access_token || 'none') });
    if (!r.ok) return json(400, { message: r.status === 401 || r.status === 403 ? 'That reset link has expired. Ask for a new one.' : 'Couldn’t save that password. Try a different one.', code: 'password' });
    const u = await supaUser(b.access_token);
    return u ? startAccount(u, req, context) : json(200, { signedIn: false });
  }
  return json(404, { message: 'Unknown M.A.D. route.', code: 'route' });
}

const plain = (v, max) => String(v ?? '').replace(/[<>\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, max);
const MODEL_FIELDS = 'name birthday state division board age pronouns location banner bg-pos bg-pos-mobile agency availability travel shoe dress suit shirt pants bra hair-color hair-length hair-texture eye-color skin-tone ethnicity tattoos piercings experience categories skills languages credits instagram tiktok portfolio video email bio'.split(' ');
const ARTIST_FIELDS = ['name', 'role', 'location', 'state', 'birthday', 'photo', 'bg', 'bgPos', 'bgPosMobile', 'bio', 'cashapp'];
const LINK_FIELDS = ['photo', 'bg', 'banner'], MEAS_FIELDS = ['height', 'bust', 'waist', 'hips', 'inseam'];
const SAFE_LINK = /^https:\/\/[^\s"'<>\\()|`]{4,600}$/i;
class AppError extends Error { constructor(status, message, code, field){ super(message); Object.assign(this, { status, code, field }); } }
function cleanForm(type, d){
  const o = {}, src = d && typeof d === 'object' ? d : {};
  for (const k of type === 'model' ? MODEL_FIELDS : ARTIST_FIELDS){
    const v = plain(src[k], k === 'bio' ? 3000 : LINK_FIELDS.includes(k) ? 620 : 200);
    if (/^\s*(javascript|data|vbscript):/i.test(v) || (LINK_FIELDS.includes(k) && v && !SAFE_LINK.test(v))) throw new AppError(400, 'One of your links isn’t valid. Links need to start with https://', 'form', k);
    if (/pos/i.test(k) && v && !/^[\w.%\s-]{1,40}$/.test(v)) throw new AppError(400, 'Pick a banner position from the list.', 'form', k);
    if (k === 'birthday' && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new AppError(400, 'Pick your birthday from the calendar.', 'form', k);
    o[k] = v;
  }
  if (!o.name) throw new AppError(400, 'Add your name.', 'form', 'name');
  if (type === 'artist'){ o.cashapp = o.cashapp.replace(/[^\w-]/g, '').slice(0, 30); if (!o.photo) throw new AppError(400, 'Add a profile photo.', 'form', 'photo'); return o; }
  o.meas = {};
  for (const k of MEAS_FIELDS){ const n = Number(src.meas && src.meas[k]); if (Number.isFinite(n) && n > 0 && n < 300) o.meas[k] = Math.round(n * 10) / 10; }
  if (!o.meas.height) throw new AppError(400, 'Add your height.', 'form', 'height');
  o.photos = (Array.isArray(src.photos) ? src.photos : []).slice(0, 30).filter(p => p && SAFE_LINK.test(p.url || '')).map(p => ({ url: String(p.url), kind: p.kind === 'digital' ? 'digital' : 'portfolio' }));
  if (!o.photos.length) throw new AppError(400, 'Add at least one photo.', 'form', 'photos');
  o.headshot = o.photos.some(p => p.url === src.headshot) ? src.headshot : o.photos[0].url;
  return o;
}
const appKey = uid => `app/${uid}`;
function appStore(){ const s = blobs(); if (!s) throw new AppError(503, 'Applications can’t be saved right now. Try again soon.', 'storage'); return s; }
async function loadApps(uid){ return (await appStore().get(appKey(uid), { type: 'json' })) || { uid, apps: [], gone: [] }; }
const saveApps = rec => appStore().setJSON(appKey(rec.uid), rec);
const LOCK_APP = 10 * 60 * 1000;
const isLocked = a => a.status === 'publishing' && Date.now() - a.lockAt < LOCK_APP;
const appAlert = (verb, a, sess, extra = []) => sendAlert('application', `${a.data.name} ${verb} (${a.type})`.replace(/\s+/g, ' '), `${a.data.name} ${verb}`, [['Applying as', a.type === 'model' ? 'Model' : 'Music artist'], ['Account', `${sess.login || ''} · ${sess.email || ''}`], ...extra]);
async function applicantRoutes(req, method, sub, sess){
  if (sub === '/apply-upload' && method === 'POST') return applicantUpload(req, sess);
  const rec = await loadApps(sess.uid), now = Date.now(), send = () => json(200, { apps: rec.apps });
  if (sub === '/apply' && method === 'GET') return send();
  const m = sub.match(/^\/apply(?:\/([\w-]+))?(\/withdraw)?$/);
  if (!m) return json(403, { message: 'Your account can only open your own forms.', code: 'applicant_scope' });
  let b = {}; if (method !== 'DELETE') try { b = await req.json(); } catch {}
  if (!await underLimit(`apply:${sess.uid}`, 60, 864e5)) return tooMany();
  if (!m[1]){
    if (method !== 'POST') return json(405, { message: 'Method not allowed.' });
    const type = b.type === 'model' ? 'model' : b.type === 'artist' ? 'artist' : null;
    if (!type) return json(400, { message: 'Pick artist or model.', code: 'form' });
    if (rec.apps.some(a => a.type === type)) return json(409, { message: `You already have ${type === 'model' ? 'a model' : 'an artist'} form. Edit that one instead.`, code: 'exists' });
    const a = { id: randomBytes(8).toString('hex'), uid: sess.uid, who: { name: sess.login || '', email: sess.email || '' }, type, status: 'pending', rev: 1, data: cleanForm(type, b.data), note: '', changed: [], createdAt: now, updatedAt: now };
    rec.apps.unshift(a); await saveApps(rec);
    await appAlert('sent an application', a, sess, [['Based in', a.data.location]]);
    return send();
  }
  const a = rec.apps.find(x => x.id === m[1]);
  if (!a) return json(404, { message: 'That form isn’t in your account.', code: 'not_found' });
  if (a.status === 'approved') return json(409, { message: 'This one is already approved, so it can’t be changed here.', code: 'approved' });
  if (isLocked(a)) return json(409, { message: 'Treesh is approving this right now. Check back in a minute.', code: 'locked' });
  if (method === 'PUT' && !m[2]){
    if (b.rev && b.rev !== a.rev) return json(409, { message: 'This form changed in another tab. Reopen it and try again.', code: 'stale' });
    const next = cleanForm(a.type, b.data), was = a.status;
    a.changed = Object.keys(next).filter(k => JSON.stringify(next[k]) !== JSON.stringify(a.data[k]));
    Object.assign(a, { data: next, rev: a.rev + 1, status: 'pending', note: '', updatedAt: now }); await saveApps(rec);
    await appAlert(was === 'pending' ? 'changed their application' : 'sent their application again', a, sess, [['What changed', a.changed.join(', ') || 'Nothing, just sent again']]);
    return send();
  }
  if (method === 'POST' && m[2]){
    if (a.status !== 'withdrawn'){ Object.assign(a, { status: 'withdrawn', rev: a.rev + 1, updatedAt: now }); await saveApps(rec); await appAlert('stopped their application', a, sess); }
    return send();
  }
  if (method === 'DELETE' && !m[2]){
    rec.apps = rec.apps.filter(x => x !== a); rec.gone = [{ id: a.id, type: a.type, name: a.data.name, t: now }, ...(rec.gone || [])].slice(0, 5); await saveApps(rec);
    await appAlert('deleted their application', a, sess);
    return send();
  }
  return json(405, { message: 'Method not allowed.' });
}
// Applicant photos pass through the server: checked by content, capped, and pinned to the applicant's own folder.
async function applicantUpload(req, sess){
  const pk = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim();
  if (!pk) return json(503, { message: 'Photo uploads aren’t set up yet. Paste a photo link instead.', code: 'imagekit' });
  if (+req.headers.get('content-length') > 4.3e6) return json(413, { message: 'That photo is too big. Try a smaller one.', code: 'size' });
  if (!await underLimit(`upload:${sess.uid}`, 60, 864e5)) return tooMany();
  const buf = Buffer.from(await req.arrayBuffer()), hex = buf.subarray(0, 4).toString('hex');
  if (buf.length > 4.3e6) return json(413, { message: 'That photo is too big. Try a smaller one.', code: 'size' });
  const ext = hex.startsWith('ffd8ff') ? 'jpg' : hex === '89504e47' ? 'png' : hex === '52494646' && buf.subarray(8, 12).toString() === 'WEBP' ? 'webp' : '';
  if (!ext) return json(415, { message: 'Use a JPG, PNG or WebP photo.', code: 'type' });
  const fd = new FormData(); fd.append('file', new Blob([buf]), `photo.${ext}`); fd.append('fileName', `photo.${ext}`); fd.append('useUniqueFileName', 'true'); fd.append('folder', `/mad/applications/${sess.uid.replace(/[^\w-]/g, '')}`);
  const r = await fetch('https://upload.imagekit.io/api/v1/files/upload', { method: 'POST', signal: AbortSignal.timeout(20000), headers: { Authorization: `Basic ${Buffer.from(pk + ':').toString('base64')}` }, body: fd }).catch(() => null), d = r ? await r.json().catch(() => ({})) : {};
  return r && r.ok && d.url ? json(200, { url: d.url }) : json(502, { message: 'The photo didn’t upload. Try again.', code: 'imagekit' });
}
async function applicationsAdmin(req, method){
  const s = appStore();
  if (method === 'GET'){
    const { blobs: keys } = await s.list({ prefix: 'app/' }), recs = (await Promise.all(keys.map(k => s.get(k.key, { type: 'json' })))).filter(Boolean), week = Date.now() - 14 * 864e5;
    return json(200, { apps: recs.flatMap(r => r.apps).sort((a, b) => b.updatedAt - a.updatedAt), gone: recs.flatMap(r => (r.gone || []).filter(g => g.t > week)).sort((a, b) => b.t - a.t) });
  }
  if (method !== 'POST') return json(405, { message: 'Method not allowed.' });
  let b = {}; try { b = await req.json(); } catch {}
  const uid = String(b.uid || '').replace(/[^\w-]/g, ''), rec = await loadApps(uid), a = rec.apps.find(x => x.id === b.id), now = Date.now();
  if (!a) return json(404, { message: 'That application was deleted.', code: 'not_found' });
  if (b.action === 'release'){ if (a.status === 'publishing'){ a.status = 'pending'; await saveApps(rec); } return json(200, { ok: true }); }
  if (a.rev !== b.rev || !['pending', 'publishing'].includes(a.status)) return json(409, { message: 'This application just changed. Look at the latest version first.', code: 'stale' });
  if (b.action === 'start'){ Object.assign(a, { status: 'publishing', lockAt: now }); await saveApps(rec); return json(200, { ok: true, app: a }); }
  if (b.action === 'decline'){ Object.assign(a, { status: 'declined', note: plain(b.note, 500), updatedAt: now }); await saveApps(rec); return json(200, { ok: true }); }
  if (b.action === 'approve'){
    const pageId = String(b.pageId || '').replace(/[^\w-]/g, '');
    if (a.status !== 'publishing' || !pageId) return json(400, { message: 'Publish the profile first.', code: 'form' });
    Object.assign(a, { status: 'approved', pageId, updatedAt: now });
    if (a.type === 'artist'){
      const u = await iconStore().get('icon-approved', { type: 'json' }) || {};
      u[uid] = { uid, name: a.data.name, email: (a.who && a.who.email) || '', artistId: pageId, approvedAt: now };
      await iconStore().setJSON('icon-approved', u);
    }
    await saveApps(rec); return json(200, { ok: true });
  }
  return json(400, { message: 'Unknown action.', code: 'form' });
}
/* ---------- moderation: M.A.D. admins only, using their own Treesh staff account. The database checks the staff role again on every call. ---------- */
const STAFF_COOKIE = 'mad_staff';
const staffCookie = (v, age) => `${STAFF_COOKIE}=${v}; Path=/api/github; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
const MOD_FNS = { staff_users: ['filt', 'sort_by', 'q', 'lim', 'skip'], staff_list: ['kind'], staff_log: ['lim'], search_users: ['q'], get_user_profile: ['uname'], staff_get_limits: ['target'], staff_set_ban: ['target', 'until', 'reason'], staff_set_mute: ['target', 'until', 'reason'], staff_set_limits: ['target', 'lims'], staff_edit_profile: ['target', 'changes'], staff_set_verified: ['target', 'on_off', 'icon'], staff_set_role: ['target', 'new_role'], staff_set_starlites: ['target', 'mode', 'amount', 'reason'], staff_set_joined: ['target', 'joined_ms'], staff_delete_user: ['target'] };
const needStaff = () => json(403, { message: 'Connect your Treesh staff account first.', code: 'staff_signin' });
async function cleanBucket(token, bucket, uid, re){
  const h = { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, at = `${supaBase()}/storage/v1/object`;
  try { const list = await fetch(`${at}/list/${bucket}`, { method: 'POST', headers: h, body: JSON.stringify({ prefix: uid, limit: 1000 }) }).then(r => r.ok ? r.json() : []), prefixes = list.filter(x => !re || re.test(x.name)).map(x => `${uid}/${x.name}`); if (prefixes.length) await fetch(`${at}/${bucket}`, { method: 'DELETE', headers: h, body: JSON.stringify({ prefixes }) }); } catch (e){ console.error('cleanup', bucket, e); }
}
async function moderation(req){
  let b = {}; try { b = await req.json(); } catch {}
  const keys = Object.hasOwn(MOD_FNS, b.fn) ? MOD_FNS[b.fn] : null, token = String(b.access_token || readCookie(req, STAFF_COOKIE) || '');
  if (!keys) return json(400, { message: 'Unknown tool.', code: 'form' });
  if (!accountsReady()) return json(503, { message: 'Add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify to use moderation.', code: 'accounts' });
  if (!token) return needStaff();
  const args = Object.fromEntries(keys.filter(k => b.args && b.args[k] !== undefined).map(k => [k, b.args[k]]));
  if (keys.includes('target') && !/^[0-9a-f-]{36}$/i.test(args.target || '')) return json(400, { message: 'Pick a person first.', code: 'form' });
  const r = await fetch(`${supaBase()}/rest/v1/rpc/${b.fn}`, { method: 'POST', signal: AbortSignal.timeout(9000), headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) }).catch(() => null);
  if (!r) return json(502, { message: 'Couldn’t reach Treesh accounts. Try again.', code: 'upstream' });
  const d = await r.json().catch(() => null);
  if (r.status === 401) return needStaff();
  if (!r.ok) return json(r.status === 404 || (d && d.code === 'PGRST202') ? 501 : 400, { message: d && d.code === 'PGRST202' ? 'This tool isn’t switched on in Supabase yet. Run the same SQL update the treesh.app panel needs.' : /staff|admin|permission|not allowed/i.test((d && d.message) || '') ? 'Your Treesh account isn’t allowed to do that.' : (d && d.message) || 'That didn’t go through. Try again.', code: 'mod' });
  if (b.fn === 'staff_delete_user') await Promise.all([cleanBucket(token, 'avatars', args.target), cleanBucket(token, 'treesh-data', args.target)]);
  if (b.fn === 'staff_edit_profile' && args.changes && (args.changes.remove_avatar || args.changes.remove_banner)) await cleanBucket(token, 'avatars', args.target, args.changes.remove_avatar ? /^avatar\./ : /^banner\./);
  return json(200, { data: d });
}
async function moderationLogin(req, context){
  let b = {}; try { b = await req.json(); } catch {}
  if (!accountsReady()) return json(503, { message: 'Add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify to use moderation.', code: 'accounts' });
  if (!await underLimit(`staff:${clientIp(req, context)}`, 8, 9e5)) return tooMany();
  const r = await supaAuth('/token?grant_type=password', { email: String(b.email || '').trim().toLowerCase(), password: String(b.password || '') });
  return r.ok && r.data.access_token ? json(200, { ok: true }, { 'Set-Cookie': staffCookie(r.data.access_token, r.data.expires_in || 3600) }) : json(400, { message: 'That email and password don’t match.', code: 'login' });
}
/* ---------- index.html editor: admins only. Reads index-changed.html (or index.html the first time) and only ever writes index-changed.html ---------- */
const IX_OUT = 'index-changed.html', IX_PART = 1500000;
async function indexEdit(req, method, url, token){
  const H = a => ({ Authorization: `Bearer ${token}`, Accept: a, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'treesh-mad' }), base = `https://api.github.com/repos/${REPO}`;
  const list = async () => { const r = await fetch(`${base}/contents/?ref=main`, { headers: H('application/vnd.github+json'), cache: 'no-store' }); if (!r.ok) throw new AppError(502, 'GitHub didn’t answer. Try again in a moment.', 'github'); const L = await r.json(), f = n => L.find(x => x.name === n && x.type === 'file'); return { out: f(IX_OUT), src: f(IX_OUT) || f('index.html') }; };
  const read = async sha => { const r = await fetch(`${base}/git/blobs/${sha}`, { headers: H('application/vnd.github.raw+json') }); if (!r.ok) throw new AppError(502, 'Couldn’t read the file from GitHub. Try again.', 'github'); return r.text(); };
  if (method === 'GET'){
    const { src } = await list(); if (!src) throw new AppError(404, 'index.html isn’t on main.', 'missing');
    const want = url.searchParams.get('sha'); if (want && want !== src.sha) throw new AppError(409, 'The file changed on GitHub while it was loading. Open the editor again.', 'changed');
    const t = await read(src.sha), n = Math.max(0, parseInt(url.searchParams.get('part'), 10) || 0);
    return json(200, { file: src.name, sha: src.sha, parts: Math.ceil(t.length / IX_PART), text: t.slice(n * IX_PART, (n + 1) * IX_PART) });
  }
  if (method !== 'POST') return json(405, { message: 'Method not allowed.' });
  let b = {}; try { b = await req.json(); } catch {}
  if (!Array.isArray(b.edits) || !b.edits.length || b.edits.length > 500) throw new AppError(400, 'There’s nothing to save.', 'edits');
  const { out, src } = await list(); if (!src || src.sha !== b.sha) throw new AppError(409, 'Someone changed this file on GitHub. Open the editor again to get the latest version.', 'changed');
  let t = await read(src.sha);
  for (const e of b.edits){ if (!Number.isInteger(e.at) || e.at < 0 || typeof e.old !== 'string' || typeof e.new !== 'string' || t.slice(e.at, e.at + e.old.length) !== e.old) throw new AppError(409, 'One of your edits doesn’t match the file any more. Open the editor again.', 'changed'); t = t.slice(0, e.at) + e.new + t.slice(e.at + e.old.length); }
  const r = await fetch(`${base}/contents/${IX_OUT}`, { method: 'PUT', headers: { ...H('application/vnd.github+json'), 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `${out ? 'Update' : 'Add'} ${IX_OUT} from Treesh`, branch: 'main', content: Buffer.from(t, 'utf8').toString('base64'), ...(out ? { sha: out.sha } : {}) }) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new AppError(r.status === 409 ? 409 : 502, r.status === 409 ? 'Someone saved at the same time. Open the editor again.' : 'GitHub didn’t accept the save. Your edits are still here, so try again.', 'github');
  return json(200, { ok: true, file: IX_OUT, sha: d.content.sha });
}

async function guarded(fn){ try { return await fn(); } catch (e){ return e instanceof AppError ? json(e.status, { message: e.message, code: e.code, field: e.field }) : json(500, { message: 'Something went wrong saving that. Try again.', code: 'storage' }); } }

async function activity(sess){
  const log = await readKey('activity', []), list = Array.isArray(log) ? log : [];
  const day = Date.now() - 864e5;
  return json(200, {
    stored: !!blobs(),
    failed24h: list.filter(e => e.t > day && e.result !== 'signin').length,
    entries: list.map(({ sid, ...e }) => ({ ...e, current: !!sid && sid === sess.sid }))
  });
}

export default async (req, context) => {
  const token = process.env.GITHUB_TOKEN, pass = passcode();
  if (!token || pass.length < MIN_PASSCODE){ console.error(`M.A.D. setup: add GITHUB_TOKEN and MAD_PASSCODE (${MIN_PASSCODE}+ characters) in Netlify, then redeploy.`); return json(500, { message: 'M.A.D. can’t connect right now.', code: 'setup' }); }

  const url = new URL(req.url), method = req.method.toUpperCase();
  const sub = url.pathname.replace(/^\/api\/github/, '').replace(/\/+$/, '');
  if (method !== 'GET' && !sameOrigin(req)) return json(403, { message: 'Blocked: request did not come from this site.', code: 'origin' });

  if (sub === '/session') return session(req, context, method);
  if (sub === '/oauth/start' && method === 'GET') return oauthStart(url);
  if (sub === '/oauth/callback' && method === 'GET') return oauthCallback(req, context, url);
  if (sub === '/icon-session' && method === 'POST') return iconSession(req, context);
  if (sub === '/icon-request' && method === 'POST') return iconRequest(req);
  if (sub === '/icon-updates' && method === 'POST') return iconUpdates(req, token);
  if (sub.startsWith('/account/') && method === 'POST') return account(req, context, sub.slice(9));
  const sess = readSession(req);
  if (sess && sess.role === 'icon' && await iconRevoked(sess)) return json(401, { message: 'Your M.A.D. access was turned off. Ask Treesh admin if this is a mistake.', code: 'session' });
  if (!sess) return json(401, { message: 'You’re signed out. Sign in again.', code: 'session' });
  if (sess.role === 'applicant') return guarded(() => applicantRoutes(req, method, sub, sess));
  if (sess.role && sess.role !== 'icon') return json(403, { message: 'That isn’t available to this account.', code: 'role' });
  if (sess.role === 'icon' && sub === '/apply-admin') return json(403, { message: 'Admins only.', code: 'admin' });
  if (sess.role === 'icon' && sess.uid && /^\/apply(\/|-upload$|$)/.test(sub)) return guarded(() => applicantRoutes(req, method, sub, sess));
  if (/^\/mod(-login)?$/.test(sub)){ if (sess.role) return json(403, { message: 'Admins only.', code: 'admin' }); if (method !== 'POST') return json(405, { message: 'Method not allowed.' }); return sub === '/mod' ? moderation(req) : moderationLogin(req, context); }
  if (sub === '/index-edit') return sess.role ? json(403, { message: 'Admins only.', code: 'admin' }) : guarded(() => indexEdit(req, method, url, token));
  if (sub === '/apply-admin') return guarded(() => applicationsAdmin(req, method));
  if (sess.role === 'icon' && (sub === '/activity' || sub === '/icon-admin')) return json(403, { message: 'Admins only.', code: 'admin' });
  if (sub === '/activity' && method === 'GET') return activity(sess);
  if (sub === '/icon-admin') return iconAdmin(req, method);
  if (sub === '/cloudinary-sign' && method === 'GET') return cloudSign(sess);
  if (sub === '/link-report' && method === 'POST'){ if (sess.role === 'icon') return json(403, { message: 'That action isn’t available to icon accounts.', code: 'icon_scope' }); return json(200, await linkReport({ always: true })); }
  if (sub === '/alert-test' && method === 'POST'){ if (sess.role === 'icon') return json(403, { message: 'Admins only.', code: 'admin' }); const r = await sendAlert('test', 'M.A.D. email alerts are working', 'Email alerts are working', [['Sent to', alertTo()], ['You’ll get', 'New icon changes and Icon access requests']]); return json(r.ok ? 200 : 502, r.ok ? r : { message: r.message, code: 'email' }); }
  if (sub === '/imagekit-auth' && method === 'GET'){
    const pk = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim(), pub = (process.env.IMAGEKIT_PUBLIC_KEY || '').trim();
    if (!pk || !pub) return json(503, { message: 'ImageKit isn’t set up yet. Add IMAGEKIT_PUBLIC_KEY and IMAGEKIT_PRIVATE_KEY in Netlify, then redeploy.', code: 'imagekit' });
    const token = randomBytes(16).toString('hex'), expire = Math.floor(Date.now() / 1000) + 600;
    return json(200, { token, expire, signature: createHmac('sha1', pk).update(token + String(expire)).digest('hex'), publicKey: pub, folder: '/mad' });
  }

  if (sub !== '/repo' && !sub.startsWith('/repo/')) return json(404, { message: 'Unknown M.A.D. route.', code: 'route' });
  const rest = sub.slice('/repo'.length);
  let decoded = rest;
  try { decoded = decodeURIComponent(rest); } catch { return json(400, { message: 'Bad path.', code: 'path' }); }
  if (/(^|\/)\.\.?(\/|$)/.test(decoded) || /[\\\0]/.test(decoded) || !ALLOW.some(([m, re]) => m === method && re.test(rest))){
    return json(403, { message: 'That GitHub action isn’t allowed through M.A.D.', code: 'blocked' });
  }
  const target = new URL(`https://api.github.com/repos/${REPO}${rest}${url.search}`);
  if (target.pathname !== `/repos/${REPO}` && !target.pathname.startsWith(`/repos/${REPO}/`)) return json(403, { message: 'Blocked path.', code: 'blocked' });

  const text = method === 'GET' ? undefined : await req.text();
  if (sess.role === 'icon'){ const no = await iconGuard(sess, method, rest, text, token); if (no) return no; }
  let res;
  try {
    res = await fetch(target, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'treesh-mad',
        ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' })
      },
      body: method === 'GET' ? undefined : text
    });
  } catch {
    return json(502, { message: 'The M.A.D. server couldn’t reach GitHub. Try again.', code: 'upstream' });
  }
  if (res.status === 401) return json(502, { message: 'GitHub rejected the server token. Update GITHUB_TOKEN in Netlify and redeploy.', code: 'server-token' });
  let out = await res.text();
  if (sess.role === 'icon' && method === 'POST' && rest === '/pulls' && res.status === 201){ try { const pr = JSON.parse(out); await sendAlert('icon-change', `${sess.login || 'An Icon'} sent a change for review`, `${sess.login || 'An Icon'} sent a change for review`, [['Icon', `${sess.login || ''} (#${sess.artistId})`], ['Change', String(pr.title || '').replace(/^[^:]+:\s*/, '')], ['Request', `#${pr.number}`]]); } catch {} }
  if (sess.role === 'icon' && method === 'GET' && rest === '/pulls' && res.ok){ try { out = JSON.stringify(JSON.parse(out).filter(p => p.head && String(p.head.ref).startsWith(`icon/${sess.artistId}/`))); } catch { out = '[]'; } }
  return new Response(out, {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  });
};
