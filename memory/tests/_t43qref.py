# T1 iteration 43: reference - player queue sheet look on mobile
import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(2000)
        q=await pg.evaluate("()=>[...document.querySelectorAll('#np button')].filter(b=>b.getClientRects().length&&/queue|up next/i.test((b.getAttribute('aria-label')||'')+(b.dataset.testid||'')+b.textContent)).map(b=>b.dataset.testid||b.getAttribute('aria-label'))")
        print(q)
        if q: await pg.locator(f'#np [data-testid="{q[0]}"], #np [aria-label="{q[0]}"]').first.click(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/t43_queue_ref.jpg',quality=40,type='jpeg')
        print(await pg.evaluate("()=>{ const h=document.querySelector('[data-testid=queue-header]'); if(!h) return null; let p=h; for(let i=0;i<6&&p.parentElement;i++){ p=p.parentElement; } const r=h.getBoundingClientRect(); return [Math.round(r.top), getComputedStyle(h).backgroundColor]; }"))
asyncio.run(main())
