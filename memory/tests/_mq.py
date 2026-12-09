import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ const s=SONGS.slice().sort((a,b)=>b.title.length-a.title.length)[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1800)
    g=lambda: pg.evaluate("()=>{ const h=document.querySelector('#np [data-testid=np-title]'); const t=h.querySelector('.npmq-t'); return [h.className, h.dataset.mqT, t&&getComputedStyle(t).transform, h.getBoundingClientRect().height]; }")
    print(tag,await g()); await pg.wait_for_timeout(2500); print(tag,await g())
    await pg.screenshot(path=f'shots/mq_{tag}.jpg',quality=40)
    t=pg.locator('#np [data-testid=np-title]').first; await (t.tap() if mob else t.click()); await pg.wait_for_timeout(600); print(tag,'tap',await g())
    await pg.screenshot(path=f'shots/mq_{tag}2.jpg',quality=40)
    print(tag,'errs',errs[:3]); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
