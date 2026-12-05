import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for ac,nm in [(None,'a'),('#1fb6ff','b')]:
      ctx=await b.new_context(viewport={'width':390,'height':844}); await ctx.add_init_script(INIT+(f";localStorage.setItem('treesh_accent',JSON.stringify('{ac}'));" if ac else '')); pg=await ctx.new_page()
      await pg.goto(URL); await pg.wait_for_timeout(700); await pg.screenshot(path=f'/app/memory/tests/_sp_{nm}1.jpg',quality=50); await pg.wait_for_timeout(1100); await pg.screenshot(path=f'/app/memory/tests/_sp_{nm}2.jpg',quality=50)
      print(nm, await pg.evaluate("()=>{ const s=document.querySelector('.splash-sub'); return s?s.textContent:'gone'; }"))
      await ctx.close()
    await b.close()
asyncio.run(main())
