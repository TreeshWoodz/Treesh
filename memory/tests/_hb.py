import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""()=>{ const x=document.elementFromPoint(250,105); const ch=[]; let e=x; while(e&&e!==document.body){ ch.push((e.id||e.tagName+'.'+String(e.className).slice(0,40))+':'+Math.round(e.getBoundingClientRect().bottom)); e=e.parentElement; } const bd=document.querySelector('.pm-bd'); return [ch, bd.style.getPropertyValue('--msh-t'), Math.round(document.querySelector('#app header').getBoundingClientRect().bottom)]; }"""))
        await b.close()
asyncio.run(main())
