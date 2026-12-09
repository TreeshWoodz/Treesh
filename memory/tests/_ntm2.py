import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.tap(); await pg.wait_for_timeout(1300)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#pfb button')].filter(b=>b.offsetWidth).map(b=>b.dataset.testid)"))
        await pg.screenshot(path='shots/ntm3.jpg',quality=40,type='jpeg')
        await pg.locator('#pfb [data-testid=topbar-profile-notifications-more-btn]').tap(); await pg.wait_for_timeout(700)
        print('menu', await pg.evaluate("()=>{ const m=document.querySelector('[data-testid=notifications-more-menu]'); return m&&m.getBoundingClientRect().toJSON(); }"))
        await pg.screenshot(path='shots/ntm4.jpg',quality=40,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.locator('#pfb [data-testid=topbar-profile-notifications-preferences-btn]').tap(); await pg.wait_for_timeout(700)
        print('prefs', await pg.evaluate("()=>[state.ntOpen, !!document.querySelector('#nt-root .nt-prefs'), [...document.querySelectorAll('#pfb button')].filter(b=>b.offsetWidth).length]"))
        await pg.locator('[data-testid=notifications-close-btn]').tap(); await pg.wait_for_timeout(500)
        await pg.locator('[data-testid=notifications-close-btn]').tap() if await pg.evaluate("()=>state.ntOpen") else None
        await pg.wait_for_timeout(700)
        print('closed', await pg.evaluate("()=>[state.ntOpen, !!document.getElementById('pfb'), [...document.querySelectorAll('header .topbar-surface > button')].filter(b=>b.offsetWidth).length]"))
        print('ERRS',errs[:4])
asyncio.run(main())
