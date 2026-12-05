import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT, GEO
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['savionce-talk-about-me'],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    tap=(lambda l: l.tap()) if mob else (lambda l: l.click())
    lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
    await tap(lt); await pg.wait_for_timeout(1500)
    print(tag,'lyrics on',await pg.evaluate("()=>state.showLyrics"))
    # close lyrics: same button or a lyrics close
    cands=await pg.evaluate("()=>[...document.querySelectorAll('#np [data-act=\"toggle-lyrics\"]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.testid||e.className.slice(0,40))")
    print('toggle cands',cands)
    await pg.evaluate("()=>{ const e=[...document.querySelectorAll('#np [data-act=\"toggle-lyrics\"]')].filter(e=>e.getClientRects().length)[0]; e.click(); }"); await pg.wait_for_timeout(1500)
    print(tag,'lyrics off',await pg.evaluate("()=>state.showLyrics"))
    if mob: await pg.locator('#np [data-testid="now-playing-queue-button"]').first.tap()
    else: await pg.evaluate("()=>{ state.queueOpen=true; renderQueue(); }")
    await pg.wait_for_timeout(1500)
    g=await pg.evaluate(GEO); print(tag,'queue',json.dumps({k:g[k] for k in ('qcls','open','bodyT','bodyO','body','panel')}))
    print(await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'), b=r.querySelector('.np9-body'); return [r.className, b.className, b.getAttribute('style'), getComputedStyle(b).transition.slice(0,120), document.getAnimations().filter(a=>a.effect&&a.effect.target&&(a.effect.target===b||b.contains(a.effect.target))).map(a=>[a.animationName||a.transitionProperty, a.playState, a.effect.target.className.slice(0,30)]).slice(0,8)]; }"))
    await pg.screenshot(path=f'/app/memory/tests/_lyq_{tag}.jpg',quality=40)
    print('errs',errs); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
