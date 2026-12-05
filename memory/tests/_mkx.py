import asyncio, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
MOB = len(sys.argv) > 1 and sys.argv[1] == 'm'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append('console:'+m.text))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    sfx='m' if MOB else 'd'
    await pg.evaluate("()=>{ navigate('library'); }"); await pg.wait_for_timeout(800)
    print('fab', await pg.locator('[data-testid=magic-markup-fab]').count()); await pg.evaluate('()=>mkStart()'); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'/tmp/mk_{sfx}1.png')
    blocks=await pg.evaluate("()=>[...document.querySelectorAll('#view .mk-block')].map(b=>[b.dataset.mkId,b.className,Math.round(b.getBoundingClientRect().height)])")
    print('blocks',blocks[:12])
    # click first block
    first=pg.locator('#view .mk-block').nth(1)
    await first.click(); await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'/tmp/mk_{sfx}2.png')
    print('sel', await pg.evaluate("()=>[state.mkSel, state.mkSheet, !!document.querySelector('.mk-sel')]"))
    for btn in ['mk-add-button','mk-theme-button','mk-layers-button','mk-pages-button']:
      try:
        await pg.locator(f'[data-testid={btn}]').first.click(timeout=3000); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'/tmp/mk_{sfx}_{btn}.png')
        print(btn, await pg.evaluate("()=>state.mkSheet"))
      except Exception as e: print('ERR',btn,str(e)[:200])
    print('errs',errs[:8])
    await b.close()
asyncio.run(main())
