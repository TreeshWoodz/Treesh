import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS.find(s=>lysmParts(s).filter(p=>p.t!=null).length>=3))"); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("[typeof lylDeco, lysmOpen.toString().slice(0,80)]"))
    await pg.evaluate("lysmOpen()"); await pg.wait_for_timeout(900)
    print(await pg.evaluate("(()=>{try{lylDeco();return 'ok '+document.querySelectorAll('.lyl-btn').length+' '+document.querySelectorAll('.lyt-it').length+' '+!!document.getElementById('lyt')}catch(e){return String(e)}})()"))
    print(errs[:4]); await b.close()
asyncio.run(main())
