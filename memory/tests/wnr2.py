import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    print('before signin', await pg.locator('[data-testid=whats-new-replay]').count())
    await pg.evaluate("()=>{ state.sbUser={id:'u1',created_at:new Date().toISOString()}; }"); await pg.wait_for_timeout(2500)
    print('after signin', await pg.locator('[data-testid=whats-new-replay]').count(), await pg.evaluate("()=>[state._wnBuilt.findIndex(x=>x&&x.kind==='replay'), state.wnIndex]"), errs)
    await pg.evaluate("()=>{ state.sbUser=null; }"); await pg.wait_for_timeout(2500)
    print('after signout', await pg.locator('[data-testid=whats-new-replay]').count())
    await pg.evaluate("()=>{ state.sbUser={id:'u2',created_at:new Date().toISOString()}; }"); await pg.wait_for_timeout(2500)
    print('re-signin', await pg.locator('[data-testid=whats-new-replay]').count(), errs)
    await b.close()
asyncio.run(main())
