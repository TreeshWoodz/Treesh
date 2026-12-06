import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844})
    await ctx.add_init_script(INIT); await ctx.add_init_script("localStorage.removeItem('__mock_sb_session')"); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{ LS.set('treesh_quick_accts',[]); sbAuthOpen('signin'); }"); await pg.wait_for_timeout(600)
    print(await pg.evaluate("""()=>{ const f=(e,d)=>d>4?'':[...e.children].map(c=>'  '.repeat(d)+c.tagName+'.'+(c.className.baseVal??c.className).toString().slice(0,60)+(c.id?'#'+c.id:'')+(c.dataset.testid?' ['+c.dataset.testid+']':'')+'\\n'+f(c,d+1)).join(''); return f(document.querySelector('#modal2 .sba-modal'),0); }"""))
    await b.close()
asyncio.run(main())
