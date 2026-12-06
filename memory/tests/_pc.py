import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
        btns=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-act],#view [data-testid]')].map(e=>(e.dataset.act||'')+'|'+(e.dataset.testid||'')).filter(x=>/photo|cap|image|studio/i.test(x)).slice(0,15)"); print(btns)
        el=pg.locator('#view [data-testid*=photocap], #view [data-act*=image-studio], #view [data-testid*=image-studio]').first
        print('count', await el.count())
        await el.click(); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/pc1.png'); await pg.wait_for_timeout(900); await pg.screenshot(path='/tmp/pc2.png')
        print(await pg.evaluate("()=>[document.documentElement.className.includes('msh-on'), getComputedStyle(document.getElementById('view')).opacity, getComputedStyle(document.getElementById('view')).transform, document.querySelector('.pm-bd')?.parentElement?.id, !!document.querySelector('.pm-panel.msh')]"))
        print(errs[:3]); await b.close()
asyncio.run(main())
