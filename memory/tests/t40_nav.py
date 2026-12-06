# iteration_40: mobile nav look while a profile is open
import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
from t40_verify import SEED
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); await ctx.add_init_script(INIT); await ctx.add_init_script(SEED)
    pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(6500)
    await pg.screenshot(path='/app/memory/tests/_t40_nav_home.jpg',quality=50,clip={'x':0,'y':740,'width':390,'height':104})
    await pg.evaluate("()=>sxOpenProfile('bobby')"); await pg.wait_for_timeout(2500)
    await pg.screenshot(path='/app/memory/tests/_t40_nav_prof.jpg',quality=50,clip={'x':0,'y':740,'width':390,'height':104})
    print(await pg.evaluate("""()=>{ const it=[...document.querySelectorAll('#mobile-nav .gl-bnav-item')]; return it.slice(0,3).map(e=>{ const r=e.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); let o=1,x=e; while(x){ o*=+getComputedStyle(x).opacity; x=x.parentElement; } return [Math.round(r.top), o.toFixed(2), h&&(h.closest('#mobile-nav')?'nav':(h.id||h.className).toString().slice(0,60))]; }); }"""))
    await b.close()
asyncio.run(main())
