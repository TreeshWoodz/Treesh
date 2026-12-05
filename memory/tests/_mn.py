import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    print(await pg.evaluate("""()=>{ const n=document.getElementById('mobile-nav'); const out=[]; const walk=(e,d)=>{ if(d>3) return; for(const c of e.children){ if(c.tagName==='svg') continue; out.push('  '.repeat(d)+c.tagName+'.'+String(c.className).slice(0,60)+' act='+(c.dataset.act||'')+' tid='+(c.dataset.testid||'')); walk(c,d+1); } }; walk(n,0); return out.join('\\n'); }"""))
    await b.close()
asyncio.run(main())
