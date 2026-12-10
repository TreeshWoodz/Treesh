import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS[0]); setTimeout(()=>{try{closeNP()}catch(e){}},600)"); await pg.wait_for_timeout(2000)
    await pg.evaluate("openProfile()"); await pg.wait_for_timeout(2200)
    print(await pg.evaluate("""(()=>{const n=document.getElementById('mobile-nav');const r=n.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;return [document.elementsFromPoint(x,y).slice(0,5).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,40)), document.querySelectorAll('[data-act=pf-banner-edit]').length, [...document.querySelectorAll('[data-act=pf-banner-edit],[data-act=pf-avatar-edit]')].map(e=>[e.dataset.act,e.offsetWidth,e.getBoundingClientRect().top|0])]})()"""))
    await pg.evaluate("pfBars()"); print(await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--pfa-b')"))
    await pg.evaluate("document.getElementById('profile-scroll').scrollTop=0")
    await pg.locator('[data-act=pf-banner-edit]').first.click(); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/mb2.jpg',type='jpeg',quality=40)
    print(await pg.evaluate("[...document.querySelectorAll('body > *')].filter(e=>e.offsetWidth&&getComputedStyle(e).position=='fixed').map(e=>(e.id||'')+'|'+(e.dataset.testid||'')+'|'+String(e.className).slice(0,50))"))
    print(errs[:5]); await b.close()
asyncio.run(main())
