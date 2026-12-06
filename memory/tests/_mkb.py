import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
MOB=len(sys.argv)>1
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**(p.devices['iPhone 13'] if MOB else {'viewport':{'width':1400,'height':900}})); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); s='m' if MOB else 'd'
        await pg.evaluate("()=>{ mkStart(); }"); await pg.wait_for_timeout(1500)
        n=await pg.locator('[data-testid=mk-bars-button], [data-testid=mk-bars-button-more]').count()
        ok(n>=1,'Bars tool in Magic Markup toolbar')
        await pg.evaluate("()=>mkbOpen()"); await pg.wait_for_timeout(600)
        ok(await pg.locator('[data-testid=mkb-panel]').count()==1,'bars panel opens')
        await pg.evaluate("()=>{ const i=document.querySelector('[data-testid=mkb-bg]'); i.value='#ff0055'; i.dispatchEvent(new Event('input',{bubbles:true})); }"); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{ const i=document.querySelector('[data-testid=mkb-radius]'); i.value=0; i.dispatchEvent(new Event('input',{bubbles:true})); }"); await pg.wait_for_timeout(200)
        st=await pg.evaluate("()=>{ const c=getComputedStyle(document.querySelector('header .topbar-surface')); return [c.backgroundColor,c.borderTopLeftRadius]; }")
        ok('255, 0, 85' in st[0] and st[1]=='0px','top bar color + corners change live '+str(st))
        await pg.locator('[data-testid=mkb-show-search]').click(); await pg.wait_for_timeout(300)
        ok(not await pg.locator('[data-testid=open-search-overlay-button]').is_visible(),'hide a top bar button')
        await pg.locator('[data-testid=mkb-shape-dock]').click(); await pg.wait_for_timeout(300)
        if MOB:
          await pg.locator('[data-testid=mkb-tab-bot]').click(); await pg.wait_for_timeout(400)
          await pg.locator('[data-testid=mkb-labels]').click(); await pg.wait_for_timeout(300)
          ok(await pg.evaluate("()=>getComputedStyle(document.querySelector('#mobile-nav .gl-bnav-item')).fontSize")=='0px','hide page names in bottom bar')
          await pg.locator('[data-testid=mkb-style-dot]').click(); await pg.locator('[data-testid=mkb-shape-dock]').click(); await pg.wait_for_timeout(300)
          ok(await pg.evaluate("()=>getComputedStyle(document.getElementById('mobile-nav')).borderTopLeftRadius")=='0px','bottom bar edge to edge')
        else:
          await pg.locator('[data-testid=mkb-tab-side]').click(); await pg.wait_for_timeout(400)
          await pg.evaluate("()=>{ const i=document.querySelector('[data-testid=mkb-width]'); i.value=300; i.dispatchEvent(new Event('input',{bubbles:true})); }"); await pg.wait_for_timeout(300)
          ok(abs(await pg.evaluate("()=>document.querySelector('aside.nav-glass').getBoundingClientRect().width")-300)<2,'sidebar width')
          await pg.locator('[data-testid=mkb-lib]').click(); await pg.wait_for_timeout(300)
          ok(not await pg.locator('aside.nav-glass > div.min-h-0').is_visible(),'hide library in sidebar')
        await pg.screenshot(path=f'/tmp/mkb_{s}.png')
        await pg.reload(); await pg.wait_for_timeout(4000)
        ok(not await pg.locator('[data-testid=open-search-overlay-button]').is_visible(),'survives reload')
        await pg.evaluate("()=>{ mkbOpen(); }"); await pg.wait_for_timeout(500); await pg.locator('[data-testid=mkb-reset]').click(); await pg.wait_for_timeout(300)
        ok(await pg.locator('[data-testid=open-search-overlay-button]').is_visible(),'reset bar')
        ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
