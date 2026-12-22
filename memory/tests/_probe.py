import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    print(await pg.evaluate("(()=>{const s=SONGS.find(x=>x.album); return [albAll().map(a=>[a.key,a.songs.length,a.artistIds.length]), Object.keys(s), JSON.stringify({...s,lyrics:0}).slice(0,1200), SONGS.filter(x=>+x.duration).length, SONGS.length, Object.keys(ARTISTS[0]), (ARTISTS[0].bio||'').slice(0,100), ARTISTS.filter(a=>a.bio).length, ARTISTS.length]})()"))
    print(await pg.evaluate("[typeof shareUrl, typeof toggleLike, typeof isLiked, typeof openShare, typeof addToQueue, typeof queueAdd, typeof fmt, typeof SONG_DUR]"))
    await pg.evaluate("const s=SONGS.find(x=>Array.isArray(x.lyrics)&&x.lyrics.length>8&&x.lyrics[3]&&x.lyrics[3].t!=null); playSong(s,SONGS); state.npOpen=true; state.showLyrics=true; renderNP()"); await pg.wait_for_timeout(1200)
    await pg.evaluate("state.lyricSelect=true; state.lyricSel=[2,3]; refreshLyricsRegion(); renderNP()"); await pg.wait_for_timeout(900)
    print(await pg.evaluate("[...document.querySelectorAll('.lsb,.lsel-bar')].map(e=>{const o=[];let x=e;while(x&&x.id!=='np'&&o.length<7){const r=x.getBoundingClientRect(),c=getComputedStyle(x);o.push([x.id,String(x.className).slice(0,90),x.dataset.testid,c.position,c.display,r.x|0,r.y|0,r.width|0,r.height|0]);x=x.parentElement}return o})"))
    print(await pg.evaluate("document.querySelector('#np-lyrics')?.outerHTML.slice(0,500)"))
    await b.close()
asyncio.run(main())
