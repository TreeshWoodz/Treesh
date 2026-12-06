import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1400,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4000)
        print(await pg.evaluate("""()=>({top:[...document.querySelectorAll('header .topbar-surface > *, header .topbar-surface button')].map(e=>e.tagName+'.'+(e.dataset.testid||e.id||e.className.toString().slice(0,30))), side:[...document.querySelectorAll('aside.nav-glass > *')].map(e=>e.tagName+'.'+(e.dataset.testid||e.className.toString().slice(0,40))), sideItem:(document.querySelector('aside.nav-glass [data-testid^=nav-]')||{}).outerHTML?.slice(0,300), mob:(document.querySelector('#mobile-nav .gl-bnav-item')||{}).outerHTML?.slice(0,400)})"""))
        await b.close()
asyncio.run(main())
