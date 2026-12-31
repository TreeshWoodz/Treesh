p='/app/frontend/public/songcoder.html'; s=open(p).read()
def R(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,1)
R("/* phone shell: bars slide",open('mod.js').read()+"/* phone shell: bars slide")
R("wireHome(); wireShell();","wireHome(); wireMod(); wireShell();")
R('  <section class="view" id="view-home" data-testid="home-view"></section>\n','  <section class="view" id="view-home" data-testid="home-view"></section>\n  <section class="view" id="view-moderation" hidden data-testid="moderation-view"></section>\n')
R('aria-label="What’s New" data-testid="tab-whatsnew"><i data-lucide="party-popper"></i>What’s New</button>','aria-label="What’s New" data-testid="tab-whatsnew"><i data-lucide="party-popper"></i>What’s New</button>\n    <button class="tab" data-view="moderation" data-short="Mod" title="Moderation" aria-label="Moderation" data-testid="tab-moderation"><i data-lucide="gavel"></i>Moderation</button>')
R("  state.view = v; document.body.dataset.view = v;","  if (v === 'moderation' && !isAdmin()) v = 'home';\n  state.view = v; document.body.dataset.view = v;")
R("home:'Home', compose:","home:'Home', moderation:'Moderation', compose:")
R("  $('#view-home').hidden = v !== 'home';","  $('#view-moderation').hidden = v !== 'moderation'; if (v === 'moderation') mdLoad();\n  $('#view-home').hidden = v !== 'home';")
R("'Tell people what’s new']];","'Tell people what’s new'], ['moderation', 'gavel', 'Moderation', 'Bans, mutes, roles, verified']];")
R("{ ic:'user-round-plus', t:'New people can apply'","{ ic:'gavel', t:'Moderation', d:'Ban, mute, restrict, verify and edit Treesh accounts without leaving M.A.D.', admin:true },\n  { ic:'user-round-plus', t:'New people can apply'")
R(".hm-acts button:last-child{grid-column:span 2}","body.icon-mode .hm-acts button:last-child{grid-column:span 2}")
import re; s=re.sub(r'(<meta name="mad-build" content=")\d[^"]+','\\g<1>2026-12-31 20:30 · v7.1',s,count=1)
i=s.index('</style>\n</head>\n<body')
s=s[:i]+"""body:not(.is-admin) .tab[data-view=moderation]{display:none !important}
@media (max-width:1023px){body .side .tab[data-view=moderation]{display:none !important}}
.md-search{max-width:640px}.md-secs{display:flex;gap:8px;margin:12px 0 18px;overflow-x:auto;scrollbar-width:none}.md-secs .sug{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:8px 16px}.md-secs svg{width:15px;height:15px}
.md-list{display:grid;gap:6px}.md-row{display:flex;align-items:center;gap:14px;width:100%;min-height:62px;padding:10px 14px;border:0;border-radius:20px;background:rgba(255,255,255,.04);text-align:left;transition:background-color .2s}.md-row:not(:disabled):hover{background:rgba(255,255,255,.08)}.md-row .tx{flex:1;min-width:0}.md-row b,.md-row small{display:block;overflow:hidden;text-overflow:ellipsis}.md-row b{font-size:15px}.md-row small{margin-top:2px;color:rgba(255,255,255,.62);font-size:13px}.md-row>svg{flex:none;width:18px;height:18px;opacity:.5}
.md-row .rv-av,.drawer-head .rv-av{flex:none;background-size:cover;background-position:center}.md-tags{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.md-tag{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.1);font-style:normal;font-size:12px;font-weight:700}.md-tag.bad{background:rgba(255,92,122,.16);color:#ff9fb2}.md-tag.warn{background:rgba(255,193,94,.16);color:#ffd48c}.md-tag.ok{background:rgba(61,220,151,.15);color:#7df0bd}
.md-login{display:grid;gap:12px;max-width:440px}.md-login h2{margin:0;font-size:22px}.md-login .g-sub{margin:-4px 0 6px}
.md-who{margin:0 0 14px;color:rgba(255,255,255,.7)}.md-now{margin:0;padding:11px 14px;border-radius:14px;background:rgba(255,193,94,.1);font-size:13.5px}
.md-tool{border-radius:22px;background:rgba(255,255,255,.045);margin:0 0 8px}.md-tool summary{display:flex;align-items:center;gap:14px;min-height:64px;padding:12px 16px;list-style:none;cursor:pointer}.md-tool summary::-webkit-details-marker{display:none}.md-tool summary>svg{flex:none;width:20px;height:20px;color:var(--purple-2)}.md-tool summary span{flex:1}.md-tool summary b,.md-tool summary small{display:block}.md-tool summary small{margin-top:2px;color:rgba(255,255,255,.62);font-size:13px}.md-tool .chev{transition:transform .3s var(--ease)}.md-tool[open] .chev{transform:rotate(180deg)}
.md-in{display:grid;gap:10px;padding:4px 14px 16px}.md-in .ap-acts{margin-top:4px}.md-chips{display:flex;flex-wrap:wrap;gap:7px}.md-chips .sug{min-height:40px;padding:8px 14px}.md-chips .sug.on,.md-secs .sug.on{background:var(--purple);color:#fff;border-color:transparent}
"""+s[i:]
open(p,'w').write(s)

