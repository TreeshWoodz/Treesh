import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    await pg.evaluate("playSong(SONGS.find(s=>lysmParts(s).filter(p=>p.t!=null).length>=3),SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(2000)
    await pg.evaluate("(()=>{const s=curSong(); clnRaw(s); s.lyrics.filter(l=>l.text&&!l.secOnly).forEach(l=>l.text=l.text+' shit'); delete s._cln;})()")
    await pg.evaluate("clnSet('mask')"); await pg.wait_for_timeout(1200)
    print(await pg.evaluate("(()=>{const h=document.getElementById('np').innerText; return [h.includes('s***'), /shit/.test(h)]})()"))
    await pg.evaluate("navigate('song',curSong().id); closeNP()"); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("(()=>{const h=document.body.innerText; return [state.view,h.includes('s***'), /shit/.test(h)]})()"))
    await b.close()
asyncio.run(main())
