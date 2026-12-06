import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>window.scrollTo(0,900)"); await pg.wait_for_timeout(500)
        H="()=>{ const h=document.querySelector('#app .gl-main > header').getBoundingClientRect(); const p=document.querySelector('.pm-panel'); return [Math.round(h.top),Math.round(h.bottom), p?Math.round(p.getBoundingClientRect().top):null, window.scrollY, getComputedStyle(document.getElementById('view')).opacity]; }"
        print('before', await pg.evaluate(H))
        await pg.evaluate("()=>document.querySelector('[data-testid=topbar-markup-button]')&&0"); 
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(1200); print('open', await pg.evaluate(H))
        await pg.evaluate("()=>{ document.querySelector('.msh-scroll').scrollTop=400; window.scrollBy(0,300); }"); await pg.wait_for_timeout(500); print('scrolled', await pg.evaluate(H))
        await pg.screenshot(path='/tmp/m6.png')
        await pg.locator('[data-testid=popup-close]').click(); await pg.wait_for_timeout(900); print('closed', await pg.evaluate(H), errs[:2])
        await b.close()
asyncio.run(main())
