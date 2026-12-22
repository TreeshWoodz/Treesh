import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      k='m' if mob else 'd'; ctx,pg,errs=await open_ctx(p,b,mob)
      key=await pg.evaluate("albAll().slice().sort((a,b)=>b.songs.length-a.songs.length)[0].key")
      await pg.evaluate("k=>{location.hash='#/album/'+encodeURIComponent(k)}",key); await pg.wait_for_timeout(2500)
      await pg.screenshot(path=f'/tmp/al_{k}.jpg',type='jpeg',quality=45)
      await pg.evaluate("document.querySelector('.albx-pg').scrollTo(0,700)"); await pg.wait_for_timeout(700)
      await pg.screenshot(path=f'/tmp/al2_{k}.jpg',type='jpeg',quality=45)
      await pg.evaluate("history.back()"); await pg.wait_for_timeout(500)
      await pg.evaluate("const s=SONGS.find(x=>Array.isArray(x.lyrics)&&x.lyrics.length>8&&x.lyrics[3]&&x.lyrics[3].t!=null); playSong(s,SONGS); state.npOpen=true; state.showLyrics=true; renderNP()"); await pg.wait_for_timeout(1800)
      await pg.evaluate("state.lyricSelect=true; state.lyricSel=[2,3,4].filter(i=>curSong().lyrics[i]&&curSong().lyrics[i].text); refreshLyricsRegion(); renderNP()"); await pg.wait_for_timeout(1200)
      await pg.screenshot(path=f'/tmp/se_{k}.jpg',type='jpeg',quality=45); print(k,errs[:5])
      print(await pg.evaluate("[...document.querySelectorAll('.lsel-bar button')].map(b=>[b.dataset.act||b.dataset.lsb,b.dataset.testid,b.innerText])"))
      await ctx.close()
    await b.close()
asyncio.run(main())
