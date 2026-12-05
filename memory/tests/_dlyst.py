import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT+";localStorage.setItem('treesh_np_style',JSON.stringify('vinyl'));localStorage.setItem('treesh_dly',JSON.stringify('split'));"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['marq-c-cherry']); state.npOpen=true; state.showLyrics=false; renderNP(); }"); await pg.wait_for_timeout(2000)
    await pg.locator('[data-testid=dnp-lyrics-full]').first.click(); await pg.wait_for_timeout(250); await pg.screenshot(path='/app/memory/tests/_dlyst0.jpg',quality=40); await pg.wait_for_timeout(1500)
    print('dups', await pg.evaluate("()=>{ const m={}; document.querySelectorAll('*').forEach(e=>{ const n=getComputedStyle(e).viewTransitionName; if(n&&n!=='none') m[n]=(m[n]||0)+1; }); return m; }")); print('styled', await pg.locator('[data-testid=dly-styled-cover]').count(), await pg.evaluate("()=>document.querySelector('#np .np9').className.includes('dly')"))
    await pg.screenshot(path='/app/memory/tests/_dlyst.jpg',quality=45)
    await pg.locator('[data-testid=now-playing-lyrics-tab]').first.click(); await pg.wait_for_timeout(1500)
    print('closed', await pg.evaluate("()=>[state.showLyrics, document.querySelector('#np .np9').className.includes(' dly')]"))
    print(errs); await b.close()
asyncio.run(main())
