import asyncio, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
MOB = len(sys.argv) > 1 and sys.argv[1] == 'm'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    sfx='m' if MOB else 'd'
    await pg.evaluate("()=>{ localStorage.setItem('treesh_mk_coach','9'); navigate('library'); mkStart(); }"); await pg.wait_for_timeout(1200)
    await pg.locator('[data-testid=mk-add-button]').first.click(); await pg.wait_for_timeout(700)
    tiles=await pg.evaluate("()=>[...document.querySelectorAll('[data-act=mk-add-widget]')].map(x=>x.dataset.val||x.dataset.type||x.dataset.w||'')")
    print('widgets',tiles)
    for i in range(len(tiles)):
      await pg.evaluate("()=>{ if(state.mkSheet!=='add'){ state.mkSheet='add'; mkRenderSheet(); } }"); await pg.wait_for_timeout(300)
      try:
        await pg.evaluate("(i)=>document.querySelectorAll('[data-act=mk-add-widget]')[i].click()", i); await pg.wait_for_timeout(700)
      except Exception as e: print('ERR add',i,str(e)[:120])
    print('after add', await pg.evaluate("()=>[mkPage('library').widgets.length, state.mkSheet, state.mkSel]"))
    await pg.screenshot(path=f'/tmp/mkw_{sfx}1.png')
    # section drag via grip
    order0=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-mk-page] > .mk-block, #view .mk-grid > .mk-block')].map(b=>b.dataset.mkId).indexOf('picks')")
    print('order0',order0)
    g=pg.locator('[data-testid=mk-drag-picks]')
    await pg.evaluate("()=>mkSelect('picks')"); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{ state.mkSheet=null; mkRenderSheet(); document.querySelector('[data-testid=mk-block-picks]').scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(500)
    bb=await g.bounding_box(); print('grip',bb)
    if bb:
      await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down()
      for k in range(12): await pg.mouse.move(bb['x']+10,bb['y']-40*k, steps=2); await pg.wait_for_timeout(30)
      await pg.mouse.up(); await pg.wait_for_timeout(800)
    order1=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-mk-page] > .mk-block, #view .mk-grid > .mk-block')].map(b=>b.dataset.mkId).indexOf('picks')")
    print('order1',order1, mkorder:=await pg.evaluate("()=>mkPage('library').order.indexOf('picks')"))
    await pg.screenshot(path=f'/tmp/mkw_{sfx}2.png')
    print('errs',errs[:5])
    await b.close()
asyncio.run(main())
