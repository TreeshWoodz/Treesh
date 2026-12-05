import asyncio, json, sys, time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
MOBILE = len(sys.argv)>1 and sys.argv[1]=='m'; T='m' if MOBILE else 'd'
U=lambda i,e:{"id":i,"email":e,"password":"secret123","confirmed":True}
now=int(time.time()*1000)
iso=lambda ms:time.strftime('%Y-%m-%dT%H:%M:%S.000Z',time.gmtime(ms/1000))
PD={"nickname":"Alice A","stats":{"plays":3,"points":1250}}
NEWS=[{"id":1,"title":"Big drop tonight","body":"Three new songs at 9.\nBring your headphones.","url":"/?u=alice","kind":"news","audience":"all","created_at":iso(now-3600e3)},
      {"id":2,"title":"Maintenance Sunday","body":"Short break at 2am","kind":"news","audience":"all","created_at":iso(now-1800e3)}]
def db(extra_mod=None):
    d={"users":{"a@test.com":U("ua1","a@test.com"),"s@test.com":U("us1","s@test.com")},
       "profiles":{"ua1":{"id":"ua1","username":"alice","display_name":"Alice A","created_at":iso(now-2*864e5),"public_data":PD},"us1":{"id":"us1","username":"staffy","display_name":"Staff S","created_at":iso(now-90*864e5),"public_data":{"nickname":"Staff S","stats":{"points":40}}}},
       "files":{},"mod":{"us1":{"role":"admin"}},"news":NEWS}
    if extra_mod: d["mod"].update(extra_mod)
    return d
def init(dbv, uid, email, prof, extra=''):
    sess={"access_token":"tok_"+uid,"refresh_token":"ref_"+uid,"user":{"id":uid,"email":email}}
    return "if(!localStorage.getItem('__mock_seeded')){ localStorage.setItem('__mock_seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_push',JSON.stringify({asked:true})); localStorage.setItem('treesh_profile',JSON.stringify(%s)); localStorage.setItem('__mock_sb_db',JSON.stringify(%s)); localStorage.setItem('__mock_sb_session',JSON.stringify(%s)); %s }" % (json.dumps(prof), json.dumps(dbv), json.dumps(sess), extra)
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
async def newpage(b,p,script):
    ctx = await (b.new_context(**p.devices['iPhone 13']) if MOBILE else b.new_context(viewport={'width':1400,'height':850}))
    await ctx.add_init_script(script); pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', e))
    await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); return ctx, pg
