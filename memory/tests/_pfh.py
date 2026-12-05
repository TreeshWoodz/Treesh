import asyncio,re
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
    h=await pg.evaluate("()=>{ const e=document.querySelector('.pf-hero .sp-info'); return e.outerHTML }")
    h=re.sub(r'<svg.*?</svg>','',h,flags=re.S); print(h[:3500]); print(errs)
    await b.close()
asyncio.run(main())
