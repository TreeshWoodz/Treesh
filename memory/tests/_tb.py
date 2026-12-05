import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h,m,t in [(1440,900,False,'d'),(390,844,True,'m')]:
      ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m); await ctx.add_init_script(INIT); pg=await ctx.new_page()
      await pg.goto(URL); await pg.wait_for_timeout(5000)
      print(await pg.evaluate("""()=>{ const b=document.querySelector('[data-act="search-open"],[data-testid*="search"]'); let e=b, out=[]; while(e&&e!==document.body){ out.push(e.tagName+'#'+e.id+'.'+String(e.className).slice(0,80)+' z='+getComputedStyle(e).zIndex+' pos='+getComputedStyle(e).position); e=e.parentElement; } return out; }"""))
      print(await pg.evaluate("""()=>{ const h=document.querySelector('header'); return h?[h.id,h.className,[...h.querySelectorAll('button,a')].map(x=>x.dataset.testid||x.dataset.act)]:null }"""))
    await b.close()
asyncio.run(main())
