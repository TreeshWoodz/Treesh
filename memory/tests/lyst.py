import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT+";localStorage.setItem('treesh_dly',JSON.stringify('focus'));"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['marq-c-cherry']); state.npOpen=true; state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>seekTo(curSong().lyrics.find(x=>/Verse 2/.test(x.sec||'')).t+0.5)"); await pg.wait_for_timeout(2000)
    ck('stage shows',await pg.locator('[data-testid=lyrics-stage]').count()==1)
    ck('main left, featured right',await pg.locator('[data-testid=lyrics-stage-left] [data-testid=lyst-artist-marq-c]').count()==1 and await pg.locator('[data-testid=lyrics-stage-right] [data-testid=lyst-artist-chelly-banqz]').count()==1)
    ck('verse 2 singer active, other faded',await pg.locator('[data-testid=lyst-artist-chelly-banqz].is-on').count()==1 and await pg.locator('[data-testid=lyst-artist-marq-c].is-off').count()==1)
    ck('pills hidden in lyrics only',not await pg.locator('#np-performer').is_visible() or await pg.evaluate("()=>getComputedStyle(document.getElementById('np-performer')).display==='none'"))
    await pg.wait_for_timeout(800); await pg.screenshot(path='/app/memory/tests/_lyst1.jpg',quality=45)
    await pg.locator('[data-testid=lyst-tag]').first.click(); await pg.wait_for_timeout(800)
    ck('tag on stage opens song map',await pg.locator('[data-testid=lyt-panel]').count()==1); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>seekTo(curSong().lyrics.find(x=>/Chorus 1/.test(x.sec||'')).t+0.5)"); await pg.wait_for_timeout(1500)
    ck('duet: both active',await pg.locator('.lyst-a.is-on').count()==2)
    await pg.evaluate("()=>dlySet(false)"); await pg.wait_for_timeout(1200)
    ck('side by side: stage gone, pills back',await pg.locator('[data-testid=lyrics-stage]').count()==0 and await pg.locator('#np-performer .perf-swap').count()==1)
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
