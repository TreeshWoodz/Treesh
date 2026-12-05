import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT, REC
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
        for x in sys.argv[1:]:
            await pg.evaluate("(x)=>{ window.__npmx=JSON.parse(x); }", x)
            res=[]
            for i in range(3):
                await pg.wait_for_timeout(300); pr=pg.evaluate(REC, 700); await pg.wait_for_timeout(30); await tap('[data-testid=mini-player-expand-button]'); t=await pr
                t=[round(v,1) for v in t[2:]]; res.append(sum(1 for v in t if v>20)); await pg.wait_for_timeout(1100)
                await tap('[data-testid=now-playing-close-button]'); await pg.wait_for_timeout(1300)
            print(x,'slow frames per open',res)
        await b.close()
asyncio.run(main())
