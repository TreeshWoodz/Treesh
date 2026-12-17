import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("openImageStudioFree()"); await pg.wait_for_timeout(4000)
    await pg.locator('[data-testid=is-mode-video]').click(); await pg.wait_for_timeout(2500)
    await pg.get_by_text('Create project').click(); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("[...document.querySelectorAll('button[data-testid^=vs-]')].filter(b=>b.offsetWidth&&b.getBoundingClientRect().top<140).map(b=>b.dataset.testid)"))
    for t in ['vs-export-btn']:
      if await pg.locator(f'[data-testid={t}]').count():
        await pg.locator(f'[data-testid={t}]').first.click(); await pg.wait_for_timeout(1300); print('clicked',t); break
    await pg.screenshot(path='/tmp/v0.jpg',type='jpeg',quality=30)
    print(await pg.evaluate("[...document.querySelectorAll('.pm-bd')].map(b=>(b.dataset.testid||'')+':'+b.className.slice(-40))"))
    await ctx.close(); await b.close()
asyncio.run(main())
