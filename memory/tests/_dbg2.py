import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    await pg.evaluate("playSong(SONGS.find(s=>lysmParts(s).filter(p=>p.t!=null).length>=3),SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("lytOpen()"); await pg.wait_for_timeout(800)
    print(await pg.evaluate("[!!document.querySelector('[data-testid=lyt-sheet]'), document.getElementById('nps-root').innerHTML.includes('lyt-foot'), document.getElementById('nps-root').innerHTML.includes('lsh-anim'), lytSheetHtml.toString().slice(0,90)]"))
    print(await pg.evaluate("[state.queue.length,state.index]"))
    await b.close()
asyncio.run(main())
