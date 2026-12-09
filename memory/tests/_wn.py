import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in [True,False]:
            ctx,pg,errs=await open_ctx(p,b,mob); await pg.wait_for_timeout(800)
            print(mob, await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^=whats-new]')].filter(e=>e.getClientRects().length).map(e=>{ const c=getComputedStyle(e); let a=e, chain=[]; while(a&&a!==document.body){ const s=getComputedStyle(a); if(s.backdropFilter!=='none'||s.webkitBackdropFilter!=='none'||s.filter!=='none'||s.transform!=='none'||s.opacity!=='1'||s.isolation!=='auto'||s.willChange!=='auto'||s.overflow!=='visible'&&s.overflow!=='') chain.push((a.id||a.className.toString().slice(0,30))+' bf='+(s.webkitBackdropFilter||s.backdropFilter)+' f='+s.filter+' t='+s.transform.slice(0,15)+' o='+s.opacity+' wc='+s.willChange); a=a.parentElement; } return [e.dataset.testid, c.backgroundColor, c.webkitBackdropFilter||c.backdropFilter, chain.slice(0,6)]; })"""))
            await ctx.close()
asyncio.run(main())
