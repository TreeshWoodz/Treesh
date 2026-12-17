import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS.find(s=>(s.lyrics||[]).filter(l=>l.text&&!l.secOnly).length>6),SONGS); state.npOpen=true; state.showLyrics=true; renderNP()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("state.lyricSelect=true; state.lyricSel=[]; refreshLyricsRegion()"); await pg.wait_for_timeout(900)
    print(await pg.evaluate("(()=>{const f=document.getElementById('lsb-float').getBoundingClientRect(); const l=document.querySelector('[data-testid=lyric-sel-0]'); const r=l&&l.getBoundingClientRect(); const sc=l&&l.closest('[class~=pb-24]'); return [f.top|0,f.bottom|0, r&&r.top|0, sc&&getComputedStyle(sc).paddingTop, sc&&sc.scrollTop]})()"))
    await pg.screenshot(path='/tmp/lsb3.jpg',type='jpeg',quality=30); await b.close()
asyncio.run(main())
