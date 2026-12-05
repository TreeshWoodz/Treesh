import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required']); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ const s=SONGS.find(x=>!(x.lyrics||[]).some(l=>l&&l.text)&&!x._user)||SONGS[0]; playSong(s,SONGS.filter(x=>!x._user)); state.npOpen=true; state.showLyrics=false; renderNP(); }"); await pg.wait_for_timeout(2000)
    ck('controls hidden at top',not await pg.locator('[data-testid=dnp-mini-controls]').is_visible())
    await pg.mouse.move(700,500); await pg.mouse.wheel(0,900); await pg.wait_for_timeout(1000)
    ck('controls visible after scrolling',await pg.locator('[data-testid=dnp-mini-controls]').is_visible())
    p0=await pg.evaluate("()=>state.isPlaying"); await pg.locator('[data-testid=dnp-mini-toggle]').click(); await pg.wait_for_timeout(600)
    ck('play/pause works',await pg.evaluate("()=>state.isPlaying")!=p0)
    i0=await pg.evaluate("()=>curSong().id"); await pg.locator('[data-testid=dnp-mini-next]').click(); await pg.wait_for_timeout(900)
    ck('next works',await pg.evaluate("()=>curSong().id")!=i0)
    await pg.screenshot(path='/app/memory/tests/_dctl.jpg',quality=45, clip={'x':0,'y':0,'width':1440,'height':140})
    f=pg.locator('[data-testid=dnp-find-lyrics]')
    if await f.count(): ck('find lyrics icon sized + new icon',await pg.evaluate("()=>{ const s=document.querySelector('[data-testid=dnp-find-lyrics] svg'); return s.getBoundingClientRect().width<=17 && s.classList.contains('lucide-text-search'); }"))
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
