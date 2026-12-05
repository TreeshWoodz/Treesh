import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h,m,t in [(390,844,True,'m'),(1440,900,False,'d')]:
      ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m); await ctx.add_init_script(INIT); pg=await ctx.new_page()
      await pg.goto(URL); await pg.wait_for_timeout(5000)
      await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1000)
      await pg.evaluate("()=>{ pfxOwnMax(true,'activity'); }"); await pg.wait_for_timeout(1500)
      await pg.screenshot(path=f'/app/memory/tests/_act_{t}.jpg',quality=45)
      print(await pg.evaluate("""()=>{ const e=document.querySelector('.pf-tabs-sticky'), t=document.getElementById('profile-tabs'); const f=x=>x?[x.className.slice(0,80),getComputedStyle(x).backgroundColor,getComputedStyle(x).backgroundImage.slice(0,80),getComputedStyle(x).backdropFilter]:null; return [f(e),f(t),f(document.getElementById('profile-body'))]; }"""))
    await b.close()
asyncio.run(main())
