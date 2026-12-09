import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch(); ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        for i,html in enumerate(['<div id="t1" class="z-[213]">a</div>','<div id="t2" class="pm-bd z-[214]"><div class="pm-panel">x</div></div>','<div id="t3" class="pm-bd z-[215]"><div class="pm-panel te-sheet">x</div></div>']):
            await pg.evaluate("(h)=>document.body.insertAdjacentHTML('beforeend',h)",html); await pg.wait_for_timeout(900)
            print(html[:40], await pg.evaluate("(i)=>{ const e=document.getElementById('t'+(i+1)); const z=getComputedStyle(e).zIndex; return [z, e.className]; }",i))
        await b.close()
asyncio.run(main())
