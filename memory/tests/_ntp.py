import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in [True,False]:
            ctx,pg,errs=await open_ctx(p,b,mob)
            await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.click(); await pg.wait_for_timeout(1200)
            print(mob,'bar text',await pg.evaluate("()=>{ const e=document.getElementById('pfb'); return e?e.innerText.trim():null; }"))
            await pg.locator('[data-testid=notifications-preferences-btn], #pfb [data-testid=topbar-profile-notifications-preferences-btn] >> visible=true').first.click(); await pg.wait_for_timeout(800)
            print(mob,'prefs', await pg.evaluate("()=>[!!document.querySelector('#nt-root [data-testid=notifications-prefs-back]'), [...document.querySelectorAll('#nt-root [data-act=nt-close]')].map(e=>e.className+'|'+(e.offsetWidth>0)+'|'+e.parentElement.className)]"))
            await pg.screenshot(path=f'shots/ntp_{mob}.jpg',quality=40,type='jpeg')
            await pg.locator('[data-testid=notifications-prefs-back]').click(); await pg.wait_for_timeout(600)
            print(mob,'back', await pg.evaluate("()=>[state.ntOpen, !!document.querySelector('#nt-root [data-testid=notifications-close-btn]')]"), errs[:3]); await ctx.close()
asyncio.run(main())
