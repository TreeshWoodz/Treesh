import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.locator('[data-testid=topbar-markup-button]').first.click(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-testid=mk-more-button]').click(); await pg.wait_for_timeout(700)
        print(await pg.evaluate("""()=>[...document.querySelectorAll('#mk-toolbar .mk-tb-pop > *')].map(e=>{ const sp=[...e.querySelectorAll('span,b')].find(x=>x.textContent.trim()); const cs=sp?getComputedStyle(sp):null; return [e.dataset.testid, e.textContent.trim().slice(0,20), sp?[cs.display,cs.color,cs.opacity,cs.fontSize,cs.width,sp.className]:null, getComputedStyle(e).backgroundColor, getComputedStyle(e).color]; })"""))
        print(await pg.evaluate("()=>{ const x=document.elementFromPoint(150,160); const tb=document.getElementById('mk-toolbar'); let e=x, ch=[]; while(e&&e!==document.body){ const cs=getComputedStyle(e); if(cs.zIndex!=='auto') ch.push((e.id||e.className.toString().slice(0,30))+':'+cs.zIndex+':'+cs.position); e=e.parentElement; } return [x.className.toString().slice(0,60), ch, getComputedStyle(tb).zIndex, getComputedStyle(tb).position]; }")); await pg.screenshot(path='/tmp/mkm.png'); await b.close()
asyncio.run(main())
