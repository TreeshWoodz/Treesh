import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS[0]); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(2000)
    await pg.evaluate("closeNP()"); await pg.wait_for_timeout(1200)
    await pg.evaluate("openProfile()"); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("""(()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [s,r.top|0,r.bottom|0]};return [R('#profile-panel'),R('#mobile-nav'),R('[data-testid=mini-player]'),getComputedStyle(document.documentElement).getPropertyValue('--pfa-b')]})()"""))
    await pg.screenshot(path='/tmp/pf2.jpg',type='jpeg',quality=35)
    await b.close()
asyncio.run(main())
