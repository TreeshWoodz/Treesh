import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){} openVideoStudio(vsNew('9:16'))}"); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("()=>[innerWidth, document.documentElement.clientWidth, visualViewport.width, Math.round(document.getElementById('vs-root').getBoundingClientRect().width), [...document.querySelectorAll('#vs-root *')].filter(e=>e.getBoundingClientRect().right>390&&!e.closest('.vs-scroll,.vs-tlbar,#vs-pool,.vs-left')).slice(0,8).map(e=>(e.id||String(e.className).slice(0,30))+':'+Math.round(e.getBoundingClientRect().width))]"))
        await b.close()
asyncio.run(main())
