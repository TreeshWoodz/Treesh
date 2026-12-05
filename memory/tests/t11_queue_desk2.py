# iteration_37: desktop queue opened at body scrollTop 0 (programmatic) + play/pause while open + compact header
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(1300)
        await pg.screenshot(path='/app/memory/tests/_t11_d_open0.jpg',quality=40)
        info=await pg.evaluate("""()=>{ const p=document.querySelector('#queue .queue-panel').getBoundingClientRect(); return {pl:Math.round(p.left), st:document.querySelector('#np .np9-body').scrollTop, parts:[...document.querySelectorAll('#np .np9-art, #np .np9-meta, #np .np9-dock, #np .np9-acts')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(); return [e.className.split(' ')[0],Math.round(r.left),Math.round(r.right),Math.round(r.top),Math.round(r.bottom)];})}; }""")
        print('open0',info)
        print('overlap?', [x for x in info['parts'] if x[2]>info['pl']])
        was=await pg.evaluate("()=>state.playing")
        await pg.locator('#np-pp').click(timeout=5000); await pg.wait_for_timeout(600)
        print('pause toggled', was, '->', await pg.evaluate("()=>state.playing"))
        # scroll body while queue open
        await pg.mouse.move(500,600); await pg.mouse.wheel(0,600); await pg.wait_for_timeout(700)
        print('after wheel st', await pg.evaluate("()=>document.querySelector('#np .np9-body').scrollTop"))
        await pg.screenshot(path='/app/memory/tests/_t11_d_wheel.jpg',quality=40)
        # resize to 1100
        await pg.set_viewport_size({'width':1100,'height':800}); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/app/memory/tests/_t11_d_1100.jpg',quality=40)
        print('1100',await pg.evaluate("""()=>{ const p=document.querySelector('#queue .queue-panel').getBoundingClientRect(), r=document.querySelector('#np .np9').getBoundingClientRect(); return [Math.round(p.left),Math.round(p.right),Math.round(p.width),Math.round(r.left),Math.round(r.right), [...document.querySelectorAll('#np .np9-art, #np .np9-meta, #np .np9-dock')].map(e=>Math.round(e.getBoundingClientRect().right))]; }"""))
        await b.close()
asyncio.run(main())
