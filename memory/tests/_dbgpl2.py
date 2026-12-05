import asyncio, json, sys
from playwright.async_api import async_playwright
from _dbgpl import SEED, EXE
async def run(b,vp,tag):
    ctx=await b.new_context(viewport=vp, has_touch=vp['width']<600)
    await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
    pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate(SEED)
    await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{ const s=document.querySelector('[data-testid=lib-playlists-row]'); s&&s.scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'/app/memory/tests/_pl2_lib_{tag}.jpg', quality=45)
    await pg.evaluate("()=>{ state.plOrigin='playlists'; navigate('playlist','p1'); }"); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'/app/memory/tests/_pl2_det_{tag}.jpg', quality=45)
    print(tag, await pg.evaluate("()=>[...document.querySelectorAll('.plx')].slice(0,3).map(c=>{ const st=c.querySelector('.plx-stage').getBoundingClientRect(), f=c.querySelector('.plx-0').getBoundingClientRect(), m=c.querySelector('.plx-meta b').getBoundingClientRect(); return [Math.round(c.getBoundingClientRect().width), Math.round(st.bottom), Math.round(f.bottom), Math.round(m.top)]; })"))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp,tag in [({'width':390,'height':844},'m'),({'width':1100,'height':800},'d11'),({'width':1920,'height':1000},'d19')]:
            await run(b,vp,tag)
        await b.close()
asyncio.run(main())
