import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT, REC
async def main():
    rate=float(sys.argv[1]) if len(sys.argv)>1 else 4
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        async def tap(sel):
            c=await pg.evaluate("(s)=>{ const r=document.querySelector(s).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }", sel)
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':c[0],'y':c[1]}]})
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        async def measure(sel,label,ms):
            await pg.wait_for_timeout(300)
            pr=pg.evaluate(REC, ms); await pg.wait_for_timeout(30); await tap(sel); t=await pr
            t=[round(x,1) for x in t[1:]]; long=[x for x in t if x>34]
            print(label,'frames',len(t),'max',max(t) if t else 0,'>34ms',len(long),'sum_long',round(sum(long)), t[:30])
        for i in range(3):
            await measure('[data-testid=mini-player-expand-button]',f'open{i}',900); await pg.wait_for_timeout(1200)
            await measure('[data-testid=now-playing-close-button]',f'close{i}',800); await pg.wait_for_timeout(1200)
        await b.close()
asyncio.run(main())
