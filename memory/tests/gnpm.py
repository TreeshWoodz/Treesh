import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    J="()=>{ const p=document.querySelector('#mobile-nav .gnp-pill'); const a=document.querySelector('#mobile-nav .gl-bnav-item.is-active'); return p&&a?[Math.round(p.getBoundingClientRect().left),Math.round(a.getBoundingClientRect().left)]:[!!p,!!a]; }"
    print('start', await pg.evaluate(J))
    await pg.locator('[data-testid=nav-mobile-game]').tap(); xs=[]
    for i in range(8): xs.append((await pg.evaluate(J))[0]); await pg.wait_for_timeout(60)
    print('frames', xs, 'end', await pg.evaluate(J), errs)
    await b.close()
asyncio.run(main())
