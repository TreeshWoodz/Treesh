import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3000); await pg.evaluate("()=>{ state.profile.birthday='1990-02-01'; zhOpen(); }"); await pg.wait_for_timeout(1200)
    print(await pg.evaluate("()=>[getComputedStyle(document.querySelector('[data-testid=zodiac-hub]')).getPropertyValue('--zc'), !!document.querySelector('[data-testid=zh-color-toggle]')]"))
    await pg.screenshot(path='/tmp/zh1.png')
    await pg.locator('[data-testid=zh-color-toggle]').click(); await pg.wait_for_timeout(600)
    print(await pg.evaluate("()=>getComputedStyle(document.querySelector('[data-testid=zodiac-hub]')).getPropertyValue('--zc')"), errs[:2])
    await b.close()
asyncio.run(main())
