import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,False)
        print(await pg.evaluate("""()=>{ const h=[...document.querySelectorAll('.wn-viewport h3')].find(h=>h.textContent.trim()==='PrettyBoyQuen'&&!h.classList.contains('wnj-t')); const o=[]; let e=h; for(let i=0;i<6&&e;i++){ const r=e.getBoundingClientRect(); o.push([e.tagName,e.className.toString().slice(0,120),Math.round(r.left),Math.round(r.width),getComputedStyle(e).display,getComputedStyle(e).position]); e=e.parentElement; } const pnl=h.closest('article,section,div.wn-slide,[class*=slide]'); return o; }"""))
        await b.close()
asyncio.run(main())
