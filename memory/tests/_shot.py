import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      ctx,pg,errs=await open_ctx(p,b,mob); k='m' if mob else 'd'
      await pg.evaluate("navigate('home')"); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'/tmp/h_{k}.jpg',type='jpeg',quality=40)
      print(await pg.evaluate("[...document.querySelectorAll('#view > *, #view > * > *')].slice(0,30).map(e=>[e.tagName,String(e.className).slice(0,50),e.dataset.testid,e.getBoundingClientRect().height|0])"))
      await pg.evaluate("navigate('games')"); await pg.wait_for_timeout(1200); await pg.screenshot(path=f'/tmp/g_{k}.jpg',type='jpeg',quality=40)
      await ctx.close()
    await b.close()
asyncio.run(main())
