import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for pre,sel in [("()=>navigate('studios')","[data-testid=studios-open-image]"),("()=>navigate('home')","header [aria-label=Search]"),("()=>openProfile()","[data-testid=profile-status-add]")]:
            await pg.evaluate(pre); await pg.wait_for_timeout(1500)
            print(sel, await pg.evaluate("""(s)=>{ const es=[...document.querySelectorAll(s)]; return es.map(e=>{ const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); const cs=getComputedStyle(e); return {r:[r.top,r.left,r.width,r.height].map(Math.round), hit: t===e||e.contains(t), hitEl: t&&(t.id||t.dataset.testid||t.className.toString().slice(0,60)), anim:e.getAnimations({subtree:false}).length, pe:cs.pointerEvents}; }); }""",sel))
            try:
                await pg.locator(sel).first.click(timeout=3000); print('  clicked OK')
            except Exception as ex: print('  ', str(ex).split('Call log')[1][:600] if 'Call log' in str(ex) else str(ex)[:300])
asyncio.run(main())
