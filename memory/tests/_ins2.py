import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>navigate('instrum')"); await pg.wait_for_timeout(2500); await pg.get_by_text('New project').first.click(); await pg.wait_for_timeout(1500)
    J="""()=>{ const t=document.querySelector('[data-testid=ix-transport]').getBoundingClientRect(); const tb=document.querySelector('header .topbar-surface').getBoundingClientRect(); const h=document.querySelector('header'); return {tp:Math.round(t.top),tbB:Math.round(tb.bottom),tbT:Math.round(tb.top),var:document.querySelector('.ix-root').style.getPropertyValue('--ixtp'),hdr:getComputedStyle(h).position, hcls:h.className.slice(0,80), sy:scrollY, sc:(document.scrollingElement||{}).scrollTop}; }"""
    print(await pg.evaluate(J))
    await pg.mouse.wheel(0,400); await pg.wait_for_timeout(900); print(await pg.evaluate(J))
    await pg.screenshot(path='/app/memory/tests/_ins_m2.jpg',quality=45); await pg.mouse.wheel(0,-600); await pg.wait_for_timeout(700); await pg.screenshot(path='/app/memory/tests/_ins_m.jpg',quality=45)
    await b.close()
asyncio.run(main())
