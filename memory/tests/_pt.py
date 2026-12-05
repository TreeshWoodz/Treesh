import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(2000)
    await pg.screenshot(path='/app/memory/tests/_pt1.jpg',quality=40)
    await pg.mouse.move(200,500); await pg.mouse.wheel(0,700); await pg.wait_for_timeout(900)
    await pg.screenshot(path='/app/memory/tests/_pt3.jpg',quality=40)
    await pg.get_by_text('Stats & activity').first.click(); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/app/memory/tests/_pt4.jpg',quality=40)
    await pg.mouse.wheel(0,900); await pg.wait_for_timeout(900)
    await pg.screenshot(path='/app/memory/tests/_pt2.jpg',quality=40)
    print(await pg.evaluate("""()=>{ const out=[]; document.querySelectorAll('*').forEach(e=>{ const c=getComputedStyle(e); if(c.position==='sticky'){ const r=e.getBoundingClientRect(); out.push([e.className.slice(0,70),e.dataset.testid||'',c.top,Math.round(r.top),Math.round(r.height)]);} }); const nav=document.querySelector('[data-testid=mobile-bottom-nav]')||[...document.querySelectorAll('nav')].pop(); const nr=nav&&nav.getBoundingClientRect(); return {sticky:out, nav:nav&&[nav.className.slice(0,100),Math.round(nr.top),Math.round(nr.height)], player:document.body.className.slice(0,200)}; }"""))
    await b.close()
asyncio.run(main())
