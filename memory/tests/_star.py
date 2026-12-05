import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>toast('+50 Starlites','Daily reward · Come back tomorrow for more',{star:true})"); await pg.wait_for_timeout(900)
    r=await pg.evaluate("""()=>{ const x=[...document.querySelectorAll('[data-act="nav-notif-close"]')].filter(e=>e.getClientRects().length)[0]; if(!x) return 'nox'; const R=x.getBoundingClientRect(); const e=document.elementFromPoint(R.left+R.width/2,R.top+R.height/2); const c=x.closest('.nnr-card,.nav-notif-card').getBoundingClientRect(), h=x.closest('.topbar-surface,#mobile-nav'); const H=h?h.getBoundingClientRect():null; return {x:[R.left|0,R.top|0,R.width|0], hit:x.contains(e)?'ok':(e&&e.className&&String(e.className).slice(0,50)), card:[c.left|0,c.top|0,c.width|0,c.height|0], host:H?[H.left|0,H.top|0,H.width|0,H.height|0]:null}; }""")
    print(tag,r); await pg.screenshot(path=f'/app/memory/tests/_star_{tag}.jpg',quality=45)
    try:
        await pg.locator('[data-act="nav-notif-close"]:visible').first.click(timeout=3000); await pg.wait_for_timeout(900)
        print(tag,'after close',await pg.evaluate("()=>[...document.querySelectorAll('.nnr-card,.nav-notif-card')].filter(e=>e.getClientRects().length&&getComputedStyle(e).opacity>0.1).length"))
    except Exception as e: print(tag,'click fail',str(e)[:300])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
