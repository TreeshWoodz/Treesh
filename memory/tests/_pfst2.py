import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ SONGS.slice(0,30).forEach(s=>state.favorites&&state.favorites.add&&state.favorites.add(s.id)); openProfile('favorites'); }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ const s=document.getElementById('profile-scroll'); s.scrollTop=900; }"); await pg.wait_for_timeout(600)
    r=await pg.evaluate("""()=>{ const p=document.getElementById('profile-panel'); const P=p.getBoundingClientRect(); const out=[['panel',Math.round(P.top),Math.round(P.left),Math.round(P.width),p.className.slice(0,60), getComputedStyle(p).getPropertyValue('--pfs-t')]];
      p.querySelectorAll('*').forEach(e=>{ const cs=getComputedStyle(e); if(cs.position==='sticky'||cs.position==='absolute'&&e.getBoundingClientRect().height>30&&e.getBoundingClientRect().top<300){ const r=e.getBoundingClientRect(); if(!r.height) return; out.push([cs.position,String(e.className).slice(0,50),e.id,Math.round(r.top),Math.round(r.height),cs.top,cs.paddingTop,cs.backgroundColor.slice(0,30)]); } }); 
      const tb=document.querySelector('#app header .topbar-surface'); if(tb){ const r=tb.getBoundingClientRect(); out.push(['topbar',Math.round(r.top),Math.round(r.bottom)]); } return out; }""")
    print(tag); print('\n'.join(map(str,r))); await pg.screenshot(path=f'/app/memory/tests/_pf2_{tag}.jpg',quality=40)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
