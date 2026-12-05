import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
from _perfnp3 import OBS
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg)
        async def tap(sel):
            c=await pg.evaluate("(s)=>{ const r=document.querySelector(s).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }", sel)
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':c[0],'y':c[1]}]})
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        for i in range(2):
            await pg.evaluate(OBS.replace("type:'long-animation-frame'","type:'long-animation-frame'").replace("window.__loaf=[];","window.__loaf=[]; window.__t0=performance.now();"))
            await tap('[data-testid=mini-player-expand-button]'); await pg.wait_for_timeout(1000)
            print('OPEN',i, json.dumps(await pg.evaluate("()=>window.__loaf.splice(0)")))
            await tap('[data-testid=now-playing-close-button]'); await pg.wait_for_timeout(1200)
        await b.close()
asyncio.run(main())
