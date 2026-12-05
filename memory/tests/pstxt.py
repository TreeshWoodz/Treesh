import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=400; c.height=400; const x=c.getContext('2d'); x.fillStyle='#3366ff'; x.fillRect(0,0,400,400); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500); await pg.evaluate("()=>psTool('text')"); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>cvAddLayer({id:bgUID(),kind:'text',text:'Hello',x:50,y:50,size:10,rot:0,color:'#ffffff',align:'center',font:''})"); await pg.wait_for_timeout(500)
    el=pg.locator('#modal2 [data-cvl-id] .bd-ptext-inner').first
    if mob:
      bb=await el.bounding_box(); x,y=bb['x']+bb['width']/2,bb['y']+bb['height']/2
      await pg.touchscreen.tap(x,y); await pg.wait_for_timeout(120); await pg.touchscreen.tap(x,y)
    else: await el.dblclick()
    await pg.wait_for_timeout(400)
    ck(f'{tag} double tap opens inline edit',await pg.locator('[data-testid=ps-text-inline-edit][contenteditable=true]').count()==1)
    await pg.keyboard.type('Treesh rocks'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)
    ck(f'{tag} text updated',await pg.evaluate("()=>_cv.layers.find(l=>l.kind==='text').text")=='Treesh rocks', await pg.evaluate("()=>_cv.layers.map(l=>l.text)"))
    await pg.evaluate("()=>{ _cv.compare=true; document.querySelector('#cv-layer-box').closest('.ps-root').classList.add('is-compare'); }"); await pg.wait_for_timeout(300)
    hid=await pg.evaluate("()=>getComputedStyle(document.getElementById('cv-layer-box')).opacity"); cmp=await pg.evaluate("()=>_cv.compare")
    ck(f'{tag} original view hides text too',(not cmp) or hid=='0',[cmp,hid])
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