DBQ="()=>JSON.parse(localStorage.getItem('__mock_sb_db'))"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        # ================= admin =================
        ctx, pg = await newpage(b,p,init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"},"localStorage.setItem('treesh_stars',JSON.stringify({points:40,log:[]}));"))
        chk('admin role', await pg.evaluate("()=>stRole()")=='admin')
        await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        await pg.locator('[data-testid=user-profile-edit]').click(); await pg.wait_for_timeout(900)
        await pg.locator('[data-testid=mod-quick-action-content]').click(); await pg.wait_for_timeout(600)
        chk('Starlites row with their balance', '1,250' in (await pg.text_content('[data-testid=mod-c-stars-balance]')), await pg.text_content('[data-testid=mod-c-stars-balance]'))
        await pg.locator('[data-testid=mod-c-stars-edit]').click(); await pg.wait_for_timeout(500)
        chk('editor opens with balance', await pg.locator('[data-testid=stars-editor]').is_visible() and (await pg.text_content('[data-testid=stars-editor-balance]')).strip()=='1,250', await pg.text_content('[data-testid=stars-editor-balance]'))
        chk('review disabled while empty', await pg.locator('[data-testid=stars-editor-review]').is_disabled())
        await pg.locator('[data-testid=stars-editor-amount]').type('50'); await pg.wait_for_timeout(150)
        chk('preview shows new balance', '1,300' in await pg.text_content('[data-testid=stars-editor-preview]'), await pg.text_content('[data-testid=stars-editor-preview]'))
        await pg.locator('[data-testid=stars-editor-chip--10]').click(); await pg.wait_for_timeout(150)
        chk('chip adjusts amount', await pg.input_value('[data-testid=stars-editor-amount]')=='40')
        await pg.fill('[data-testid=stars-editor-reason]','Contest prize')
        await pg.screenshot(path=f'/tmp/stars_editor_{T}.png')
        await pg.locator('[data-testid=stars-editor-review]').click(); await pg.wait_for_timeout(300)
        chk('confirm step', await pg.locator('[data-testid=stars-editor-confirm]').is_visible() and (await pg.text_content('[data-testid=stars-editor-confirm-after]')).strip()=='1,290', await pg.text_content('[data-testid=stars-editor-confirm-after]'))
        await pg.screenshot(path=f'/tmp/stars_confirm_{T}.png')
        await pg.locator('[data-testid=stars-editor-save]').click(); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(DBQ)
        ops=((r['mod'].get('ua1') or {}).get('mod_edits') or {}).get('stars_ops') or []
        chk('op saved for their device', len(ops)==1 and ops[0]['mode']=='add' and ops[0]['amount']==40 and ops[0]['reason']=='Contest prize', ops)
        chk('logged + notification queued', any(l['action']=='starlites' for l in r.get('modlog',[])) and any(n['user_id']=='ua1' and n['kind']=='staff' and n['data'].get('action')=='starlites' for n in r.get('notifs',[])))
        chk('editor closed', await pg.locator('[data-testid=stars-editor]').count()==0)
        # set exact
        await pg.locator('[data-testid=mod-c-stars-edit]').click(); await pg.wait_for_timeout(400)
        await pg.locator('[data-testid=stars-editor-mode-set]').click(); await pg.wait_for_timeout(150)
        await pg.locator('[data-testid=stars-editor-amount]').type('-5'); await pg.wait_for_timeout(100)
        chk('set rejects negative', await pg.locator('[data-testid=stars-editor-review]').is_disabled())
        await pg.fill('[data-testid=stars-editor-amount]','200'); await pg.wait_for_timeout(100)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
        await pg.locator('[data-testid=stars-editor-save]').click(); await pg.wait_for_timeout(1500)
        ops=((await pg.evaluate(DBQ))['mod']['ua1']['mod_edits'] or {}).get('stars_ops') or []
        chk('second op appended (set 200)', len(ops)==2 and ops[1]['mode']=='set' and ops[1]['amount']==200, ops)
        await pg.evaluate("()=>{ closeModal2(); sxClose(); }"); await pg.wait_for_timeout(500)
        # own balance from Stats
        await pg.evaluate("()=>openProfile('stats')"); await pg.wait_for_timeout(1200)
        btn=pg.locator('[data-testid=stats-starlites-edit]')
        chk('admin sees Edit on own Starlites', await btn.count()==1)
        await btn.scroll_into_view_if_needed(); await btn.click(); await pg.wait_for_timeout(400)
        base = await pg.evaluate("()=>state.stars.points")
        chk('self editor shows local balance', (await pg.text_content('[data-testid=stars-editor-balance]')).strip()==f'{base:,}', [base, await pg.text_content('[data-testid=stars-editor-balance]')])
        await pg.locator('[data-testid=stars-editor-amount]').type('25'); await pg.locator('[data-testid=stars-editor-review]').click(); await pg.wait_for_timeout(200)
        await pg.locator('[data-testid=stars-editor-save]').click(); await pg.wait_for_timeout(2200)
        pts = await pg.evaluate("()=>state.stars.points")
        chk('own balance updated right away', pts==base+25, [pts, base])
        chk('star count on screen updated', f'{base+25}' in (await pg.text_content('[data-testid=stats-starlites]')).replace(',',''))
        await pg.evaluate("()=>{ localStorage.setItem('sbx_mod_rev','0'); _stT=0; return stLoad(true); }"); await pg.wait_for_timeout(800)
        chk('no double apply on a re-read', await pg.evaluate("()=>state.stars.points")==base+25)
        await pg.evaluate("()=>closeProfile(true)"); await pg.wait_for_timeout(500)
        # announcements
        await pg.evaluate("()=>admOpen()"); await pg.wait_for_timeout(1500)
        await pg.locator('[data-testid=admin-nav-announce]').click(); await pg.wait_for_timeout(1500)
        chk('recent lists both with View/Edit/End', await pg.locator('[data-testid^=announce-edit-]').count()==2 and await pg.locator('[data-testid^=announce-end-]').count()==2)
        await pg.locator('[data-testid=announce-edit-1]').click(); await pg.wait_for_timeout(600)
        chk('edit loads it into the form', await pg.input_value('[data-testid=announce-title-input]')=='Big drop tonight' and await pg.locator('[data-testid=announce-editing]').count()==1)
        await pg.fill('[data-testid=announce-title-input]','Big drop tonight at 10')
        await pg.screenshot(path=f'/tmp/an_edit_{T}.png')
        await pg.locator('[data-testid=announce-edit-save]').click(); await pg.wait_for_timeout(1500)
        n1=[x for x in (await pg.evaluate(DBQ))['news'] if x['id']==1][0]
        chk('edit saved with edited_at', n1['title']=='Big drop tonight at 10' and n1.get('edited_at'), n1)
        chk('Edited tag in recent', await pg.locator('[data-testid=announce-recent-edited-1]').count()==1)
        await pg.locator('[data-testid=announce-end-0]').click(); await pg.wait_for_timeout(300)
        chk('end asks first', await pg.locator('[data-testid=announce-end-confirm-0]').count()==1)
        await pg.locator('[data-testid=announce-end-yes-0]').click(); await pg.wait_for_timeout(1500)
        n2=[x for x in (await pg.evaluate(DBQ))['news'] if x['id']==2][0]
        chk('end saved', bool(n2.get('ended_at')), n2)
        chk('Ended tag, no Edit/End on it', await pg.locator('[data-testid=announce-recent-ended-0]').count()==1 and await pg.locator('[data-testid=announce-end-0]').count()==0)
        await pg.screenshot(path=f'/tmp/an_recent_{T}.png')
        await pg.locator('[data-testid=announce-view-0]').click(); await pg.wait_for_timeout(500)
        chk('view shows the ended one', await pg.locator('[data-testid=news-view-ended]').count()==1)
        await pg.locator('[data-testid=news-view-done]').click(); await pg.wait_for_timeout(400)
        chk('view closes', await pg.locator('[data-testid=news-view]').count()==0)
        final_db = await pg.evaluate(DBQ)
        await ctx.close()
        # ================= Alice's device =================
        d2=db(); d2.update({k:final_db[k] for k in ('mod','modlog','notifs','nid') if k in final_db}); d2['news']=final_db['news']
        d2['news'][0]['edited_at']=None; d2['news'][0]['title']='Big drop tonight'   # she first sees the original
        d2['news'][1]['ended_at']=None
        ctx, pg = await newpage(b,p,init(d2,'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1995-02-02"},"localStorage.setItem('treesh_stars',JSON.stringify({points:1250,log:[]}));"))
        await pg.evaluate("()=>{ _stT=0; return stLoad(true); }"); await pg.wait_for_timeout(1200)
        pts = await pg.evaluate("()=>state.stars.points")
        chk('her device applies add 40 then set 200', pts==200, pts)
        lg = await pg.evaluate("()=>state.stars.log.slice(0,2).map(x=>[x.a,x.r])")
        chk('two log entries with reason', len(lg)==2 and lg[1][0]==40 and 'Contest prize' in lg[1][1], lg)
        await pg.evaluate("()=>{ localStorage.setItem('sbx_mod_rev','0'); _stT=0; return stLoad(true); }"); await pg.wait_for_timeout(800)
        chk('no double apply', await pg.evaluate("()=>state.stars.points")==200)
        await pg.evaluate("()=>ntFetch()"); await pg.wait_for_timeout(1000)
        cp = await pg.evaluate("()=>ntAll().filter(x=>x.kind==='staff'&&x.data&&x.data.action==='starlites').map(x=>ntCopy(x).p)")
        chk('starlites notifications read well', any('You got 40 Starlites' in c for c in cp) and any('now 200' in c for c in cp), cp)
        # news: ingest, open full view
        await pg.evaluate("()=>{ _nw.at=0; return newsFetch(true); }"); await pg.wait_for_timeout(1200)
        ids = await pg.evaluate("()=>ntAll().filter(x=>x.kind==='news').map(x=>x.id)")
        chk('both announcements in her bell', 'n1' in ids and 'n2' in ids, ids)
        await pg.evaluate("()=>ntcOpen()"); await pg.wait_for_timeout(900)
        await pg.locator('[data-testid="nt-row-n1"] .nt-row').click(); await pg.wait_for_timeout(600)
        chk('tap opens the full view', await pg.locator('[data-testid=news-view]').is_visible())
        chk('full message shown', 'Bring your headphones.' in await pg.text_content('[data-testid=news-view-body]'))
        chk('link button', await pg.locator('[data-testid=news-view-open]').count()==1)
        await pg.screenshot(path=f'/tmp/news_view_{T}.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        chk('Esc closes', await pg.locator('[data-testid=news-view]').count()==0)
        # admin edits + ends (server side), her app catches up
        await pg.evaluate("()=>{ const d=JSON.parse(localStorage.getItem('__mock_sb_db')); const t=new Date().toISOString(); d.news[0].title='Big drop tonight at 10'; d.news[0].edited_at=t; d.news[1].ended_at=t; localStorage.setItem('__mock_sb_db',JSON.stringify(d)); }")
        await pg.evaluate("()=>{ _nw.at=0; return newsFetch(true); }"); await pg.wait_for_timeout(1200)
        st = await pg.evaluate("()=>{ const a=ntFind('n1'), b=ntFind('n2'); return [a&&a.title, a&&!!a.edited, !!b]; }")
        chk('edit reaches her bell, ended one disappears', st==['Big drop tonight at 10',True,False], st)
        await pg.wait_for_timeout(400)
        chk('Edited tag on the row', await pg.locator('[data-testid="nt-row-edited-n1"]').count()==1)
        await pg.evaluate("()=>ntcClose()"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>puOpen('./?nt=n1')"); await pg.wait_for_timeout(1200)
        chk('push tap opens the full view with Edited', await pg.locator('[data-testid=news-view-edited]').count()==1)
        await pg.locator('[data-testid=news-view-close]').click(); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>puOpen('./?nt=n2')"); await pg.wait_for_timeout(1200)
        chk('ended push tap: no view', await pg.locator('[data-testid=news-view]').count()==0)
        chk('not admin: no Edit on own Starlites', await pg.evaluate("()=>stAdminStarBtn()")=='')
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
