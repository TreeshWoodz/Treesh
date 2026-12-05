import asyncio
from playwright.async_api import async_playwright
exec(open('t_gnp_pill.py').read().split('R=[]')[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(4000)
        print(await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid=nav-settings]')].map(e=>({vis:!!e.offsetParent,tag:e.tagName,cls:e.className,r:JSON.stringify(e.getBoundingClientRect())}))"""))
        await pg.click('[data-testid=nav-game]'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid=nav-settings]')].map(e=>{const r=e.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {vis:!!e.offsetParent,cls:e.className,r:JSON.stringify(r),hit:h?h.outerHTML.slice(0,200):null}})"""))
        print(await pg.evaluate("()=>[...document.querySelectorAll('aside .gl-nav-item, nav .gl-nav-item')].map(e=>e.dataset.testid+':'+!!e.offsetParent)"))
        await pg.screenshot(path='_gnp_game.jpg',quality=40)
        await b.close()
asyncio.run(main())
