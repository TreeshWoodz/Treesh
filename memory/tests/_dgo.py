import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1800)
        await pg.evaluate("""()=>{ window._s=[]; const t0=performance.now(); (function f(){ const b=dnpBody(), s=document.querySelector('[data-testid=dnp-sec-lyrics]'); window._s.push([Math.round(performance.now()-t0),Math.round(b.scrollTop),s.offsetTop,b.scrollHeight-b.clientHeight]); if(performance.now()-t0<1800) requestAnimationFrame(f); })(); dnpGo('lyrics'); }""")
        await pg.wait_for_timeout(2000); s=await pg.evaluate("()=>window._s"); print(s[::max(1,len(s)//10)], s[-1])
        await b.close()
asyncio.run(main())
