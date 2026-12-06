import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        v0=await pg.evaluate("()=>state.view")
        await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        print('them', await pg.locator('[data-testid=nav-mobile-profile-them]').count(), await pg.evaluate("()=>getComputedStyle(document.querySelector('[data-testid=nav-mobile-profile]')).opacity"))
        await pg.screenshot(path='/tmp/pfn1.png')
        t=await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#mobile-nav [data-testid^=nav-mobile-]')].find(x=>x.dataset.testid!=='nav-mobile-profile'&&x.dataset.testid!==('nav-mobile-'+state.view)); return b&&b.dataset.testid; }")
        await pg.locator(f'[data-testid={t}]').click(); await pg.wait_for_timeout(900)
        print('after tap', t, await pg.evaluate("()=>[!!document.getElementById('sx-root'), state.view]"), v0, await pg.locator('[data-testid=nav-mobile-profile-them]').count(), errs[:2])
        await b.close()
asyncio.run(main())
