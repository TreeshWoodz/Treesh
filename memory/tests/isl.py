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
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=300; c.height=300; c.getContext('2d').fillRect(0,0,300,300); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ cvAddLayer({id:bgUID(),kind:'text',text:'Hi',x:50,y:50,size:10,rot:0,color:'#ff2d78',align:'center',font:''}); psTool('layers'); }"); await pg.wait_for_timeout(600)
    ck('text layer shows a real preview image',await pg.locator('[data-testid^=isl-thumb-]').count()==1)
    await pg.locator('[data-testid=isl-sel-0]').click(); await pg.wait_for_timeout(300)
    await pg.locator('[data-testid=isl-dup]').click(); await pg.wait_for_timeout(400); ck('duplicate',await pg.evaluate("()=>_cv.layers.length")==2)
    await pg.locator('[data-testid=isl-copy]').click(); await pg.locator('[data-testid=isl-paste]').click(); await pg.wait_for_timeout(400); ck('copy + paste',await pg.evaluate("()=>_cv.layers.length")==3)
    sel=await pg.evaluate("()=>_cv.sel"); await pg.locator('[data-testid=isl-back]').click(); await pg.wait_for_timeout(300); ck('send to back',await pg.evaluate("()=>_cv.layers[0].id")==sel)
    await pg.locator('[data-testid=isl-front]').click(); await pg.wait_for_timeout(300); ck('bring to front',await pg.evaluate("()=>_cv.layers[_cv.layers.length-1].id")==sel)
    await pg.keyboard.press('Control+d'); await pg.wait_for_timeout(300); ck('ctrl+D duplicates',await pg.evaluate("()=>_cv.layers.length")==4)
    await pg.locator('[data-testid=isl-del]').click(); await pg.wait_for_timeout(500); n=await pg.evaluate("()=>_cv.layers.length"); ck('delete',n==3,n)
    await pg.screenshot(path='/app/memory/tests/_isl.jpg',quality=40)
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
