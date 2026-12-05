import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
M="""()=>{ const t=document.querySelector('[data-testid=profile-pages]'); const n=[...document.querySelectorAll('nav')].pop(); const tb=document.querySelector('header .topbar-surface'); const r=t&&t.getBoundingClientRect(), nr=n.getBoundingClientRect(); return {tabsTop:r&&Math.round(r.top), tbBottom:Math.round(tb.getBoundingClientRect().bottom), navTop:Math.round(nr.top), navH:Math.round(nr.height), navCls:n.className.slice(-80), sy:scrollY, html:document.documentElement.className.slice(0,200), body:document.body.className}; }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    print('home nav', await pg.evaluate(M))
    await pg.evaluate("()=>{ const s=(typeof SONGS!=='undefined'?SONGS:state.songs)[0]; playSong(s); }"); await pg.wait_for_timeout(1500)
    print('playing', await pg.evaluate(M)); await pg.screenshot(path='/app/memory/tests/_pt6.jpg',quality=40)
    await pg.mouse.move(200,500); await pg.mouse.wheel(0,1500); await pg.wait_for_timeout(800)
    await pg.evaluate("()=>openProfile('stats')"); await pg.wait_for_timeout(2000)
    await pg.mouse.wheel(0,900); await pg.wait_for_timeout(900)
    print('scrolled-before-open', await pg.evaluate((lambda m: m.replace('return {','const T=document.querySelector("[data-testid=profile-pages]"); const sc=T.parentElement; return {stuck:T.className, pad:getComputedStyle(T).paddingTop, seg:Math.round(T.firstElementChild.getBoundingClientRect().top), top:getComputedStyle(T).top, scTop:Math.round(sc.getBoundingClientRect().top), scId:sc.id,'))(M))); await pg.screenshot(path='/app/memory/tests/_pt5.jpg',quality=40)
    await pg.evaluate("()=>closeProfile&&closeProfile()") if False else None
    c2=await b.new_context(viewport={'width':1440,'height':900}); await c2.add_init_script(INIT); p2=await c2.new_page()
    await p2.goto(URL); await p2.wait_for_timeout(4500); await p2.evaluate("()=>openProfile('stats')"); await p2.wait_for_timeout(2000)
    await p2.mouse.move(700,500); await p2.mouse.wheel(0,900); await p2.wait_for_timeout(900)
    print('desk', await p2.evaluate((lambda m: m.replace('return {','const T=document.querySelector("[data-testid=profile-pages]"); const sc=T.parentElement; return {stuck:T.className, pad:getComputedStyle(T).paddingTop, seg:Math.round(T.firstElementChild.getBoundingClientRect().top), pfft:getComputedStyle(sc).getPropertyValue("--pff-t")||getComputedStyle(T).top, scTop:Math.round(sc.getBoundingClientRect().top), scId:sc.id,'))(M).replace("[...document.querySelectorAll('nav')].pop()","document.querySelector('nav')"))); await p2.screenshot(path='/app/memory/tests/_pt7.jpg',quality=40)
    await b.close()
asyncio.run(main())
