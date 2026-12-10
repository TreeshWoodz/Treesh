import asyncio
from _t43h import async_playwright, EXE, open_ctx
JS="""()=>{ const nx=document.querySelector('[data-act=wn-next]'); let box=nx; while(box&&box.getBoundingClientRect().height<250) box=box.parentElement; if(!box) return 'nobox'; const b=box.getBoundingClientRect(); const out=[]; box.querySelectorAll('*').forEach(e=>{ if(!e.textContent.trim()||e.children.length>1) return; const r=e.getBoundingClientRect(); if(!r.width||r.left>b.right||r.right<b.left) return; const sl=e.closest('[aria-hidden=true]'); if(sl) return; if(e.scrollWidth>e.clientWidth+2&&!/clamp|truncate/.test(e.className)) out.push([e.tagName,e.className.toString().slice(0,80),e.textContent.slice(0,22),e.scrollWidth,e.clientWidth]); }); return [box.className.toString().slice(0,60), out.slice(0,6)]; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            ctx,pg,errs=await open_ctx(p,b,mob)
            for i in range(13):
                r=await pg.evaluate(JS)
                if r[1]: print(mob,i,r)
                if i==3: await pg.screenshot(path='shots/wn%d.jpg'%mob,quality=40,type='jpeg')
                await pg.evaluate("()=>{ const n=document.querySelector('[data-act=wn-next]'); n&&n.click(); }"); await pg.wait_for_timeout(700)
            await ctx.close()
        await b.close()
asyncio.run(main())
