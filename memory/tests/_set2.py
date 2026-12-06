import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp in [p.devices['iPhone 13'],{'viewport':{'width':1366,'height':800}}]:
            ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){} navigate('settings')}"); await pg.wait_for_timeout(1500)
            r=await pg.evaluate("""()=>{ const s=document.querySelector('[data-testid=settings-search]').getBoundingClientRect(), t=document.querySelector('[data-testid=settings-tabs]'), tb=t.getBoundingClientRect(); const c=t.nextElementSibling; let cb=null; let e=t.nextElementSibling; while(e&&!e.offsetHeight) e=e.nextElementSibling; cb=e&&e.getBoundingClientRect(); return {gapAbove:Math.round(tb.top-s.bottom), gapBelow:cb?Math.round(cb.top-tb.bottom):null, bg:getComputedStyle(t).backgroundColor, mt:getComputedStyle(t).marginTop, mb:getComputedStyle(t).marginBottom, next:e&&e.className.slice(0,80), surface:document.body.innerText.includes('Surface colors')}; }""")
            print(r, errs[:2]); await pg.screenshot(path='/tmp/set_%d.png'%vp.get('viewport',{}).get('width',0)); await ctx.close()
        await b.close()
asyncio.run(main())
