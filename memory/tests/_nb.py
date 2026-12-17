import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("const s=SONGS.find(x=>Array.isArray(x.lyrics)&&x.lyrics.length>8&&x.lyrics[3]&&x.lyrics[3].t!=null)||SONGS[2]; playSong(s,SONGS); state.npOpen=true; state.showLyrics=true; renderNP()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("LS.set('treesh_lyt','note'); document.documentElement.setAttribute('data-lyt','note'); try{state.lyricTheme='note'}catch(e){} renderNP()"); await pg.wait_for_timeout(1000); await pg.evaluate("(()=>{const s=curSong(); const l=(s.lyrics||[]).find(x=>x&&x.t>5); audio.currentTime=(l?l.t:30)+0.6})()"); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("(()=>{const e=document.querySelector('#np-lyrics [data-line-wrap].lyt-act .np-line'); const L=document.querySelector('#np-lyrics'); if(!e) return [L&&L.dataset.lyt]; const c=getComputedStyle(e); return [L.dataset.lyt,c.color,c.backgroundImage.slice(0,70),c.backgroundSize,c.textDecorationLine]})()"))
    print(await pg.evaluate("[state.currentSongId, (document.querySelector('#np-lyrics [data-line-wrap]')||{}).className, document.querySelectorAll('#np-lyrics [data-line-wrap]').length, audio&&audio.currentTime]"))
    await pg.screenshot(path='/tmp/nb.jpg',type='jpeg',quality=40); await b.close()
asyncio.run(main())
