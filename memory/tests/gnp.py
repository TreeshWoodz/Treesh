import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    print('pill', await pg.evaluate("()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); const a=document.querySelector('.gl-nav-item.is-active'); return p&&[Math.round(p.getBoundingClientRect().top),Math.round(a.getBoundingClientRect().top), getComputedStyle(a).backgroundImage.slice(0,20)]; }"))
    await pg.locator('[data-testid=nav-game]').click(); await pg.wait_for_timeout(200)
    print('mid', await pg.evaluate("()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); const a=document.querySelector('.gl-nav-item.is-active'); return [Math.round(p.getBoundingClientRect().top),Math.round(a.getBoundingClientRect().top)]; }"))
    await pg.screenshot(path='/app/memory/tests/_gnp.jpg',quality=40,clip={'x':0,'y':0,'width':260,'height':340}); await pg.wait_for_timeout(600)
    print('end', await pg.evaluate("()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); const a=document.querySelector('.gl-nav-item.is-active'); return [Math.round(p.getBoundingClientRect().top),Math.round(a.getBoundingClientRect().top)]; }"), errs)
    await b.close()
asyncio.run(main())
