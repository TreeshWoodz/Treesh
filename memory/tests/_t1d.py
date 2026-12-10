import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.set_viewport_size({'width':390,'height':844})
        await pg.evaluate("()=>navigate(mkHome())"); await pg.wait_for_timeout(2000)
        print(await pg.evaluate("""()=>[...document.querySelectorAll('.wn-viewport h3')].filter(e=>e.textContent.includes('REPLAY')||e.textContent.includes('Still')).map(e=>{e.scrollIntoView({block:'center'}); const q=e.getBoundingClientRect(); return [e.outerHTML.slice(0,400), Math.round(q.width), Math.round(q.height), getComputedStyle(e).zoom, getComputedStyle(e).wordBreak, getComputedStyle(e).overflowWrap]})"""))
        await pg.evaluate("()=>{const e=[...document.querySelectorAll('.wn-viewport h3')].find(e=>e.textContent.includes('Still')); e&&e.closest('.wn-viewport').scrollIntoView({block:'center'});}"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/t1_wn.jpg',quality=40,type='jpeg')
        await b.close()
asyncio.run(main())
