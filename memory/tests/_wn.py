import asyncio
from _t43h import async_playwright, EXE, open_ctx
JS="""()=>{ const out=[]; const root=document.querySelector('#view'); root.querySelectorAll('*').forEach(e=>{ if(e.children.length||!e.textContent.trim()) return; const r=e.getBoundingClientRect(); if(!r.width) return; const box=e.closest('[class*=wn], [data-testid*=whats], [data-testid*=wn]'); if(!box) return; const b=box.getBoundingClientRect(); if(r.right>b.right+1||e.scrollWidth>e.clientWidth+2) out.push([e.tagName,e.className.toString().slice(0,70),e.textContent.slice(0,22),Math.round(r.right),Math.round(b.right),box.className.toString().slice(0,40)]); }); return out.slice(0,10); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            ctx,pg,errs=await open_ctx(p,b,mob)
            for i in range(12):
                r=await pg.evaluate(JS)
                if r: print(mob,i,r)
                await pg.evaluate("()=>{ const n=document.querySelector('[data-act=wn-next]'); n&&n.click(); }"); await pg.wait_for_timeout(700)
            await ctx.close()
        await b.close()
asyncio.run(main())
