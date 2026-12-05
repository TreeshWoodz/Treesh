import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
LOG="""(ms)=>new Promise(res=>{ const out=[]; const t0=performance.now(); function f(n){ const r=document.querySelector('#np .np9'), a=r&&r.querySelector('.np9-art'), m=document.querySelector('#mini [data-act="mini-open"] > div:first-child');
  if(r){ const rr=r.getBoundingClientRect(), ar=a?a.getBoundingClientRect():null; out.push([Math.round(n-t0), Math.round(rr.top), ar?[Math.round(ar.left),Math.round(ar.top),Math.round(ar.width)]:null, getComputedStyle(r.querySelector('.np9-col')||r).opacity.slice(0,4)]); } else out.push([Math.round(n-t0),'gone']);
  if(n-t0<ms) requestAnimationFrame(f); else res({out, mini:m?(x=>[Math.round(x.left),Math.round(x.top),Math.round(x.width)])(m.getBoundingClientRect()):null}); } requestAnimationFrame(f); })"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        pr=pg.evaluate(LOG,800); await pg.evaluate("()=>document.querySelector('[data-testid=mini-player-expand-button]').click()")
        r=await pr; print('mini cover',r['mini']); print('OPEN',r['out'])
        await pg.wait_for_timeout(800)
        pr=pg.evaluate(LOG,500); await pg.evaluate("()=>document.querySelector('[data-testid=now-playing-close-button]').click()")
        r=await pr; print('CLOSE',r['out'], 'mini', r['mini'])
        await b.close()
asyncio.run(main())
