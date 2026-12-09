import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>tcOpen()"); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/m4a.png'); await pg.wait_for_timeout(1000); await pg.screenshot(path='/tmp/m4b.png')
        print('on', await pg.evaluate("()=>[document.documentElement.classList.contains('msh-on'), getComputedStyle(document.getElementById('view')).opacity, !!document.getElementById('modal').closest('#view')]"))
        cdp=await ctx.new_cdp_session(pg)
        for typ,x in [('touchStart',60),('touchMove',100),('touchMove',170)]:
          await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':450}]}); await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(100); print('mid', await pg.evaluate("()=>[getComputedStyle(document.documentElement).getPropertyValue('--msh-p'), getComputedStyle(document.getElementById('view')).opacity]")); await pg.screenshot(path='/tmp/m4c.png')
        for typ,x in [('touchMove',260),('touchEnd',260)]:
          await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[] if typ=='touchEnd' else [{'x':x,'y':450}]}); await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(900)
        print('closed', await pg.evaluate("()=>[!document.querySelector('.pm-panel'), document.documentElement.classList.contains('msh-on'), getComputedStyle(document.getElementById('view')).opacity, getComputedStyle(document.getElementById('view')).transform]"), errs[:2])
        await pg.evaluate("()=>openImageStudioFree()"); await pg.wait_for_timeout(500); await pg.locator('[data-testid=popup-close]').click(); await pg.wait_for_timeout(900)
        print('back btn', await pg.evaluate("()=>[!document.querySelector('.pm-panel'), document.documentElement.classList.contains('msh-on')]"))
        await b.close()
asyncio.run(main())
