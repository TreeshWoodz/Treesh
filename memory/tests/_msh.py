import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("openImageStudioFree()"); await pg.wait_for_timeout(6000)
    await pg.locator('[data-testid=is-new-blank]').click(); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("document.elementsFromPoint(195,300).slice(0,12).map(e=>e.tagName+'#'+e.id+'['+(e.dataset.testid||'')+']')"))
    print(await pg.evaluate("[...document.querySelectorAll('button[data-testid]')].filter(b=>b.offsetWidth&&!/song-card/.test(b.dataset.testid)&&b.closest('[data-testid]')&&b.getBoundingClientRect().top<120).map(b=>b.dataset.testid+':'+(b.getAttribute('aria-label')||b.textContent.trim().slice(0,15)))"))
    await pg.screenshot(path='/tmp/pc.jpg',type='jpeg',quality=30)
    await b.close()
asyncio.run(main())
