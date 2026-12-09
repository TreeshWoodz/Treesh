import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['savionce-talk-about-me'],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
    await (lt.tap() if mob else lt.click()); await pg.wait_for_timeout(1500)
    print(tag,await pg.evaluate("()=>[...document.querySelectorAll('#np button,#np [role=button]')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().top<200).map(e=>(e.dataset.testid||'')+'|'+(e.dataset.act||'')+'|'+(e.getAttribute('aria-label')||'')).join('\\n')"))
    await pg.screenshot(path=f'shots/lytm_{tag}.jpg',quality=40)
    print('errs',errs); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
