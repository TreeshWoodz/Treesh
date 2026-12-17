import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    await pg.set_viewport_size({'width':1440,'height':900})
    await pg.evaluate("playSong(SONGS[0],SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(1800)
    await pg.locator('[data-testid=np-fullscreen-toggle]').first.click(); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/fs1.jpg',type='jpeg',quality=35)
    print(await pg.evaluate("[...document.querySelectorAll('header, .topbar-surface')].filter(e=>e.offsetWidth).map(e=>e.tagName+'.'+String(e.className).slice(0,50)+'|'+getComputedStyle(e).visibility+'|'+getComputedStyle(e).opacity)"))
    await pg.locator('[data-testid=np-fullscreen-toggle]').first.click(); await pg.wait_for_timeout(1200)
    await pg.screenshot(path='/tmp/fs2.jpg',type='jpeg',quality=35)
    await pg.locator('[data-testid=dnp-lyrics-full]').click(); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/fs3.jpg',type='jpeg',quality=35)
    print(await pg.evaluate("[document.documentElement.className, document.querySelector('[data-np-root]').className]"))
    print(await pg.evaluate("[...document.querySelectorAll('header, .topbar-surface')].filter(e=>e.offsetWidth).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+'|'+getComputedStyle(e).visibility+'|'+getComputedStyle(e).opacity)"))
    await pg.set_viewport_size({'width':1280,'height':720}); await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/fs4.jpg',type='jpeg',quality=35)
    print(await pg.evaluate("[...document.querySelectorAll('header, .topbar-surface')].filter(e=>e.offsetWidth).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+'|'+getComputedStyle(e).visibility+'|'+getComputedStyle(e).opacity)"))
    print(await pg.evaluate("document.elementsFromPoint(640,40).slice(0,6).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,50)+'['+(e.dataset.testid||'')+']z'+getComputedStyle(e).zIndex)"))
    print(await pg.evaluate("[...document.querySelectorAll('.np-wm')].map(e=>[e.offsetWidth,getComputedStyle(e).opacity,getComputedStyle(e).display])"))
    await b.close()
asyncio.run(main())
