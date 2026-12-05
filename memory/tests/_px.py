import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=600; c.height=600; const x=c.getContext('2d'); const g=x.createLinearGradient(0,0,600,600); g.addColorStop(0,'#ff2d78'); g.addColorStop(1,'#22d3ee'); x.fillStyle=g; x.fillRect(0,0,600,600); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'Test',true,{aspect:1})",src); await pg.wait_for_timeout(1800)
    await pg.evaluate("()=>psTool('fx')"); await pg.wait_for_timeout(400)
    print(await pg.evaluate("()=>{ psSet('pixel',60); psQueue(); return [_cv.adj.pixel, _cv.taint, typeof psPixels]; }")); await pg.wait_for_timeout(1200)
    print(await pg.evaluate("()=>{ const c=document.getElementById('cv-canvas'), x=c.getContext('2d'); const row=[]; for(let i=0;i<40;i+=3) row.push(x.getImageData(i,10,1,1).data.slice(0,3).join('.')); return [c.width,c.height,row]; }"))
    print(errs); await b.close()
asyncio.run(main())
