import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=600; c.height=600; const x=c.getContext('2d'); x.fillStyle='#88aacc'; x.fillRect(0,0,600,600); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500)
    ck('default ink is black',await pg.evaluate("()=>_cv.ink")=='#111111')
    await pg.evaluate("()=>psTool('draw')"); await pg.wait_for_timeout(500)
    bb=await pg.locator('#cv-canvas').bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.move(bb['x']+bb['width']/2+5,bb['y']+bb['height']/2+5); await pg.wait_for_timeout(300)
    t=await pg.evaluate("()=>{ const t=document.getElementById('ps-tip'); const r=t.getBoundingClientRect(); return [t.classList.contains('on'), Math.round(r.width), Math.round(psTipD()), Math.round(r.left+r.width/2), Math.round(r.top+r.height/2)]; }")
    ck('tip follows mouse with brush size',t[0] and abs(t[1]-t[2])<=2 and abs(t[3]-(bb['x']+bb['width']/2+5))<3,t)
    await pg.evaluate("()=>{ psSet('ink',30); psValUi('ink'); }"); await pg.wait_for_timeout(300)
    ck('tip grows with size',await pg.evaluate("()=>Math.round(document.getElementById('ps-tip').getBoundingClientRect().width)")>t[1])
    await pg.screenshot(path='/app/memory/tests/_pstip.jpg',quality=45)
    await pg.evaluate("()=>psTool('adjust')"); await pg.wait_for_timeout(300)
    ck('tip hides off draw tool',not await pg.evaluate("()=>document.getElementById('ps-tip').classList.contains('on')"))
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
