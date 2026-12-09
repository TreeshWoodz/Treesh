# T1 iteration 43: swipe-down mechanics on song menu vs backdrops
import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for js in ["()=>openSongMenu(SONGS[0].id)","()=>openBackdrops()","()=>openSongMenu(SONGS[0].id)"]:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(600); await pg.evaluate(js); await pg.wait_for_timeout(1000)
            cdp=await ctx.new_cdp_session(pg); y0=300
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':195,'y':y0}]})
            for i in range(1,6): await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':195,'y':y0+i*30}]}); await pg.wait_for_timeout(20)
            st=await pg.evaluate("()=>{ const p=[...document.querySelectorAll('.pm-panel')].pop(); return [p&&p.style.transform, p&&p.className.match(/\\b(msh-drag|qs-drag|[a-z-]*drag[a-z-]*)\\b/g), document.documentElement.className.match(/msh-[a-z]+/g)]; }")
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(800)
            print(js,'mid-drag',st,'closed',not await is_open(pg))
asyncio.run(main())
