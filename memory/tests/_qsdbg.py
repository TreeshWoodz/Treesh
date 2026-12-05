import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.locator('[data-testid="now-playing-queue-button"]').first.tap(); await pg.wait_for_timeout(1300)
        await pg.evaluate("""()=>{ window._ev=[]; ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove'].forEach(t=>window.addEventListener(t,e=>{ window._ev.push(t+':'+(e.target.className&&e.target.className.baseVal===undefined?String(e.target.className).slice(0,30):e.target.tagName)+':'+Math.round(e.clientX||0)+':'+(typeof QS!=='undefined'&&QS?('qs'+(QS.on?'on':'')):'-')); },true)); }""")
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':100,'y':520}]})
        for i in range(1,6):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':100+25*i,'y':522}]}); await pg.wait_for_timeout(16)
        ev=await pg.evaluate("()=>window._ev"); print('\n'.join(ev))
        print(await pg.evaluate("()=>{ const p=document.querySelector('#queue .queue-panel'); const e=document.elementFromPoint(100,520); return [getComputedStyle(p).touchAction, e&&e.className, typeof QS, QS&&JSON.stringify({on:QS.on,dx:QS.dx})]; }"))
        await b.close()
asyncio.run(main())
