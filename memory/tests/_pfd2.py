import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>pfxOwnMax(true)"); await pg.wait_for_timeout(1500); await pg.screenshot(path='shots/pfd3.jpg',quality=40,type='jpeg')
        print(await pg.evaluate("()=>{ const sb=document.querySelector('#app aside.nav-glass'); const pp=document.getElementById('profile-panel'); return [getComputedStyle(sb).opacity, getComputedStyle(sb).filter, pp.getBoundingClientRect().toJSON()] }"))
        print(errs[:5]); await b.close()
asyncio.run(main())