p='/app/netlify/functions/github.mjs'; m=open(p).read()
def M(a,b):
    global m
    assert a in m,a[:80]; m=m.replace(a,b,1)
M("async function guarded(fn)","""/* ---------- moderation: M.A.D. admins only, using their own Treesh staff account. The database checks the staff role again on every call. ---------- */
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
  if (b.fn === 'staff_edit_profile' && args.changes && (args.changes.remove_avatar || args.changes.remove_banner)) await cleanBucket(token, 'avatars', args.target, args.changes.remove_avatar ? /^avatar\\./ : /^banner\\./);
  return json(200, { data: d });
}
async function moderationLogin(req, context){
  let b = {}; try { b = await req.json(); } catch {}
  if (!accountsReady()) return json(503, { message: 'Add SUPABASE_URL and SUPABASE_ANON_KEY in Netlify to use moderation.', code: 'accounts' });
  if (!await underLimit(`staff:${clientIp(req, context)}`, 8, 9e5)) return tooMany();
  const r = await supaAuth('/token?grant_type=password', { email: String(b.email || '').trim().toLowerCase(), password: String(b.password || '') });
  return r.ok && r.data.access_token ? json(200, { ok: true }, { 'Set-Cookie': staffCookie(r.data.access_token, r.data.expires_in || 3600) }) : json(400, { message: 'That email and password don’t match.', code: 'login' });
}
async function guarded(fn)""")
M("  if (method === 'DELETE') return json(200, { signedIn: false }, { 'Set-Cookie': cookie('', 0) });","  if (method === 'DELETE'){ const r = json(200, { signedIn: false }, { 'Set-Cookie': cookie('', 0) }); r.headers.append('Set-Cookie', staffCookie('', 0)); return r; }")
M("  if (sub === '/apply-admin') return guarded","""  if (/^\\/mod(-login)?$/.test(sub)){ if (sess.role) return json(403, { message: 'Admins only.', code: 'admin' }); if (method !== 'POST') return json(405, { message: 'Method not allowed.' }); return sub === '/mod' ? moderation(req) : moderationLogin(req, context); }
  if (sub === '/apply-admin') return guarded""")
open(p,'w').write(m)

