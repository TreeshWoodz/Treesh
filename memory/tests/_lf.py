import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in [True,False]:
            ctx,pg,errs=await open_ctx(p,b,mob)
            await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1200)
            await pg.locator('[data-testid=studios-open-lyric] >> visible=true').first.click(); await pg.wait_for_timeout(1300)
            await pg.screenshot(path=f'shots/lf_{"m" if mob else "d"}.jpg',quality=40,type='jpeg')
            await pg.locator('[data-testid=ls-tab-need]').click(); await pg.wait_for_timeout(400)
            await pg.locator('#ls-pick-search').fill('a'); await pg.wait_for_timeout(400)
            n=await pg.evaluate("()=>document.querySelectorAll('#ls-pick-list [data-act=ls-pick]').length")
            await pg.locator('#ls-pick-list [data-act=ls-pick]').first.click(); await pg.wait_for_timeout(1500)
            print(mob,n,await pg.evaluate("()=>[!!(state.ls&&state.ls.open||document.querySelector('#ls > *')), state.ls&&state.ls.title]"), errs[:3])
            await ctx.close()
asyncio.run(main())
