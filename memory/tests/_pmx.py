import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ openProfile(); setTimeout(()=>pfxOwnMax(true,'profile'),400); }"); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("()=>{const c=getComputedStyle(document.getElementById('profile-panel')); return [c.inset,c.width,c.position,document.getElementById('profile-panel').className]}")); await b.close()
asyncio.run(main())
