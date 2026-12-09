import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1300)
        await pg.locator('[data-testid=profile-status-add] >> visible=true').first.tap(); await pg.wait_for_timeout(300)
        for i in range(4):
            print(await pg.evaluate("()=>[...document.querySelectorAll('#pfb .pfb-l button')].map(b=>[...b.querySelectorAll('svg')].map(s=>(s.getAttribute('class')||'').replace('lucide ','')+':'+getComputedStyle(s).opacity).join(','))"))
            await pg.wait_for_timeout(400)
        await pg.screenshot(path='shots/spx.jpg',quality=40,type='jpeg')
        await pg.mouse.dblclick(80,600); await pg.wait_for_timeout(600)
        print(errs[:3])
asyncio.run(main())
