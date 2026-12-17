import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("openImageStudioFree()"); await pg.wait_for_timeout(4000)
    await pg.locator('[data-testid=is-new-blank]').click(); await pg.wait_for_timeout(2500)
    await pg.locator('[data-testid=cover-studio-apply]').click(); await pg.wait_for_timeout(1500)
    print('pc', await pg.evaluate("[...document.querySelectorAll('.pm-bd')].map(b=>(b.dataset.testid||'')+':'+b.className.includes('msh-solid'))"))
    await pg.screenshot(path='/tmp/m1.jpg',type='jpeg',quality=30)
    await pg.evaluate("closeModal&&closeModal(); closeModal2&&closeModal2()"); await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('[data-testid=cover-studio-cancel]')&&document.querySelector('[data-testid=cover-studio-cancel]').click()"); await pg.wait_for_timeout(1200)
    await pg.evaluate("closeModal&&closeModal()"); await pg.evaluate("navigate('instrum')"); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("[...document.querySelectorAll('button[data-testid]')].filter(b=>b.offsetWidth&&/menu|file|save/i.test(b.dataset.testid)&&!/song-card/.test(b.dataset.testid)).map(b=>b.dataset.testid)"))
    await ctx.close(); await b.close()
asyncio.run(main())
