import asyncio, json, sys, time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
MOBILE = len(sys.argv)>1 and sys.argv[1]=='m'
U=lambda i,e:{"id":i,"email":e,"password":"secret123","confirmed":True}
now=int(time.time()*1000); iso=lambda ms:time.strftime('%Y-%m-%dT%H:%M:%S.000Z',time.gmtime(ms/1000))
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
def seed(uid, email, mod):
    d={"users":{email:U(uid,email)},"profiles":{uid:{"id":uid,"username":"u"+uid,"display_name":"U","created_at":iso(now-864e5),"public_data":{}}},"files":{},"mod":{uid:mod} if mod else {},"news":[]}
    sess={"access_token":"tok_"+uid,"refresh_token":"ref_"+uid,"user":{"id":uid,"email":email}}
    return "if(!localStorage.getItem('__mock_seeded')){ localStorage.setItem('__mock_seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_push',JSON.stringify({asked:true})); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'U',username:'u%s',usernameSynced:'u%s',birthday:'1990-01-01'})); localStorage.setItem('__mock_sb_db',JSON.stringify(%s)); localStorage.setItem('__mock_sb_session',JSON.stringify(%s)); }" % (uid, uid, json.dumps(d), json.dumps(sess))
async def run(b, p, who, mod):
    ctx = await (b.new_context(**p.devices['iPhone 13']) if MOBILE else b.new_context(viewport={'width':1400,'height':850}))
    await ctx.add_init_script(seed('x'+who, who+'@t.com', mod)); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>{ _stT=0; return stLoad(true); }"); await pg.wait_for_timeout(800)
    return ctx, pg, errs
async def surfaces(pg, own, other):
    r={}
    await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{ state.settingsTab='account'; renderView(); }"); await pg.wait_for_timeout(900)
    r['card']=await pg.locator('[data-testid=icon-mad-card]').count()
    for k,aid in (('own',own),('other',other)):
        await pg.evaluate(f"()=>navigate('artist','{aid}')"); await pg.wait_for_timeout(900)
        r[k+'_artist']=await pg.locator('[data-testid=artist-edit-mad]').count()
        sid=await pg.evaluate(f"()=>{{ const s=SONGS.find(x=>(x.artistIds||[]).map(String).includes('{aid}')); return s&&s.id; }}")
        await pg.evaluate(f"()=>navigate('song','{sid}')"); await pg.wait_for_timeout(900)
        r[k+'_song']=await pg.locator('[data-testid=song-page-edit]').count()
        await pg.evaluate(f"()=>openSongMenu('{sid}')"); await pg.wait_for_timeout(600)
        r[k+'_menu']=await pg.locator('[data-testid=song-menu-edit-mad]').count()
        await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(300)
    return r
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx, pg, errs = await run(b,p,'probe',None)
        ids = await pg.evaluate("()=>{ const c={}; SONGS.forEach(s=>(s.artistIds||[]).forEach(a=>{ c[a]=(c[a]||0)+1; })); return Object.keys(c).filter(a=>ARTIST_BY_ID[a]).slice(0,2); }")
        await ctx.close()
        own, other = ids[0], ids[1]; print('artists', own, other)
        # verified Icon
        ctx, pg, errs = await run(b,p,'icon',{"role":"user","verified":True,"verified_icon":own})
        chk('icon status loaded', await pg.evaluate("()=>madIconId()")==str(own))
        r = await surfaces(pg, own, other); print('icon', r)
        chk('Icon: Settings card shown', r['card']==1)
        chk('Icon: Edit on own page/song/menu', r['own_artist']==1 and r['own_song']==1 and r['own_menu']==1, r)
        chk('Icon: no Edit on others', r['other_artist']==0 and r['other_song']==0 and r['other_menu']==0, r)
        chk('Icon: no errors', not errs, errs[:2]); await ctx.close()
        # admin
        ctx, pg, errs = await run(b,p,'admin',{"role":"admin"})
        r = await surfaces(pg, own, other); print('admin', r)
        chk('Admin: no Icon card', r['card']==0)
        chk('Admin: Edit everywhere', all(r[k]==1 for k in ('own_artist','own_song','own_menu','other_artist','other_song','other_menu')), r)
        await ctx.close()
        # regular member
        ctx, pg, errs = await run(b,p,'member',None)
        r = await surfaces(pg, own, other); print('member', r)
        chk('Member: nothing', sum(r.values())==0, r)
        await pg.evaluate("()=>madOpen()"); await pg.wait_for_timeout(300)
        chk('Member: M.A.D. blocked', await pg.evaluate("()=>!(state.gameFrame&&state.gameFrame.key==='mad')"))
        # unverified but has verified_icon left over
        await ctx.close()
        ctx, pg, errs = await run(b,p,'former',{"role":"user","verified":False,"verified_icon":own})
        r = await surfaces(pg, own, other); print('former', r)
        chk('Unverified: nothing', sum(r.values())==0, r)
        await ctx.close()
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
