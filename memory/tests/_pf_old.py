import asyncio,sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h,m,t in [(1440,900,False,'d'),(390,844,True,'m')]:
      ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m); await ctx.add_init_script(INIT); pg=await ctx.new_page()
      await pg.goto(URL); await pg.wait_for_timeout(5000)
      await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
      await pg.screenshot(path=f'/app/memory/tests/_pf_{t}.jpg',quality=45)
      print(await pg.evaluate("()=>[...document.querySelectorAll('#profile button')].filter(b=>{const r=b.getBoundingClientRect(); return r.top<140&&r.width>0}).map(b=>[b.dataset.act,b.dataset.testid,b.className.slice(0,40),b.parentElement.className.slice(0,40)])"))
    await b.close()
asyncio.run(main())
