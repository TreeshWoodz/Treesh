import asyncio, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
MOB = len(sys.argv) > 1 and sys.argv[1] == 'm'
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=400; c.height=400; const x=c.getContext('2d'); x.fillStyle='#3aa0ff'; x.fillRect(0,0,400,400); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500)
    ids=await pg.evaluate("()=>PS_FILTERS.map(f=>f.id)")
    for fid in [i for i in ids if i!='none'][:6]:
      await pg.evaluate("()=>psTool('filters')"); await pg.wait_for_timeout(300)
      await pg.locator(f'[data-testid=ps-filter-{fid}]').click(); await pg.wait_for_timeout(300)
      await pg.locator('[data-testid=ps-filter-set]').click(); await pg.wait_for_timeout(900)
      px=await pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=4; c.height=4; const x=c.getContext('2d'); x.drawImage(_cvImg,0,0,4,4); return [...x.getImageData(1,1,1,1).data.slice(0,3)]; }")
      ck(f'set {fid} keeps the photo (not black)',max(px)>25,px)
    # sticker then draw on top
    await pg.evaluate("()=>{ _cv.layers.push({id:'stk1',kind:'text',text:'HELLO',x:50,y:50,rot:0,size:20,color:'#fff',font:'Inter',align:'center'}); _cv.sel='stk1'; cvRenderLayers(); psTool('draw'); }"); await pg.wait_for_timeout(600)
    bb=await pg.locator('#cv-canvas').bounding_box()
    cx,cy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
    await pg.mouse.move(cx-60,cy); await pg.mouse.down()
    for k in range(10): await pg.mouse.move(cx-60+k*12,cy+(k%2)*6); await pg.wait_for_timeout(20)
    await pg.mouse.up(); await pg.wait_for_timeout(1200)
    L=await pg.evaluate("()=>_cv.layers.map(l=>[l.id,!!l.draw,(l.src||'').length])")
    ck('stroke over a sticker becomes a drawing layer on top',L and L[-1][1] and L[-1][2]>100,L)
    ck('base strokes empty',await pg.evaluate("()=>_cv.strokes.length")==0)
    await pg.screenshot(path=f'/tmp/psx_{"m" if MOB else "d"}1.png')
    await pg.evaluate("()=>{ psTool('layers'); }"); await pg.wait_for_timeout(600)
    n0=await pg.evaluate("()=>_cv.layers.length")
    dup=pg.locator('[data-islx=dup]')
    if await dup.count(): await dup.first.click(); await pg.wait_for_timeout(600)
    ck('duplicate drawing layer',await pg.evaluate("()=>_cv.layers.length")==n0+1 and await pg.evaluate("()=>_cv.layers.filter(l=>l.draw).length")==2)
    await pg.locator('[data-testid=ps-layer-new]').first.click(); await pg.wait_for_timeout(600)
    ck('new layer button',await pg.evaluate("()=>_cv.layers.filter(l=>l.draw).length")==3 and await pg.evaluate("()=>_cv.tool")=='draw')
    out=await pg.evaluate("async()=>{ const c=await psExport(200,200); const x=c.getContext('2d'); const d=x.getImageData(0,0,200,200).data; let n=0; for(let i=0;i<d.length;i+=4){ if(d[i]<40&&d[i+1]<40&&d[i+2]<40) n++; } return n; }")
    ck('export contains the black drawing',out>20,out)
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
