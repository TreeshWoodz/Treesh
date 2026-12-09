import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch(headless=False); ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        R="()=>new Promise(r=>{ let n=0; const t0=performance.now(); const f=()=>{ n++; if(performance.now()-t0<1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); setTimeout(()=>r('timeout '+n),3000); })"
        print('home raf', await pg.evaluate(R))
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1000); print('studios raf', await pg.evaluate(R))
        await pg.evaluate("()=>document.querySelector('#view [data-testid=studios-open-lyric]').click()"); await pg.wait_for_timeout(1500); print('lf raf', await pg.evaluate(R))
        await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(800)
        t=await pg.evaluate("()=>{ const t0=performance.now(); __lzNeed('photocap'); return performance.now()-t0; }"); print('chunk ms',t)
        print('after chunk raf', await pg.evaluate(R))
        await pg.evaluate("()=>document.querySelector('#view [data-testid=studios-open-image]').click()"); await pg.wait_for_timeout(1500); print('pc raf', await pg.evaluate(R))
        await b.close()
asyncio.run(main())
