import re
g=open('gate.js').read()
def G(a,b):
    global g
    assert a in g,a[:70]; g=g.replace(a,b)
g=g.replace("Waiting for Treesh admin","Waiting for review").replace('Treesh admin','Treesh')
G("skip:false, forms:false, token:'', team:false,","forms:false, token:'', team: location.hash === '#team' || sessionStorage.getItem('mad_team') === '1',")
G("gate.forms || !!gate.token || (!gate.skip && (!signedIn() || isApplicant()))","gate.forms || !!gate.token || !signedIn() || isApplicant()")
i=g.index("      ${v === 'signin' ? `<div class=\"g-team"); j=g.index("\n",i)
g=g[:i]+"""      ${v === 'signin' && gate.team ? `<div class="g-team"><h3 class="g-h3">Team</h3><button type="button" class="btn g-wide" data-g="github" data-testid="gate-github-btn">${icon('github')}Continue with GitHub</button><form id="g-code">${gfield('g-passcode', 'Passcode', 'password', { ac:'off', tid:'gate-passcode-input' })}<button class="btn g-wide" data-testid="gate-passcode-btn">Sign in with passcode</button></form></div>` : ''}"""+g[j:]
G("""<button type="button" class="btn btn-sm" data-g="skip" data-testid="gate-skip-btn">Work offline</button>""","")
G("<span>${esc(state.auth.error)}</span>","<span>Can’t connect right now.</span>")
G("    if (a === 'team'){ gate.team = !gate.team; return renderGate(); }\n","")
G("    if (a === 'skip'){ gate.skip = true; paintGate(); return reloadAll(); }\n","")
G("if (a === 'github'){ location.href","if (a === 'github'){ sessionStorage.setItem('mad_team', '1'); location.href")
G("  gate.err = ''; gate.email = '';\n","  gate.err = ''; gate.email = ''; if (signedIn()) teamOff();\n")
G("async function gateHash(){\n","const teamOff = () => { gate.team = false; sessionStorage.removeItem('mad_team'); if (location.hash === '#team') history.replaceState(null, '', location.pathname + location.search); };\nasync function gateHash(){\n")
# loading state while session is unknown
css=open('gate.css').read().replace(".g-wide{width:100%}",".g-wide{width:100%}.g-team{display:grid;gap:10px}.g-team .g-h3{margin:8px 0 0}")
p='/app/frontend/public/songcoder.html'; s=open(p).read()
def R(a,b,n=1):
    global s
    assert a in s,a[:90]; s=s.replace(a,b,n)
