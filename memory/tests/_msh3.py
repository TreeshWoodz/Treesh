import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("navigate('instrum')"); await pg.wait_for_timeout(3500)
    await pg.locator('[data-testid=ix-launch-new]').click(); await pg.wait_for_timeout(800)
    if await pg.locator('[data-testid=ix-launch-new-confirm]').count(): await pg.locator('[data-testid=ix-launch-new-confirm]').click()
    await pg.wait_for_timeout(1500)
    await pg.locator('[data-testid=instrum-file-menu]').click(); await pg.wait_for_timeout(900)
    await pg.screenshot(path='/tmp/i1.jpg',type='jpeg',quality=30)
    await pg.locator('[data-testid=ifile-i-save-as]').click(); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/i2.jpg',type='jpeg',quality=30)
    print(await pg.evaluate("[...document.querySelectorAll('.pm-bd')].map(b=>(b.dataset.testid||'')+':'+b.className.slice(-40)+':'+getComputedStyle(b).backgroundColor)"))
    print(await pg.evaluate("(()=>{const bd=document.querySelector('.pm-bd');const r=bd.getBoundingClientRect();return document.elementsFromPoint(195,r.top+Math.max(40,r.height*.4)).filter(e=>!bd.contains(e)).slice(0,4).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,40))})()"))
    await ctx.close(); await b.close()
asyncio.run(main())
