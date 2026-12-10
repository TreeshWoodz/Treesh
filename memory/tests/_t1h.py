import asyncio
from _t43h import *
Q="""()=>{const t=document.querySelector('[data-testid=settings-tabs]'); const r=t.getBoundingClientRect(); const bs=[...t.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>{const q=e.getBoundingClientRect(); return [e.textContent.trim().slice(0,12), Math.round(q.left), Math.round(q.right)]});
 return {bar:[Math.round(r.left),Math.round(r.right)], sl:t.scrollLeft, sw:t.scrollWidth, cw:t.clientWidth, ov:getComputedStyle(t).overflowX, first:bs[0], last:bs[bs.length-1], stuck:t.classList.contains('is-stuck'), clipped:bs.filter(b=>b[1]<r.left-1||b[2]>r.right+1).map(b=>b[0])}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for w in (1440,1280,1920):
            ctx=await b.new_context(viewport={'width':w,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',PROF))
            pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
            await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1500)
            print(w,'top', await pg.evaluate(Q))
            await pg.mouse.move(w//2,500); await pg.mouse.wheel(0,1500); await pg.wait_for_timeout(900)
            print(w,'scrolled', await pg.evaluate(Q))
            if w==1440: await pg.screenshot(path='shots/t1_set_top.jpg',quality=40,type='jpeg',clip={'x':250,'y':0,'width':1190,'height':200})
            await ctx.close()
        await b.close()
asyncio.run(main())
