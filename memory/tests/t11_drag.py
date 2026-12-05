# iteration_37: drag-reorder in the in-player queue (desktop mouse + phone touch emulation via pointer events)
import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(1500)
        h=await pg.evaluate("()=>{ const r=document.querySelector('#queue [data-reorder=queue] [data-rid]'); const hs=[...r.querySelectorAll('*')].filter(e=>/drag|grip|handle/i.test(e.className+' '+(e.dataset.testid||'')+' '+Object.keys(e.dataset).join(' '))).map(e=>e.tagName+'.'+String(e.className).slice(0,40)+'|'+(e.dataset.testid||'')); return hs; }")
        print('handles',h)
        order0=await pg.evaluate("()=>[...document.querySelectorAll('#queue [data-reorder=queue] [data-rid]')].slice(0,5).map(e=>e.dataset.rid)")
        hb=await pg.evaluate("()=>{ const rows=[...document.querySelectorAll('#queue [data-reorder=queue] [data-rid]')]; const g=e=>{const x=e.querySelector('[data-drag],[data-handle],.drag-handle,[class*=grip],[class*=handle]')||e.firstElementChild; const r=x.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];}; return [g(rows[2]), g(rows[4])]; }")
        await pg.mouse.move(*hb[0]); await pg.mouse.down(); await pg.wait_for_timeout(250)
        for i in range(1,11): await pg.mouse.move(hb[0][0], hb[0][1]+(hb[1][1]-hb[0][1]+20)*i/10); await pg.wait_for_timeout(40)
        await pg.mouse.up(); await pg.wait_for_timeout(800)
        order1=await pg.evaluate("()=>[...document.querySelectorAll('#queue [data-reorder=queue] [data-rid]')].slice(0,5).map(e=>e.dataset.rid)")
        print('before',order0); print('after ',order1); print('REORDERED' if order0!=order1 else 'NOT REORDERED', 'queue still open:', await pg.evaluate("()=>state.queueOpen && document.getElementById('queue').classList.contains('nq')"))
        await b.close()
asyncio.run(main())
