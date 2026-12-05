import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.locator('[data-testid=sidebar-profile-button]').click(); await pg.wait_for_timeout(90)
    r=await pg.evaluate("()=>{ const p=document.getElementById('profile-panel').getBoundingClientRect(); return [Math.round(p.left),Math.round(p.top),Math.round(p.width)]; }"); print('early', r)
    await pg.screenshot(path='/app/memory/tests/_pfo1.jpg',quality=35); await pg.wait_for_timeout(900)
    print('open', await pg.evaluate("()=>{ const p=document.getElementById('profile-panel').getBoundingClientRect(); return [Math.round(p.left),Math.round(p.top),Math.round(p.width), state.profileOpen]; }"))
    await pg.evaluate("()=>closeProfile()"); await pg.wait_for_timeout(150); await pg.screenshot(path='/app/memory/tests/_pfo2.jpg',quality=35); await pg.wait_for_timeout(600)
    print('closed', await pg.evaluate("()=>state.profileOpen"), errs)
    await pg.locator('[data-testid=sidebar-profile-button]').click(); await pg.wait_for_timeout(900); print('reopen', await pg.evaluate("()=>[state.profileOpen, Math.round(document.getElementById('profile-panel').getBoundingClientRect().width)]"))
    await b.close()
asyncio.run(main())
