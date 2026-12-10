import asyncio, sys
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (False,):
            ctx,pg,errs=await open_ctx(p,b,mob)
            for i in range(14):
                t=await pg.evaluate("()=>{ const s=document.querySelector('.wn-viewport [aria-hidden=false], .wn-viewport .is-active, .wn-viewport .on'); return s?s.textContent.slice(0,200):''; }")
                h=await pg.evaluate("()=>{ const v=document.querySelector('.wn-viewport').getBoundingClientRect(); return [...document.querySelectorAll('.wn-viewport h3')].filter(h=>{ const r=h.getBoundingClientRect(); return r.width&&r.left>=v.left-2&&r.right<=v.right+2; }).map(h=>[h.textContent.trim(),h.className.slice(0,30),h.style.zoom,Math.round(h.getBoundingClientRect().width),h.clientWidth,h.scrollWidth,getComputedStyle(h).opacity,getComputedStyle(h).visibility]) }")
                if any('PrettyBoyQuen'==x[0] for x in h):
                    print(mob,h); await pg.screenshot(path='shots/wnq%d.jpg'%mob,quality=40,type='jpeg'); break
                await pg.evaluate("()=>{ const n=document.querySelector('[data-act=wn-next]'); n&&n.click(); }"); await pg.wait_for_timeout(900)
            await ctx.close()
        await b.close()
asyncio.run(main())
