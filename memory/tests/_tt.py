import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['prettyboyquen-still-i-rise-freestyle']); state.npOpen=true; state.showLyrics=false; renderNP(); }"); await pg.wait_for_timeout(2000)
    print(await pg.evaluate("()=>{ const a=document.querySelectorAll('#np .np9-meta [data-testid=\"np-title\"]').length; npEGlue(); return [a, dnpMQ.matches, !!document.querySelector('.np9-eg')]; }"))
    print(await pg.evaluate("""()=>{ const t=document.querySelector('#np [data-testid=np-title]'); const out=[]; let e=t; for(let i=0;i<6&&e;i++){ const c=getComputedStyle(e), r=e.getBoundingClientRect(); out.push([e.tagName,e.className.slice(0,60),Math.round(r.width),e.scrollWidth,c.maxWidth,c.overflow,c.flex]); e=e.parentElement; } return [t.textContent,out]; }"""))
    await pg.screenshot(path='/app/memory/tests/_tt3.jpg',quality=40, clip={'x':860,'y':240,'width':560,'height':120})
    await b.close()
asyncio.run(main())
