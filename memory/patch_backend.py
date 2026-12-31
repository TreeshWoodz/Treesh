import re
p='/app/netlify/functions/github.mjs'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
MODEL_KEYS="name birthday state division board age pronouns location banner bg-pos bg-pos-mobile agency availability travel shoe dress suit shirt pants bra hair-color hair-length hair-texture eye-color skin-tone ethnicity tattoos piercings experience categories skills languages credits"
new=r'''/* ---------- M.A.D. accounts + applications: email/password through Treesh's Supabase project; applicants only ever reach their own forms ---------- */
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
  return json(200, { signedIn: true, role: extra.role, artistId: artistId || null, uid: u.uid, login: u.name, email: u.email, expires: s.exp, repo: REPO }, { 'Set-Cookie': cookie(s.value, MAX_AGE) });
}
async function account(req, context, action){
  if (!accountsReady()) return json(503, { message: 'Accounts aren’t set up yet. Add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify, then redeploy.', code: 'accounts' });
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
const MODEL_FIELDS = '__KEYS__ instagram tiktok portfolio video email bio'.split(' ');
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
  if (isLocked(a)) return json(409, { message: 'Treesh admin is approving this right now. Check back in a minute.', code: 'locked' });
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
async function guarded(fn){ try { return await fn(); } catch (e){ return e instanceof AppError ? json(e.status, { message: e.message, code: e.code, field: e.field }) : json(500, { message: 'Something went wrong saving that. Try again.', code: 'storage' }); } }

async function activity(sess){'''.replace('__KEYS__',MODEL_KEYS)
rep("async function activity(sess){",new)
rep("return { uid: u.id, email: u.email || '', name: p.display_name || p.username || p.name || (u.email || '').split('@')[0],","return { uid: u.id, email: u.email || '', confirmed: !!(u.email_confirmed_at || u.confirmed_at || u.phone_confirmed_at), name: p.display_name || p.username || p.name || (u.user_metadata && u.user_metadata.display_name) || (u.email || '').split('@')[0],")
# session GET: explicit admin, applicant upgrade
rep("if (method === 'GET'){ const s0 = readSession(req), s = s0 && s0.role === 'icon' && await iconRevoked(s0) ? null : s0; return json(200, {","""if (method === 'GET'){
    const s0 = readSession(req); let s = s0 && s0.role === 'icon' && await iconRevoked(s0) ? null : s0, up = {};
    if (s && s.role === 'applicant'){ const ok = (await iconList('icon-approved'))[s.uid]; if (ok && ok.artistId){ const n = newSession(s.login, { role: 'icon', artistId: ok.artistId, uid: s.uid, email: s.email }); s = { ...s, role: 'icon', artistId: ok.artistId, exp: n.exp }; up = { 'Set-Cookie': cookie(n.value, MAX_AGE) }; } }
    return json(200, { uid: (s && s.uid) || null, accounts: accountsReady(), account: s && s.role === 'applicant' ? s.email : null,""")
i=s.index("return json(200, { uid: (s && s.uid)"); j=s.index("\n",i); line=s[i:j]
print(line[-420:])
line2=line.replace("s && s.role !== 'icon' && emailReady()","s && !s.role && emailReady()")
assert line2!=line
line2=re.sub(r"\}\); ?\}$","}, up);\n  }",line2); assert line2.endswith("up);\n  }"),line2[-60:]
s=s[:i]+line2+s[j:]
rep("  const sess = readSession(req);\n","""  if (sub.startsWith('/account/') && method === 'POST') return account(req, context, sub.slice(9));
  const sess = readSession(req);
""")
rep("  if (sess.role === 'icon' && (sub === '/activity'","""  if (sess.role === 'applicant') return guarded(() => applicantRoutes(req, method, sub, sess));
  if (sess.role && sess.role !== 'icon') return json(403, { message: 'That isn’t available to this account.', code: 'role' });
  if (sess.role === 'icon' && sub === '/apply-admin') return json(403, { message: 'Admins only.', code: 'admin' });
  if (sub === '/apply-admin') return guarded(() => applicationsAdmin(req, method));
  if (sess.role === 'icon' && (sub === '/activity'""")
# access requests from applicants use their session
rep("""  const u = await supaUser(body.access_token);
  if (!u) return json(401, { message: 'Your Treesh sign-in has expired. Open treesh.app so it refreshes, then try again.', code: 'icon_signin' });
  const all""","""  const me = readSession(req), u = me && me.role === 'applicant' ? { uid: me.uid, name: me.login, email: me.email, artistId: '' } : await supaUser(body.access_token);
  if (!u) return json(401, { message: 'Your Treesh sign-in has expired. Open treesh.app so it refreshes, then try again.', code: 'icon_signin' });
  const all""")
s=s.replace("const MAD_VERSION = '2026-10-10'","const MAD_VERSION = '2026-12-31'")
rep("// Needs \"@netlify/blobs\"","// Accounts + applications: needs SUPABASE_URL and SUPABASE_ANON_KEY. In Supabase → Authentication → URL Configuration, allow the MAD_URL address so confirm/reset links return to M.A.D.\n// Needs \"@netlify/blobs\"")
open(p,'w').write(s)
