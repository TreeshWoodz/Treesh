import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>openCoverStudio('data:image/gif;base64,R0lGODlhAQABAAAAACw=','T',true,{aspect:1})"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>psTool('text')"); await pg.wait_for_timeout(700)
    print(await pg.evaluate("()=>[_cv.tool, document.querySelector('#ps-panel').innerHTML.slice(0,600), typeof psRenderTool, psRenderTool.toString().slice(0,120)]"))
    await b.close()
asyncio.run(main())
