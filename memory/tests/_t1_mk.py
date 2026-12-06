import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: markup coach tip visibility while More menu open (mobile)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        await pg.locator('[data-testid=topbar-markup-button]').click(); await pg.wait_for_timeout(1500)
        Q="()=>[...document.querySelectorAll('[data-testid=mk-coach], [data-testid=mk-coach-close]')].map(c=>{const r=c.getBoundingClientRect(); const cs=getComputedStyle(c); return [Math.round(r.top),Math.round(r.left),Math.round(r.width),Math.round(r.height),cs.opacity,cs.display,cs.visibility,c.innerText.slice(0,60)]})"
        print('before', await pg.evaluate(Q)); await pg.screenshot(path='/tmp/t1m_mkc0.jpg', quality=40)
        await pg.locator('[data-testid=mk-more-button]').click(); await pg.wait_for_timeout(900)
        print('open', await pg.evaluate(Q)); await pg.screenshot(path='/tmp/t1m_mkc1.jpg', quality=40)
        await b.close()
asyncio.run(main())
