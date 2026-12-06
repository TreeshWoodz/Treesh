# iteration_40: PhotoCap - how drawing layers are labelled in the Layers list
import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=400; c.height=400; const x=c.getContext('2d'); x.fillStyle='#3aa0ff'; x.fillRect(0,0,400,400); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>psTool('draw')"); await pg.wait_for_timeout(400)
    bb=await pg.locator('#cv-canvas').bounding_box(); cx,cy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
    await pg.mouse.move(cx-100,cy-100); await pg.mouse.down()
    for k in range(12): await pg.mouse.move(cx-100+k*15,cy-100+(k%2)*10); await pg.wait_for_timeout(15)
    await pg.mouse.up(); await pg.wait_for_timeout(1000)
    await pg.evaluate("()=>psTool('layers')"); await pg.wait_for_timeout(800)
    print('layers',await pg.evaluate("()=>_cv.layers.map(l=>[l.name,l.kind,!!l.draw,(l.src||'').length])"), 'strokes',await pg.evaluate("()=>_cv.strokes.length"))
    print('rows',await pg.evaluate("()=>[...document.querySelectorAll('#ps-panel .isl-row, #ps-panel [data-isl-id], #ps-panel [data-layer-id]')].map(r=>r.innerText.replace(/\\n/g,' | ')).slice(0,6)"))
    await pg.screenshot(path='/app/memory/tests/_t40_pslbl.jpg',quality=40,clip={'x':1050,'y':230,'width':390,'height':420})
    print('errs',errs[:3]); await b.close()
asyncio.run(main())
