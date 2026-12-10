import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS[0]); setTimeout(()=>{try{closeNP()}catch(e){}},600)"); await pg.wait_for_timeout(2000)
    await pg.evaluate("openProfile()"); await pg.wait_for_timeout(2200)
    print(await pg.evaluate("""(()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [s,Math.round(r.top),Math.round(r.bottom),getComputedStyle(e).display]};return [R('#profile-panel'),R('#mobile-nav'),R('[data-testid=mini-player]'),R('#mini'),innerHeight,getComputedStyle(document.documentElement).getPropertyValue('--pfa-b')]})()"""))
    await pg.screenshot(path='/tmp/mb1.jpg',type='jpeg',quality=40)
    await pg.evaluate("document.querySelector('[data-act=pf-banner-edit]')&&document.querySelector('[data-act=pf-banner-edit]').click()"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/mb2.jpg',type='jpeg',quality=40)
    print(await pg.evaluate("[...document.querySelectorAll('[role=dialog],.pm-bd,.modal')].filter(e=>e.offsetWidth).map(e=>(e.id||'')+'|'+(e.dataset.testid||'')+'|'+e.className.slice(0,60))"))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
    await pg.evaluate("document.querySelector('[data-act=pf-avatar-edit]')&&document.querySelector('[data-act=pf-avatar-edit]').click()"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/mb3.jpg',type='jpeg',quality=40)
    await pg.evaluate("ntcOpen()"); await pg.wait_for_timeout(1200); await pg.screenshot(path='/tmp/mb4.jpg',type='jpeg',quality=40,clip={'x':0,'y':0,'width':390,'height':120})
    print(errs[:5]); await b.close()
asyncio.run(main())
