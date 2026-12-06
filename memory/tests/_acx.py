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
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ state.view='settings'; state.settingsTab='appearance'; renderView(); }"); await pg.wait_for_timeout(1200)
        await pg.locator('[data-testid=accent-preview]').scroll_into_view_if_needed(); await pg.wait_for_timeout(400)
        ok(await pg.locator('[data-testid=accent-preview]').count()==1,'live preview')
        await pg.locator('[data-testid=accent-swatch-34d399]').click(); await pg.wait_for_timeout(700)
        ok(await pg.evaluate("()=>state.accent")=='#34d399','signature swatch applies')
        await pg.locator('[data-testid=accent-mood-ff7a45]').click(); await pg.wait_for_timeout(700)
        ok(await pg.evaluate("()=>state.accent")=='#ff7a45' and await pg.locator('[data-testid=accent-current-name]').inner_text()=='Sunset','mood swatch + name')
        await pg.evaluate("()=>{ const s=document.getElementById('acx-h'); s.value=200; s.dispatchEvent(new Event('input',{bubbles:true})); }"); await pg.wait_for_timeout(300)
        a=await pg.evaluate("()=>state.accent"); ok(a!='#ff7a45' and await pg.evaluate("()=>getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim().toLowerCase()")==a,'hue dial changes accent live '+a)
        await pg.evaluate("()=>{ const s=document.getElementById('acx-h'); s.dispatchEvent(new Event('change',{bubbles:true})); }"); await pg.wait_for_timeout(700)
        ok(await pg.locator('[data-testid=accent-recent]').count()==1,'recent colors remembered')
        await pg.locator('[data-testid=accent-shade-0]').click(); await pg.wait_for_timeout(600)
        ok(await pg.evaluate("()=>state.accent")!=a,'shade applies')
        await pg.locator('[data-testid=settings-custom-hex-input]').fill('123abc'); await pg.locator('[data-testid=settings-apply-color-button]').click(); await pg.wait_for_timeout(600)
        ok(await pg.evaluate("()=>state.accent")=='#123abc','hex apply still works')
        b0=await pg.evaluate("()=>state.accent"); await pg.locator('[data-testid=accent-surprise]').click(); await pg.wait_for_timeout(600)
        ok(await pg.evaluate("()=>state.accent")!=b0,'surprise me')
        await pg.locator('[data-testid=accent-signature]').scroll_into_view_if_needed(); await pg.screenshot(path='/tmp/acx_%s.png'%('m' if MOB else 'd'))
        ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