i=s.index('</style>\n</head>\n<body>'); s=s[:i]+css+s[i:]
R('</style>\n</head>\n<body>','</style>\n</head>\n<body class="gated">\n<div id="gate" class="gate" data-testid="gate"><div class="g-boot"><img src="https://ik.imagekit.io/treesh/IMG_5825.png" alt="Loading"></div></div>\n<button type="button" class="ui-peek" aria-label="Show menu" data-testid="show-bars-btn"></button>')
R('    <button class="tab active" data-view="catalog"','    <button class="tab active" data-view="home" data-short="Home" title="Home" aria-label="Home" data-testid="tab-home"><i data-lucide="house"></i>Home</button>\n    <button class="tab" data-view="catalog"')
R('<main>\n','<main>\n  <section class="view" id="view-home" data-testid="home-view"></section>\n')
R("const state = { view:'compose'","const state = { view:'home'")
R("const isAdmin = () => !!state.auth.signedIn && state.auth.role !== 'icon';","const isAdmin = () => !!state.auth.signedIn && state.auth.role === 'admin';")
R("artistId: d.signedIn && d.artistId ? String(d.artistId) : '', error:'' };","artistId: d.signedIn && d.artistId ? String(d.artistId) : '', uid: d.uid || '', account: d.account || '', error:'' };")
R("function applyRole(){\n","""let lastRole = null;
function applyRole(){
  if (lastRole && lastRole !== 'applicant' && !signedIn()) return location.reload();
  lastRole = state.auth.role || null;
""")
i=s.index("function sbToken(){"); assert s[:i].rstrip().endswith('}'); k=s[:i].rstrip(); s=k[:-1]+"  paintGate();\n}\n"+s[i:]
R("if (d && d.code === 'session' && state.auth.signedIn){ state.auth.signedIn = false; updateConn(); }","if (d && d.code === 'session' && state.auth.signedIn && !state.auth.preview) setAuth({ signedIn:false });")
R("function reloadAll(){ updateConn();","function reloadAll(){ if (gated()) return; updateConn();")
R("/* ---------- draft shelf ---------- */",g+"\n/* ---------- draft shelf ---------- */")
R("compose: $('#tab-compose-label')","home:'Home', compose: $('#tab-compose-label')")
R("  $('#view-compose').hidden = v !== 'compose';","  $('#view-home').hidden = v !== 'home'; if (v === 'home') renderHome();\n  $('#view-compose').hidden = v !== 'compose';")
R("  moveInd(); window.scrollTo(0, 0);","  moveInd(); window.scrollTo(0, 0); $('main').scrollTop = 0; document.body.classList.remove('ui-hide');")
R("switchView('compose'); else switchView(state.view);","switchView('home'); else switchView(state.view);")
# review
R("  try { const d = await authReq('GET', null, '/icon-admin');","  await loadApplications();\n  try { const d = await authReq('GET', null, '/icon-admin');")
R("+ state.iconAdmin.requests.length, c = $('#review-count');","+ state.iconAdmin.requests.length + appsPending().length, c = $('#review-count'); homePaint();")
R("""data-testid="review-tabs"><button type="button" data-v="changes" class="on\"""","""data-testid="review-tabs"><button type="button" data-v="apps" data-testid="review-tab-apps">New people<b id="rv-n-apps">0</b></button><button type="button" data-v="changes" class="on\"""")
R("Icons can only change their own profile, songs and lyrics. Nothing goes live until you approve it.","Nothing goes live until you approve it.")
R("let tab = 'changes'; const open = new Set();","let tab = appsPending().length || !state.iconPrs.some(p => prState(p) === 'open') ? 'apps' : 'changes'; const open = new Set();")
R("$('#rv-n-access').textContent = requests.length;","$('#rv-n-access').textContent = requests.length; $('#rv-n-apps').textContent = appsPending().length;")
R("$('#rv-body').innerHTML = tab === 'changes'","$('#rv-body').innerHTML = tab === 'apps' ? appsHtml(open) : tab === 'changes'")
R("    const b = e.target.closest('[data-rv]'); if (!b) return;\n    const el","    const ap = e.target.closest('[data-ap]'); if (ap) return appAct(ap, open, paint);\n    const b = e.target.closest('[data-rv]'); if (!b) return;\n    const el")
R("text:`${r.name} asked for Icon access` }))];","text:`${r.name} asked for Icon access` })), ...appsPending().map(a => ({ key:`ap${a.id}:${a.rev}`, text: a.rev > 1 ? `${a.data.name} changed their application` : `${a.data.name} applied as ${a.type === 'model' ? 'a model' : 'an artist'}` })), ...state.apps.filter(a => a.status === 'withdrawn').map(a => ({ key:`aw${a.id}:${a.rev}`, text:`${a.data.name} stopped their application` })), ...state.appsGone.map(g => ({ key:'ag' + g.id, text:`${g.name} deleted their application` }))];")
# home repaint
R("  paintModelBtn(); renderModels(); openModelDrawer();","  paintModelBtn(); renderModels(); openModelDrawer();") if "  paintModelBtn(); renderModels(); openModelDrawer();" in s else None
R("  if (state.view === 'models') renderModels();\n","  if (state.view === 'models') renderModels();\n  homePaint();\n")
R("  renderPRs(); paintPrCount();","  homePaint(); renderPRs(); paintPrCount();")
# settings sign-out
R("paintAuth(); toast('Signed out on this device.', 'info'); reloadAll();","")
# notices only for people who used the team link
R("  if (!r) return;\n  q.delete('signin')","  if (!r) return;\n  const quiet = !signedIn() && !gate.team; if (signedIn()) teamOff();\n  q.delete('signin')")
R("  if (msg) toast(msg[0], msg[1], msg[1] === 'bad' ? 12000 : 6000);","  if (msg && !quiet) toast(msg[0], msg[1], msg[1] === 'bad' ? 12000 : 6000);")
# boot
R("  wire(); icons();","  wire(); wireGate(); wireHome(); wireShell(); icons();")
R("  if (d0.savedAt) toast(`Picked up your draft from ${when(d0.savedAt)}.`, 'info', 3600);\n","")
R("  checkSession().then(() => { reloadAll(); checkActivityAlert(); signinNotice(); maybeWhatsNew();","  gateHash().then(checkSession).then(() => { signinNotice(); if (gated()) return; reloadAll(); if (isAdmin()) checkActivityAlert(); maybeWhatsNew();")
a=s.index("const NOTES = ["); b=s.index("\n];",a)
s=s[:a]+"""const NOTES = [
  { ic:'house', t:'A simple Home', d:'Everything you can do is on one screen, with anything waiting for you at the top.' },
  { ic:'smartphone', t:'More room on phones', d:'The bars slide away while you scroll. Scroll up or tap to bring them back. Panels open as sheets you can pull down.' },
  { ic:'text-cursor-input', t:'Clearer forms', d:'Bigger glass fields with labels that move out of your way.' },
  { ic:'user-round-plus', t:'New people can apply', d:'Artists and models can make an account and send a form. You’ll find them in Icon review.', admin:true }"""+s[b:]
