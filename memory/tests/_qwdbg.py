import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("""()=>{ window._ev=[]; window.addEventListener('wheel',e=>{ window._ev.push([Math.round(performance.now()),e.deltaX,e.deltaY,e.deltaMode,e.target.className&&String(e.target.className).slice(0,25),e.defaultPrevented, !!QW]); },true); }""")
        r=await pg.evaluate("()=>{const r=document.querySelector('#queue .queue-panel').getBoundingClientRect(); return [r.left,r.top,r.width]}"); print(r)
        await pg.mouse.move(r[0]+120,r[1]+300)
        for i in range(5): await pg.mouse.wheel(-30,0); await pg.wait_for_timeout(16)
        print(await pg.evaluate("()=>[window._ev, QW&&QW.dx, document.querySelector('#queue .queue-panel').style.transform]"))
        await b.close()
asyncio.run(main())
