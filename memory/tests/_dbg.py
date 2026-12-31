import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(1500)
    await g.evaluate("closeModal();navigate('shop')"); await g.wait_for_timeout(1200)
    for w in (320,375,414,768,1280):
      await g.set_viewport_size({'width':w,'height':736}); o=[]
      for t in ('drops','looks','themes','gifts','boosts','mine'):
        await g.evaluate("t=>{SH.tab=t;renderView()}",t); await g.wait_for_timeout(250); o.append(await g.evaluate("(()=>{window.scrollTo(500,0);const x=scrollX;const d=document.documentElement;return [d.scrollWidth-innerWidth,x,Math.round(document.querySelector('.sh').getBoundingClientRect().right)]})()"))
      print(w,o)
    await g.set_viewport_size({'width':414,'height':736}); await g.evaluate("SH.tab='drops';renderView();scrollTo(0,0)"); await g.wait_for_timeout(700); await g.screenshot(path='shots/shop1.png'); await g.evaluate("shPay(SHC.P[2])"); await g.wait_for_timeout(900)
    print(await g.evaluate("(()=>{const L=[];for(let e=document.querySelector('[data-testid=shop-pay-cashapp]');e&&e.id!=='modal';e=e.parentElement){const k=getComputedStyle(e);L.push([e.className.toString().slice(0,30),k.display,k.position,k.visibility,Math.round(e.getBoundingClientRect().height)])}return L})()")); await g.screenshot(path='shots/pay.png'); await b.close()
asyncio.run(main())