p='/app/backend/server.py'; b=open(p).read()
mock='''# ---------- mock of the treesh.app staff tools (production: Supabase staff_* functions) ----------
STAFF_COOKIE = "mad_staff"
MOD_LOG = []


def mod_uid(n):
    return f"00000000-0000-4000-8000-{n:012d}"


def mod_seed():
    people = [("savionce", "SAVIONCE", "admin"), ("modmia", "Mia", "moderator"), ("jordanfan", "Jordan Fan", "user"), ("loudleo", "Leo", "user"), ("quietkay", "Kay", "user")]
    return {mod_uid(i): {"id": mod_uid(i), "username": u, "display_name": n, "bio": "Listening on Treesh.", "avatar_url": f"https://picsum.photos/seed/{u}/200", "banner_url": None, "role": r,
                         "verified": i == 0, "verified_icon": None, "banned_until": None, "ban_reason": None, "muted_until": None, "mute_reason": None, "limits": None, "starlites": 100} for i, (u, n, r) in enumerate(people)}


MOD_USERS = mod_seed()


@api.post("/github/mod-login")
async def mod_login(request: Request, response: Response):
    require_admin(request)
    b = await body_json(request)
    if b.get("email") != "sav@example.com" or b.get("password") != "staffpass1":
        raise GhError(400, "That email and password don’t match.", "login")
    response.set_cookie(STAFF_COOKIE, "mock-savionce", path="/api/github", max_age=3600, httponly=True, secure=True, samesite="strict")
    return {"ok": True}


@api.post("/github/mod")
async def mod_call(request: Request):
    require_admin(request)
    b = await body_json(request)
    fn, a = b.get("fn"), b.get("args") or {}
    if (b.get("access_token") or request.cookies.get(STAFF_COOKIE)) != "mock-savionce":
        raise GhError(403, "Connect your Treesh staff account first.", "staff_signin")
    rows = [{**u, "suspended": bool(u["banned_until"])} for u in MOD_USERS.values()]
    q = str(a.get("q") or "").lower().lstrip("@")
    hits = [u for u in rows if q in u["username"] or q in u["display_name"].lower()]
    if fn == "staff_users":
        return {"data": {"rows": hits, "total": len(hits)}}
    if fn == "search_users":
        return {"data": hits}
    if fn == "staff_log":
        return {"data": MOD_LOG}
    if fn == "staff_list":
        test = {"suspended": lambda u: u["banned_until"], "muted": lambda u: u["muted_until"], "staff": lambda u: u["role"] != "user", "verified": lambda u: u["verified"]}[a["kind"]]
        return {"data": [u for u in rows if test(u)]}
    if fn == "get_user_profile":
        u = next((x for x in rows if x["username"] == a.get("uname")), None)
        return {"data": u and {**u, "mod": {"viewer_role": "admin", "live": u, **{k: u[k] for k in ("banned_until", "ban_reason", "muted_until", "mute_reason")}}}}
    u = MOD_USERS.get(a.get("target"))
    if not u:
        raise GhError(400, "Pick a person first.", "form")
    if fn == "staff_get_limits":
        return {"data": u["limits"]}
    act = "edit"
    if fn == "staff_set_ban":
        u.update(banned_until=a["until"], ban_reason=a["reason"])
        act = "ban" if a["until"] else "unban"
    elif fn == "staff_set_mute":
        u.update(muted_until=a["until"], mute_reason=a["reason"])
        act = "mute" if a["until"] else "unmute"
    elif fn == "staff_set_limits":
        u["limits"] = a["lims"]
    elif fn == "staff_edit_profile":
        u.update({k: v for k, v in a["changes"].items() if k in ("display_name", "username", "bio")})
        if a["changes"].get("remove_avatar"):
            u["avatar_url"] = None
    elif fn == "staff_set_verified":
        u.update(verified=a["on_off"], verified_icon=a["icon"])
        act = "verify" if a["on_off"] else "unverify"
    elif fn == "staff_set_role":
        act = {"moderator": "make_mod", "admin": "make_admin", "user": "remove_mod"}[a["new_role"]]
        u["role"] = a["new_role"]
    elif fn == "staff_set_starlites":
        u["starlites"] = a["amount"] + (u["starlites"] if a["mode"] == "add" else 0)
    elif fn == "staff_set_joined":
        u["joined"] = a["joined_ms"]
    elif fn == "staff_delete_user":
        MOD_USERS.pop(u["id"])
        act = "delete"
    else:
        raise GhError(400, "Unknown tool.", "form")
    MOD_LOG.insert(0, {"action": act, "actor_username": "savionce", "target_username": u["username"], "detail": {k: a[k] for k in ("until", "reason") if a.get(k)}, "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
    return {"data": True}


'''
b=b.replace('@api.api_route("/github/{rest:path}"',mock+'@api.api_route("/github/{rest:path}"',1)
b=b.replace('''async def session_delete(response: Response):
''','''async def session_delete(response: Response):
    response.delete_cookie("mad_staff", path="/api/github")
''',1)
b=b.replace("    ACTIVITY.clear()\n","    ACTIVITY.clear()\n    MOD_LOG.clear()\n    MOD_USERS.clear()\n    MOD_USERS.update(mod_seed())\n",1)
open(p,'w').write(b)

p='/app/backend/tests/test_github_mjs.mjs'; t=open(p).read()
t=t.replace("['POST', '/link-report']]","['POST', '/link-report'], ['POST', '/mod'], ['POST', '/mod-login']]")
t=t.replace("  if (u.includes('/rest/v1/')) return J([]);","  if (u.includes('/rest/v1/rpc/')){ rpc.push([u.split('/rpc/')[1], b, o.headers.Authorization]); return J({ ok: 1 }); }\n  if (u.includes('/storage/v1/')){ store2.push(o.method + ' ' + u.split('/object/')[1]); return J(o.method === 'POST' ? [{ name: 'avatar.png' }] : {}); }\n  if (u.includes('/rest/v1/')) return J([]);")
t=t.replace("const users = {}, mails = [];","const users = {}, mails = [], rpc = [], store2 = [];")
t=t.replace("for (let i = 0; i < 8; i++) r = await out(","""const uid36 = '11111111-1111-4111-8111-111111111111', mod = (fn, args, access_token) => admin('POST', '/mod', { fn, args, access_token });
assert.equal((await mod('staff_log', { lim: 5 })).d.code, 'staff_signin'); assert.equal((await out('POST', '/mod', {})).s, 401); assert.equal((await A('POST', '/mod', { fn: 'staff_log' })).s, 403, 'icon blocked');
assert.equal((await mod('delete_user', {}, 'tk')).s, 400); assert.equal((await mod('constructor', {}, 'tk')).s, 400); assert.equal((await mod('staff_set_ban', { target: 'x' }, 'tk')).s, 400); assert.equal(rpc.length, 0);
assert.equal((await mod('staff_set_ban', { target: uid36, until: null, reason: 'x', evil: 1 }, 'tk')).s, 200); assert.deepEqual(rpc[0], ['staff_set_ban', { target: uid36, until: null, reason: 'x' }, 'Bearer tk']);
await mod('staff_delete_user', { target: uid36 }, 'tk'); assert.ok(store2.includes('DELETE avatars') && store2.includes('DELETE treesh-data'));
for (let i = 0; i < 8; i++) r = await out(""",1)
open(p,'w').write(t)
