import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=800; c.height=800; const x=c.getContext('2d'); const g=x.createLinearGradient(0,0,800,800); g.addColorStop(0,'#ff2d78'); g.addColorStop(1,'#22d3ee'); x.fillStyle=g; x.fillRect(0,0,800,800); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500)
    for t in ['crop','adjust','filters','fx','text','draw']:
      await pg.evaluate(f"()=>psTool('{t}')"); await pg.wait_for_timeout(500); await pg.screenshot(path=f'/app/memory/tests/_pcd_{t}.jpg',quality=40); print(t, await pg.evaluate("()=>{ const o=[]; document.querySelectorAll('#modal2 *').forEach(e=>{ const c=getComputedStyle(e); if(/auto|scroll/.test(c.overflowX)&&e.clientWidth>0) o.push(e.className.slice(0,40)+'|'+(e.dataset.testid||'')+'|'+e.clientWidth+'/'+e.scrollWidth); }); return o; }"))
    print(await pg.evaluate("()=>{ const o=[]; document.querySelectorAll('#modal2 *').forEach(e=>{ const c=getComputedStyle(e); if(/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+4) o.push([e.className.slice(0,50),e.id,e.dataset.testid||'',e.clientWidth,e.scrollWidth]); }); return o; }"))
    print(await pg.evaluate("()=>PS_TOOLS.map(t=>t[0]).join(',')"))
    await b.close()
asyncio.run(main())
