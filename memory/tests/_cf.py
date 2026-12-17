import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS[0],SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("openConfirm('Discard lyric changes?','Your unsaved lyric edits will be lost.',()=>closeModal())")
    for w in (300,1500,2600):
      await pg.wait_for_timeout(w if w==300 else w-300)
      print(w, await pg.evaluate("(()=>{const bd=[...document.querySelectorAll('.pm-bd')].pop(); const p=bd.querySelector('.pm-panel'); const r=p.getBoundingClientRect(); return [bd.className.slice(-70), p.className.slice(-60), r.top|0, r.height|0]})()"))
    await pg.screenshot(path='/tmp/cf.jpg',type='jpeg',quality=30)
    await b.close()
asyncio.run(main())
