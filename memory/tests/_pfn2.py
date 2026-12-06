import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
EFF="()=>{ let e=document.querySelector('#mobile-nav [data-testid=nav-mobile-profile] .pfn-them, #mobile-nav [data-testid=nav-mobile-profile] img, #mobile-nav [data-testid=nav-mobile-profile]'), o=1; while(e&&e!==document.documentElement){ o*=+getComputedStyle(e).opacity; e=e.parentElement; } return o; }"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
        ok(await pg.evaluate(EFF)>0.99,'own profile: nav pic fully visible %.2f'%await pg.evaluate(EFF))
        await pg.screenshot(path='/tmp/pfn_own.png')
        await pg.evaluate("()=>closeProfile()"); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        ok(await pg.locator('[data-testid=nav-mobile-profile-them]').count()==1,'their pic in bar')
        ok(await pg.evaluate(EFF)>0.99,'their pic fully visible %.2f'%await pg.evaluate(EFF))
        await pg.screenshot(path='/tmp/pfn_them.png')
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        u=await pg.evaluate("()=>_sxV&&_sxV.d&&_sxV.d.username")
        await pg.locator("[data-testid=topbar-profile-bar] [data-pfb=L0]").click(timeout=4000); await pg.wait_for_timeout(2000)
        ok(await pg.evaluate("()=>!!document.getElementById('sx-root') && _sxV && _sxV.d && _sxV.d.username")=='alice','back returns to alice (was %s)'%u)
        await pg.locator('[data-testid=topbar-profile-bar] [data-pfb=L0]').click(); await pg.wait_for_timeout(900)
        ok(await pg.evaluate("()=>!document.getElementById('sx-root')"),'back again closes')
        await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        v0=await pg.evaluate("()=>state.view")
        t=await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#mobile-nav [data-testid^=nav-mobile-]')].find(x=>x.dataset.testid!=='nav-mobile-profile'&&x.dataset.testid!==('nav-mobile-'+state.view)&&x.offsetParent); return b&&b.dataset.testid; }")
        await pg.locator(f'[data-testid={t}]').click(); await pg.wait_for_timeout(900)
        ok(await pg.evaluate("()=>!document.getElementById('sx-root') && state.view")==v0,'first tap only closes')
        ok(await pg.evaluate("()=>!document.documentElement.classList.contains('pfn-lock')&&!document.documentElement.classList.contains('pfb-on')"),'bar un-fades')
        ok(await pg.locator('[data-testid=nav-mobile-profile-them]').count()==0,'own pic back')
        await pg.locator(f'[data-testid={t}]').click(); await pg.wait_for_timeout(900)
        ok(await pg.evaluate("()=>state.view")!=v0,'second tap navigates -> '+await pg.evaluate("()=>state.view"))
        ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
