import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print(('PASS' if c else 'FAIL'),n,i)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT+"localStorage.setItem('treesh_np_idle','true');"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); }"); await pg.wait_for_timeout(1000)
        await pg.evaluate("""()=>{ window._fr=[]; const t0=performance.now(); (function f(){ const r=document.querySelector('#np .np9'); if(r) window._fr.push([Math.round(performance.now()-t0), Math.round(r.getBoundingClientRect().left), Math.round(r.getBoundingClientRect().top)]); if(performance.now()-t0<1500) requestAnimationFrame(f); })(); }""")
        await pg.evaluate("()=>(state.npOpen=true, renderNP())"); await pg.wait_for_timeout(1700)
        fr=await pg.evaluate("()=>window._fr"); print(fr[:4], fr[-1])
        lefts=[f[1] for f in fr]
        ck('desk player never starts full screen on open',min(lefts)>=200,lefts[:8])
        btn=pg.locator('#np [data-testid="np-fullscreen-toggle"]'); ck('desk full screen button shown',await btn.count()==1)
        await btn.click(); await pg.wait_for_timeout(900)
        g=await pg.evaluate("()=>{ const r=document.querySelector('#np .np9').getBoundingClientRect(); return [r.left|0,r.top|0,r.width|0,r.height|0]; }")
        ck('desk full screen fills the window',g==[0,0,1440,900],g)
        await pg.screenshot(path='/app/memory/tests/_dfull.jpg',quality=40)
        ck('desk full screen remembered',await pg.evaluate("()=>localStorage.getItem('treesh_np_full')")=='true')
        await pg.evaluate("()=>{ closeNP(); }"); await pg.wait_for_timeout(900); await pg.evaluate("()=>(state.npOpen=true, renderNP())"); await pg.wait_for_timeout(1500)
        g=await pg.evaluate("()=>{ const r=document.querySelector('#np .np9').getBoundingClientRect(); return [r.left|0,r.top|0,r.width|0,r.height|0]; }")
        ck('desk reopens in full screen',g==[0,0,1440,900],g)
        await pg.locator('#np [data-testid="np-fullscreen-toggle"]').click(); await pg.wait_for_timeout(900)
        g=await pg.evaluate("()=>{ const r=document.querySelector('#np .np9').getBoundingClientRect(); return [r.left|0,r.top|0]; }")
        ck('desk exit full screen goes back to docked',g[0]>200 and g[1]>40,g)
        ck('desk no errors',not errs,errs)
        ctx2=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx2.add_init_script(INIT); pg2=await ctx2.new_page()
        await pg2.goto(URL, wait_until='domcontentloaded'); await pg2.wait_for_timeout(4000)
        await pg2.evaluate("()=>{ state.profile=state.profile||{name:'T'}; state.whatsNewOff=false; state.seenWN={player:4,settings:3,library:3}; LS.set('treesh_seen_whatsnew',state.seenWN); }")
        ck('whats new returns for people who saw an older version',await pg2.evaluate("()=>wnUnseen('player')&&wnUnseen('settings')"))
        await pg2.evaluate("()=>wnMarkSeen('player')"); ck('marked seen hides it until the next update',await pg2.evaluate("()=>!wnUnseen('player')"))
        await pg2.evaluate("()=>{ WHATS_NEW.player.items.unshift({icon:'x',title:'Another update',desc:'x'}); }"); ck('new update shows it again',await pg2.evaluate("()=>wnUnseen('player')"))
        await pg2.evaluate("()=>{ state.whatsNewOff=true; }"); ck('turned off stays off',await pg2.evaluate("()=>!wnUnseen('player')"))
        await pg2.evaluate("()=>{ navigate('settings'); }"); await pg2.wait_for_timeout(800)
        await pg2.evaluate("()=>{ const b=document.querySelector('[data-act=\"set-settings-tab\"][data-id=\"system\"], [data-act=\"set-settings-tab|system\"]'); if(b) b.click(); else { state.settingsTab='system'; renderView(); } }"); await pg2.wait_for_timeout(800)
        v=await pg2.evaluate("()=>{ const e=document.querySelector('[data-testid=\"settings-app-version\"]'); return e?[e.textContent,e.getClientRects().length]:null; }")
        ck('version 3.69 shown in System & About',v and v[0]=='Version 3.69',v)
        await b.close()
    print('RESULT',sum(1 for _,c in R if c),'pass',sum(1 for _,c in R if not c),'fail')
asyncio.run(main())
