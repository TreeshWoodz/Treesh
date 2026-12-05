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
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=400; c.height=400; const x=c.getContext('2d'); x.fillStyle='#ff2d78'; x.fillRect(0,0,400,400); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500); await pg.evaluate("()=>psTool('filters')"); await pg.wait_for_timeout(500)
    ck('set disabled on original',await pg.locator('[data-testid=ps-filter-set]').is_disabled())
    await pg.locator('[data-testid=ps-filter-noir]').click(); await pg.wait_for_timeout(500)
    await pg.locator('[data-testid=ps-filter-set]').click(); await pg.wait_for_timeout(1200)
    st=await pg.evaluate("()=>[_cv.sets,_cv.filter]"); ck('filter set + reset to none',st==[1,'none'],st)
    px=await pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=4; c.height=4; const x=c.getContext('2d'); x.drawImage(_cvImg,0,0,4,4); return [...x.getImageData(1,1,1,1).data.slice(0,3)]; }")
    ck('photo itself is now black & white',max(px)-min(px)<12,px)
    await pg.locator('[data-testid=ps-filter-vivid]').click(); await pg.wait_for_timeout(500)
    ck('can stack another',await pg.evaluate("()=>_cv.filter")=='vivid' and not await pg.locator('[data-testid=ps-filter-set]').is_disabled())
    await pg.evaluate("()=>{ psUndo(); psUndo(); }"); await pg.wait_for_timeout(900)
    px2=await pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=4; c.height=4; const x=c.getContext('2d'); x.drawImage(_cvImg,0,0,4,4); return [...x.getImageData(1,1,1,1).data.slice(0,3)]; }")
    ck('undo brings back the original colour',px2[0]>200 and px2[2]<160,px2)
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
