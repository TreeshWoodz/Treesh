import asyncio,sys; sys.path.insert(0,'.')
from _t43h import open_ctx, EXE
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("state.profile.nickname='PrettyBoyQuenTheGreatest';openProfile()"); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("""(()=>{const e=document.querySelector('#profile [data-testid=settings-profile-name]');const t=document.querySelector('[data-testid=topbar-profile-name]');return [e&&getComputedStyle(e).zoom,e&&e.scrollWidth,e&&e.clientWidth,t&&getComputedStyle(t).zoom]})()"""))
    await pg.evaluate("closeProfile&&closeProfile()"); await pg.wait_for_timeout(800)
    await pg.evaluate("ntcOpen()"); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("[...document.querySelectorAll('#pfb .pfb-l button, .pfb-l button')].map(b=>b.getAttribute('aria-label'))"), await pg.evaluate("[...document.querySelectorAll('[data-act=pfb-menu]')].map(b=>b.getAttribute('aria-label'))"))
    await b.close()
asyncio.run(main())
