import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        sb=pg.locator('[data-testid=sidebar-profile-button]').first
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000); await pg.evaluate("()=>sxClose()"); await pg.wait_for_timeout(1500)
        await sb.dblclick(); await pg.wait_for_timeout(800)
        print('1st dbl', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen, state.pft.length]"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
        print('after esc', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen]"))
        await sb.dblclick(); await pg.wait_for_timeout(800)
        print('2nd dbl', await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen, state.pft.length, !!document.querySelector('[data-testid=pft-close-all]')]"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
        # sidebar clickable while own profile open
        await pg.evaluate("()=>{ if(!state.profileOpen) openProfile(); }"); await pg.wait_for_timeout(2000)
        await pg.locator('[data-testid=nav-library]').first.click(); await pg.wait_for_timeout(1500)
        print('sidebar click during profile', await pg.evaluate("()=>[state.view, !!state.profileOpen]"))
        await pg.evaluate("()=>{ if(!state.profileOpen) openProfile(); }"); await pg.wait_for_timeout(2000)
        await sb.click(); await pg.wait_for_timeout(1500)
        print('sidebar profile btn click while open', await pg.evaluate("()=>[state.view, !!state.profileOpen]"))
        print(errs[:3]); await b.close()
asyncio.run(main())
