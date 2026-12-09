import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>{ const t=document.elementFromPoint(340,45); const b=t&&t.closest('button'); return b&&b.outerHTML.slice(0,300); }"))
        await pg.mouse.click(340,45); await pg.wait_for_timeout(1000); print('own menu',json.dumps(await measure(pg))[:700]); await pg.screenshot(path='/tmp/t43f_ownmenu_m.jpg',quality=40,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        print('after esc', await measure(pg), await pg.evaluate("()=>!!document.querySelector('#profile-panel')&&document.querySelector('#profile-panel').getClientRects().length"))
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        await pg.mouse.click(340,45); await pg.wait_for_timeout(1000); print('other menu',json.dumps(await measure(pg))[:700]); await pg.screenshot(path='/tmp/t43f_othermenu_m.jpg',quality=40,type='jpeg')
        print(errs)
asyncio.run(main())
