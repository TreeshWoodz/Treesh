import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#np [data-testid=\"now-playing-queue-button\"]')].map(e=>[e.dataset.act,e.getClientRects().length,e.outerHTML.slice(0,160)])"))
        await pg.locator('#np [data-testid="now-playing-queue-button"]').first.click(); await pg.wait_for_timeout(1300)
        print(await pg.evaluate("()=>[state.queueOpen, !!document.querySelector('#queue .queue-panel'), document.querySelector('#queue').className]"), errs)
        await b.close()
asyncio.run(main())