s=re.sub(r'(<meta name="mad-build" content=")[^"]+','\\g<1>2026-12-31 19:40 · v7.0',s)
open(p,'w').write(s)

# --- server: signed-out callers learn nothing about the setup; icons with an account keep their own forms
p='/app/netlify/functions/github.mjs'; m=open(p).read()
def M(a,b):
    global m
    assert a in m,a[:80]; m=m.replace(a,b,1)
M("    return json(200, { uid:","    if (!s) return json(200, { signedIn: false });\n    if (s.role === 'applicant') return json(200, { signedIn: true, role: 'applicant', login: s.login, account: s.email, uid: s.uid, expires: s.exp });\n    return json(200, { uid:")
M("return json(200, { signedIn: false, repo: REPO }","return json(200, { signedIn: false }")
M("  if (!token || pass.length < MIN_PASSCODE) return json(500, { message: `Server not set up: add GITHUB_TOKEN and MAD_PASSCODE (${MIN_PASSCODE}+ characters) in Netlify, then redeploy.`, code: 'setup' });","  if (!token || pass.length < MIN_PASSCODE){ console.error(`M.A.D. setup: add GITHUB_TOKEN and MAD_PASSCODE (${MIN_PASSCODE}+ characters) in Netlify, then redeploy.`); return json(500, { message: 'M.A.D. can’t connect right now.', code: 'setup' }); }")
M("  if (!accountsReady()) return json(503, { message: 'Accounts aren’t set up yet. Add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify, then redeploy.', code: 'accounts' });","  if (!accountsReady()){ console.error('M.A.D. accounts: add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify, then redeploy.'); return json(503, { message: 'Accounts aren’t available right now. Try again later.', code: 'accounts' }); }")
M("message: 'Signed out. Sign in to M.A.D. in Settings.'","message: 'You’re signed out. Sign in again.'")
M("role: extra.role, artistId: artistId || null, uid: u.uid, login: u.name, email: u.email, expires: s.exp, repo: REPO }","role: extra.role, artistId: artistId || null, uid: u.uid, login: u.name, account: u.email, expires: s.exp }")
M("  if (sub === '/apply-admin') return guarded","  if (sess.role === 'icon' && sess.uid && /^\\/apply(\\/|-upload$|$)/.test(sub)) return guarded(() => applicantRoutes(req, method, sub, sess));\n  if (sub === '/apply-admin') return guarded")
m=m.replace('Treesh admin is approving','Treesh is approving')
open(p,'w').write(m)
p='/app/backend/server.py'; b=open(p).read()
def B(a,c):
    global b
    assert a in b,a[:80]; b=b.replace(a,c,1)
B('''    return {"signedIn": bool(s), "expires"''','''    if not s:
        return {"signedIn": False}
    if s.get("role") == "applicant":
        return {"signedIn": True, "role": "applicant", "login": s.get("login"), "account": s.get("email"), "uid": s["uid"], "expires": s["exp"]}
    return {"signedIn": bool(s), "expires"''')
B('''    if s.get("role") != "applicant":
        raise GhError(403, "Applications are for new accounts.", "role")''','''    if s.get("role") not in ("applicant", "icon") or not s.get("uid"):
        raise GhError(403, "Applications are for new accounts.", "role")''')
b=b.replace('"email": u["email"], "expires": exp, "repo": REPO}','"account": u["email"], "expires": exp}').replace('Treesh admin is approving','Treesh is approving').replace("Signed out. Sign in to M.A.D. in Settings.","You’re signed out. Sign in again.")
open(p,'w').write(b)
