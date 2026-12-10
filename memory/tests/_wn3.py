import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.wait_for_timeout(1500); print(await pg.evaluate("()=>[...document.querySelectorAll('.wn-viewport h1, .wn-viewport h2, .wn-viewport h3')].map(h=>[h.tagName,h.className.toString().slice(0,90),h.textContent.trim().slice(0,30),h.style.zoom,h.scrollWidth,h.clientWidth])"))
        await b.close()
asyncio.run(main())
