import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>{ const v=document.getElementById('view'), cs=getComputedStyle(v); return [cs.transition, cs.animationName, cs.animationFillMode, v.getAnimations().map(a=>a.animationName||a.transitionProperty||a.constructor.name)]; }"))
        await pg.evaluate("()=>document.querySelector('[data-testid=studios-open-image]').click()"); await pg.wait_for_timeout(60)
        print(await pg.evaluate("()=>{ const v=document.getElementById('view'), cs=getComputedStyle(v); return [cs.transition, cs.transform, v.getAnimations().map(a=>(a.animationName||a.transitionProperty)+':'+a.playState)]; }"))
asyncio.run(main())
