# T1 iteration 44: image studio launch sheet close animation + panel top drift
import asyncio, sys, json
from _t43h import *
SAMP=r"""()=>{window.__cl=[];const t0=performance.now();const f=()=>{const t=performance.now()-t0;const v=getComputedStyle(document.getElementById('view'));const bd=[...document.querySelectorAll('.pm-bd')].pop();const p=bd&&bd.querySelector('.pm-panel');
 window.__cl.push([Math.round(t),v.transform.replace(/matrix\(|\)/g,'').split(',').map(x=>(+x).toFixed(1))[4]||'none',(+v.opacity).toFixed(2),bd?bd.dataset.testid+'|'+bd.className.replace(/.*?(msh-\S+|is-out|closing)/,'$1').slice(0,30):null,p?Math.round(p.getBoundingClientRect().left):null,document.documentElement.className.match(/msh-\S+|ntc-on/g)]);if(t<1600)requestAnimationFrame(f)};requestAnimationFrame(f)}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for how in ['x','swipe','tapout']:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}; navigate('studios')}"); await pg.wait_for_timeout(1800)
            await pg.locator('[data-testid=studios-open-image]').first.click(); await pg.wait_for_timeout(1300)
            print(how,'closes on sheet:',await pg.evaluate("()=>[...document.querySelectorAll('.pm-bd [data-testid=popup-close]')].map(b=>[b.closest('.pm-bd').dataset.testid,b.getClientRects().length])"))
            await pg.evaluate(SAMP)
            if how=='x': await pg.locator('[data-testid=popup-close]:visible').last.click()
            elif how=='swipe': await touch_swipe(pg,40,300,360,305)
            else: await pg.evaluate("()=>history.back()")
            await pg.wait_for_timeout(1800)
            cl=await pg.evaluate("()=>window.__cl"); print('  ',[c for i,c in enumerate(cl) if i%6==0])
        print('ERRS',errs)
asyncio.run(main())
