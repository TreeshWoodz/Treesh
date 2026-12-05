import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); }"); await pg.wait_for_timeout(1200)
        await pg.evaluate("""()=>{ window._fr=[]; const t0=performance.now(); (function f(){ const r=document.querySelector('#np .np9'); if(r){ const b=r.getBoundingClientRect(), s=r.querySelector('.np9-shell'); window._fr.push([Math.round(performance.now()-t0), [b.left|0,b.top|0,b.width|0,b.height|0].join(','), getComputedStyle(r).transform.slice(0,60), r.className.slice(0,80), s?[s.getBoundingClientRect().left|0,s.getBoundingClientRect().width|0].join(','):'']); } if(performance.now()-t0<1200) requestAnimationFrame(f); })(); }""")
        await pg.locator('[data-testid="mini-player-open"], [data-testid="mini-player"]').first.click()
        await pg.wait_for_timeout(1400)
        for f in (await pg.evaluate("()=>window._fr"))[::3]: print(f)
        await b.close()
asyncio.run(main())
