import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        sb=pg.locator('[data-testid=sidebar-profile-button]').first
        bb=await sb.bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.wait_for_timeout(3300); await pg.mouse.up(); await pg.wait_for_timeout(600)
        print('hold', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen]"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
        await sb.dblclick(); await pg.wait_for_timeout(800)
        print('dbl after hold', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen]"))
        await pg.wait_for_timeout(1500)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
        print('esc', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen]"))
        await sb.dblclick(); await pg.wait_for_timeout(800)
        print('dbl again', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen]"))
        await b.close()
asyncio.run(main())
