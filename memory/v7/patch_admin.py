import re
def edit(p, reps):
    s=open(p).read()
    for a,b in reps:
        assert a in s,(p,a[:80]); s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('/app/netlify/functions/github.mjs',[
("  return { uid: u.id, email: u.email || '', confirmed:","  return { token, uid: u.id, email: u.email || '', confirmed:"),
("async function startAccount(u, req, context){","""// Asks Treesh itself for the role, as the person signing in. Never read it from user-editable data.
async function treeshAdmin(token){
  const r = await fetch(`${supaBase()}/rest/v1/rpc/my_status`, { method: 'POST', signal: AbortSignal.timeout(9000), headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const d = Array.isArray(r) ? r[0] : r;
  return !!d && d.role === 'admin' && !(d.banned_until && Date.parse(d.banned_until) > Date.now());
}
const ADMIN_HOURS = 12;
async function startAccount(u, req, context){"""),
("""  const ok = (await iconList('icon-approved'))[u.uid], artistId = (ok && ok.artistId) || (u.verified ? u.artistId : '');
  const extra = artistId ?""","""  const admin = await treeshAdmin(u.token), ok = (await iconList('icon-approved'))[u.uid], removed = !!(await iconList('icon-revoked'))[u.uid];
  const artistId = admin ? '' : (ok && ok.artistId) || (u.verified && !removed ? u.artistId : '');
  const extra = admin ? { uid: u.uid, exp: Date.now() + ADMIN_HOURS * 36e5 } : artistId ?"""),
("role: extra.role, artistId: artistId || null, uid: u.uid, login: u.name, account: u.email, expires: s.exp }","role: extra.role || 'admin', artistId: artistId || null, uid: u.uid, login: u.name, account: u.email, expires: extra.exp || s.exp }"),
])
edit('/app/backend/server.py',[
('"email": "sav@example.com", "verified": False, "artistId": ""}','"email": "sav@example.com", "verified": False, "artistId": "", "role": "admin"}'),
('''    aid = (ICONS["approved"].get(u["uid"]) or {}).get("artistId") or (u.get("artistId") if u.get("verified") else "")
    extra = {"role": "icon", "artistId": aid} if aid else {"role": "applicant"}
    value, exp, sid = new_session(u["name"], uid=u["uid"], email=u["email"], **extra)
''','''    admin = u.get("role") == "admin"
    aid = "" if admin else (ICONS["approved"].get(u["uid"]) or {}).get("artistId") or (u.get("artistId") if u.get("verified") and u["uid"] not in ICONS["revoked"] else "")
    extra = {"exp": now_ms() + 12 * 3600000} if admin else {"role": "icon", "artistId": aid, "email": u["email"]} if aid else {"role": "applicant", "email": u["email"]}
    value, exp, sid = new_session(u["name"], uid=u["uid"], **extra)
'''),
('"role": extra["role"], "artistId": aid or None','"role": extra.get("role", "admin"), "artistId": aid or None'),
('"account": u["email"], "expires": exp}','"account": u["email"], "expires": extra.get("exp", exp)}'),
])
edit('/app/frontend/public/songcoder.html',[
("return { token: s.access_token, exp: +s.expires_at || 0 };","return { token: s.access_token, exp: +s.expires_at || 0, uid: (s.user && s.user.id) || '' };"),
("const gate = { view:'boot',","const gate = { hold:true, view:'boot',"),
("function paintGate(){\n","function paintGate(){\n  if (gate.hold) return;\n"),
("!['home', 'form'].includes(gate.view)","!['home', 'pick', 'form'].includes(gate.view)"),
("  if (v === 'home') return renderMine();","  if (v === 'home' || v === 'pick') return renderMine();"),
("  if (gate.view === 'home') renderMine();","  if (gate.view === 'home' || gate.view === 'pick') renderMine();"),
("<h1>Put your name on Treesh.</h1><p>Make an account, send your artist or model form, and follow it here until it’s approved.</p>","<h1>Your music on Treesh.</h1><p>Sign in with your Treesh account, or make a free one.</p>"),
("async function gateHash(){\n","""// Opening M.A.D. while signed in on treesh.app signs you in here too, unless you signed out of M.A.D. yourself.
async function treeshAuto(){
  const t = sbToken(), a = state.auth;
  if (!t || (t.exp && t.exp * 1000 < Date.now()) || gate.team || gate.token || isAdmin() || localStorage.getItem('mad_out')) return;
  if (signedIn() && ((t.uid && a.uid && t.uid !== a.uid) || localStorage.getItem('mad_checked') === t.token.slice(-24))) return;
  try { setAuth(await authReq('POST', { access_token: t.token }, '/account/token')); localStorage.setItem('mad_checked', t.token.slice(-24)); await checkSession(); } catch {}
}
async function gateHash(){
"""),
("  if (d.repo && d.repo.includes('/')) [cfg.owner","  if (d.signedIn) localStorage.removeItem('mad_out');\n  if (d.repo && d.repo.includes('/')) [cfg.owner"),
("setAuth(await authReq('DELETE')); gate.apps = null;","localStorage.setItem('mad_out', '1'); setAuth(await authReq('DELETE')); gate.apps = null;"),
("    try { setAuth(await authReq('DELETE')); } catch","    localStorage.setItem('mad_out', '1');\n    try { setAuth(await authReq('DELETE')); } catch"),
("gateHash().then(checkSession).then(() => {","gateHash().then(checkSession).then(treeshAuto).then(() => { gate.hold = false; paintGate();"),
("function renderMine(){\n","function renderMine(){\n  const pickView = gate.view === 'pick' || gate.forms;\n"),
("${apps && apps.length ? 'Your forms' : 'What do you want to apply for?'}</h1>","${pickView ? (left.length ? 'What do you want to apply for?' : 'Your forms') : `Welcome, ${esc(state.auth.login || 'friend')}`}</h1>"),
("`${apps.map(card).join('')}${apps.length && left.length ? '<h3 class=\"g-h3\">You can also</h3>' : ''}<div class=\"ap-picks\">${left.map(pick).join('')}</div>`}","`${pickView && !gate.forms ? '' : apps.map(card).join('')}${pickView ? `<div class=\"ap-picks\">${left.map(pick).join('')}</div>` : left.length ? `${apps.length ? '' : '<p class=\"g-sub\">You’re signed in. Want your own page on Treesh? You can apply any time.</p>'}<button type=\"button\" class=\"btn ${apps.length ? '' : 'btn-primary'} btn-big\" data-g=\"apply\" data-testid=\"gate-apply-btn\">${icon('sparkles')}${apps.length ? 'Apply for something else' : 'Apply to be an artist or model'}</button>` : ''}`}"),
("${isApplicant() && apps ? `<button type=\"button\" class=\"g-link\" data-g=\"claim\"","${isApplicant() && apps && pickView ? `<button type=\"button\" class=\"g-link\" data-g=\"claim\""),
("${gate.forms ? `<button class=\"btn btn-sm\" data-g=\"leave\"","${pickView && !gate.forms ? `<button class=\"btn btn-sm\" data-g=\"home\" data-testid=\"gate-pick-back-btn\">${icon('arrow-left')}Back</button>` : gate.forms ? `<button class=\"btn btn-sm\" data-g=\"leave\""),
("  if (a === 'reload') return loadMine();\n  if (a === 'new')","  if (a === 'reload') return loadMine();\n  if (a === 'apply' || a === 'home'){ gate.view = a === 'apply' ? 'pick' : 'home'; return renderMine(); }\n  if (a === 'new')"),
])
p='/app/frontend/public/songcoder.html'; s=open(p).read()
s=re.sub(r'(<meta name="mad-build" content=")\d[^"]+','\\g<1>2026-12-31 21:10 · v7.2',s,count=1); open(p,'w').write(s)
edit('/app/backend/tests/test_github_mjs.mjs',[
("  if (u.includes('/rest/v1/rpc/')){","  if (u.includes('/rpc/my_status')) return J({ role: roles[(o.headers.Authorization || '').slice(9)] || 'user' });\n  if (u.includes('/rest/v1/rpc/')){"),
("const users = {},","const roles = {}, users = {},"),
("const uid36 =","""// Treesh admins become M.A.D. admins; a claimed role in sign-up data or a moderator role does not count
const S = client('5.5.5.5'), F = client('6.6.6.6'), Mo = client('7.7.7.7');
r = await F('POST', '/account/signup', { name: 'Fake', email: 'fake@x.co', password: 'longpass1', role: 'admin' }); assert.equal(r.d.role, 'applicant');
await Mo('POST', '/account/signup', { name: 'Mo', email: 'mo@x.co', password: 'longpass1' }); roles['mo@x.co'] = 'moderator'; r = await Mo('POST', '/account/login', { email: 'mo@x.co', password: 'longpass1' }); assert.equal(r.d.role, 'applicant');
await S('POST', '/account/signup', { name: 'Sav', email: 'sav@x.co', password: 'longpass1' }); assert.equal((await S('GET', '/session')).d.role, 'applicant');
roles['sav@x.co'] = 'admin'; r = await S('POST', '/account/token', { access_token: 't:sav@x.co' }); assert.equal(r.d.role, 'admin'); assert.ok(r.d.expires - Date.now() <= 12 * 36e5);
assert.equal((await S('GET', '/session')).d.role, 'admin'); assert.equal((await S('GET', '/apply-admin')).s, 200);
const uid36 ="""),
])
