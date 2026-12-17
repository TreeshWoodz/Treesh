import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    await pg.evaluate("(()=>{const s=SONGS.find(s=>s.artist==='Marq C'&&lysmParts(s).length>2); playSong(s,SONGS); state.npOpen=true; renderNP();})()"); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("(()=>{const s=curSong(), L=lshLines(s); const out=[]; for(let i=0;i<L.length;i+=4){ out.push(lshSinger(s,L,i).name) } return [...new Set(out)]})()"))
    await pg.evaluate("lshOpen('spotlight')"); await pg.wait_for_timeout(800)
    await pg.evaluate("(()=>{const s=curSong(), P=lysmParts(s); const c=P.find(p=>p.artists.length>1)||P[2]; seekTo(c.t+1)})()"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/ls_ph.jpg',type='jpeg',quality=30)
    await pg.mouse.move(200,200); await pg.locator('[data-testid=lsh-bg-grad]').click(); await pg.wait_for_timeout(1200)
    await pg.screenshot(path='/tmp/ls_gr.jpg',type='jpeg',quality=30)
    print(errs[:3]); await b.close()
asyncio.run(main())
