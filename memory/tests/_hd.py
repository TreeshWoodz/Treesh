import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h,m in [(390,844,True),(1440,900,False)]:
      ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m); await ctx.add_init_script(INIT); pg=await ctx.new_page()
      await pg.goto(URL); await pg.wait_for_timeout(5000)
      await pg.mouse.wheel(0,1500); await pg.wait_for_timeout(1200)
      q="()=>{ const h=document.querySelector('header'), s=h.querySelector('.topbar-surface'); const r=h.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.height),getComputedStyle(h).transform,h.className,getComputedStyle(s).opacity,scrollY] }"
      print('before',await pg.evaluate(q))
      await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
      print('after',await pg.evaluate(q)); print(await pg.evaluate("()=>{const e=document.getElementById('pfb'); return e?[e.parentElement.className.slice(0,30),e.className,e.querySelectorAll('.pfb-b').length, document.elementFromPoint(40,40).closest('#pfb')?'hit':'nohit']:'none'}")); await pg.screenshot(path=f'/app/memory/tests/_hd_{w}.jpg',quality=45)
    await b.close()
asyncio.run(main())
