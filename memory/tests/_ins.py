import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>navigate('instrum')"); await pg.wait_for_timeout(2500); await pg.get_by_text('New project').first.click(); await pg.wait_for_timeout(1800)
    await pg.screenshot(path='/app/memory/tests/_ins_m.jpg',quality=45); await pg.mouse.wheel(0,400); await pg.wait_for_timeout(800); await pg.screenshot(path='/app/memory/tests/_ins_m2.jpg',quality=45)
    print(await pg.evaluate("""()=>{ const c=[...document.querySelectorAll('#view [class*="toolbar"], #view [class*="ix-bar"], #view [class*="ixp"], #view [data-testid*="toolbar"]')].slice(0,6); return c.map(e=>{ const r=e.getBoundingClientRect(); const s=getComputedStyle(e); return [e.className.slice(0,60),e.dataset.testid||'',Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),s.position,s.transform.slice(0,40)]; }); }"""), errs)
    await b.close()
asyncio.run(main())
