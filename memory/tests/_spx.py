import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
async def drag(pg,sel,dx,dy,shot=None):
  bb=await pg.locator(sel).bounding_box(); x,y=bb['x']+bb['width']/2,bb['y']+bb['height']/2
  await pg.mouse.move(x,y); await pg.mouse.down(); await pg.mouse.move(x+dx/2,y+dy/2,steps=5); await pg.mouse.move(x+dx,y+dy,steps=8); await pg.wait_for_timeout(150)
  info=await pg.evaluate("()=>[!!document.querySelector('#spx-dock.is-in'), (document.querySelector('.spx-hint')||{}).textContent||'']")
  if shot: await pg.screenshot(path=shot)
  await pg.mouse.up(); await pg.wait_for_timeout(600); return info
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    op="()=>{ if(!state.profileOpen) openProfile(); setTimeout(()=>spEdOpen('themes'),400); }"
    await pg.evaluate(op); await pg.wait_for_timeout(1500)
    i=await drag(pg,'#sp-ed .sp-ed-grab',0,110)
    ok(i[1]=='Release to minimize','hint says minimize'); ok(await pg.evaluate("()=>document.getElementById('sp-ed').classList.contains('is-min')"),'grab drag minimizes')
    i=await drag(pg,'#sp-ed .sp-ed-grab',0,-90)
    ok(await pg.evaluate("()=>!document.getElementById('sp-ed').classList.contains('is-min')"),'grab drag up expands')
    i=await drag(pg,'#sp-ed .sp-ed-grab',0,330,'/tmp/spx_close.png')
    ok(i[1]=='Release to close','hint says close'); ok(await pg.evaluate("()=>!document.querySelector('#sp-ed:not(.is-out)')"),'long grab drag closes')
    await pg.evaluate("()=>spEdOpen('themes')"); await pg.wait_for_timeout(1200)
    hd='#sp-ed .sp-ed-head .min-w-0'
    i=await drag(pg,hd,0,-260,'/tmp/spx_move.png')
    ok(i[0],'dock slides in while moved'); ok(await pg.evaluate("()=>!!document.getElementById('sp-ed') && _spx.y<-100"),'header moves popup')
    dz=await pg.locator('[data-testid=editor-drop-home]').count()
    bb=await pg.locator(hd).bounding_box()
    await pg.mouse.move(bb['x']+20,bb['y']+10); await pg.mouse.down(); await pg.mouse.move(bb['x']+20,bb['y']+40,steps=4); await pg.wait_for_timeout(200)
    h=await pg.locator('[data-testid=editor-drop-home]').bounding_box(); await pg.mouse.move(h['x']+h['width']/2,h['y']+h['height']/2,steps=10); await pg.wait_for_timeout(150); await pg.mouse.up(); await pg.wait_for_timeout(600)
    ok(await pg.evaluate("()=>_spx.x===0&&_spx.y===0&&!!document.getElementById('sp-ed')"),'drop on snap back')
    await drag(pg,hd,0,-200)
    bb=await pg.locator(hd).bounding_box()
    await pg.mouse.move(bb['x']+20,bb['y']+10); await pg.mouse.down(); await pg.mouse.move(bb['x']+20,bb['y']+40,steps=4); await pg.wait_for_timeout(200)
    h=await pg.locator('[data-testid=editor-drop-close]').bounding_box(); await pg.mouse.move(h['x']+h['width']/2,h['y']+h['height']/2,steps=10); await pg.wait_for_timeout(150); await pg.mouse.up(); await pg.wait_for_timeout(700)
    ok(await pg.evaluate("()=>!document.querySelector('#sp-ed:not(.is-out)')"),'drop on close')
    ok(await pg.locator('#spx-dock.is-in').count()==0,'dock gone')
    ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
