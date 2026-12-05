import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT+";localStorage.setItem('treesh_dly',JSON.stringify('focus'));"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ const s=SONG_BY_ID['marq-c-cherry']; playSong(s); state.npOpen=true; state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ const s=curSong(); const l=s.lyrics.find(x=>/Chorus/.test(x.sec||'')); seekTo(l.t+0.5); }"); await pg.wait_for_timeout(2500)
    await pg.screenshot(path='/app/memory/tests/_lyf.jpg',quality=45)
    print(errs); await b.close()
asyncio.run(main())
