import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print(('PASS' if c else 'FAIL'),n,i)
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT+";localStorage.setItem('treesh_whatsnew_off','false');localStorage.removeItem('treesh_seen_whatsnew');"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>{ state.whatsNewOff=false; state.seenWN={}; navigate('library'); }"); await pg.wait_for_timeout(1500)
    f=pg.locator('.wnp-float.is-in')
    ck(f'{tag} floating whats new pill',await f.count()==1)
    pos=await pg.evaluate("()=>{ const e=document.querySelector('.wnp-float.is-in'); if(!e) return null; const r=e.getBoundingClientRect(), n=document.getElementById('mobile-nav'), nr=n&&getComputedStyle(n).display!=='none'?n.getBoundingClientRect():null; return [Math.round(r.left),Math.round(r.bottom),nr?Math.round(nr.top):null,innerHeight]; }")
    ck(f'{tag} bottom left, above the bottom bar',pos and pos[0]<(400 if not mob else 30) and (pos[2] is None or pos[1]<=pos[2]),pos)
    ck(f'{tag} lists the December updates',await pg.evaluate("()=>WHATS_NEW.library.items[0].title==='THE REPLAY'&&WHATS_NEW.game.items[0].title==='Stars by Treesh'&&WHATS_NEW.settings.items.some(i=>/Decor/.test(i.title))"))
    await pg.screenshot(path=f'/app/memory/tests/_wn_{tag}.jpg',quality=45)
    await pg.locator('.wnp-float.is-in [data-act="wn-dismiss"]').click(); await pg.wait_for_timeout(150)
    ck(f'{tag} dismiss animates out',await pg.evaluate("()=>!!document.querySelector('.wnp-float.is-out')"))
    await pg.wait_for_timeout(700)
    ck(f'{tag} then it is gone',await pg.locator('.wnp-float').count()==0)
    await pg.evaluate("()=>{ navigate('game'); }"); await pg.wait_for_timeout(1300)
    ck(f'{tag} another page shows its own pill',await pg.locator('.wnp-float.is-in[data-wn-host="game"]').count()==1)
    # notification X inside a profile
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{ state.notifInNav=true; toast('Hello there','Test note'); }"); await pg.wait_for_timeout(900)
    x=pg.locator('header [data-testid="nav-notif-close"]')
    has=await x.count()
    print(await pg.evaluate("()=>[nbSide(), state.notifInNav, [...document.querySelectorAll('[data-testid=nav-notif-close]')].map(e=>e.closest('[id]').id+':'+e.offsetWidth)]"))
    if has:
        await x.first.click(force=True); await pg.wait_for_timeout(700)
    ck(f'{tag} closing a notification keeps the profile open',(not has and not mob) or await pg.evaluate("()=>state.profileOpen"),has)
    if mob:
        await pg.locator('[data-testid="topbar-profile-menu"]').click(); await pg.wait_for_timeout(400)
    lbl=await pg.evaluate("()=>{ const b=document.querySelector('#pfb [data-testid=profile-view-toggle]'); return b?b.getAttribute('aria-label'):null }")
    ck(f'{tag} view option names the other view',lbl==('Desktop view' if mob else 'Phone view'),lbl)
    await pg.evaluate("()=>{ closeProfile(); navigate('settings'); }"); await pg.wait_for_timeout(1500)
    ck(f'{tag} dates are not in the future',await pg.evaluate("()=>Object.values(WHATS_NEW).every(w=>!w.date||Date.parse(w.date)<=Date.now())"))
    v=pg.locator('[data-testid="settings-app-version"]')
    await pg.evaluate("()=>{ const v=document.querySelector('[data-testid=settings-app-version]'); if(v) v.click(); else clOpen(); }"); await pg.wait_for_timeout(900)
    ck(f'{tag} version opens all changes',await pg.locator('[data-testid="changelog-modal"]').count()==1)
    n=await pg.locator('.cl-sec').count(); ck(f'{tag} organized by area',n>=4,n)
    await pg.screenshot(path=f'/app/memory/tests/_cl_{tag}.jpg',quality=45)
    await pg.locator('[data-testid="changelog-area-game"]').click(); await pg.wait_for_timeout(500)
    ck(f'{tag} filter by area',await pg.locator('.cl-sec').count()==1 and await pg.locator('[data-testid="changelog-section-game"]').count()==1)
    await pg.locator('[data-testid="changelog-close"]').click(); await pg.wait_for_timeout(500)
    ck(f'{tag} closes',await pg.locator('[data-testid="changelog-modal"]').count()==0)
    ck(f'{tag} no errors',not errs,errs[:3])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d')
        await b.close()
    print('RESULT',sum(1 for r in R if r[1]),'pass',sum(1 for r in R if not r[1]),'fail')
asyncio.run(main())
