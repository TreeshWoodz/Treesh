import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ SONGS.slice(0,30).forEach(s=>state.favorites.add(s.id)); openProfile('favorites'); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ document.getElementById('profile-scroll').scrollTop=900; }"); await pg.wait_for_timeout(600)
        print(await pg.evaluate("()=>{ const p=document.getElementById('profile-panel'), t=p.querySelector('.pfp-tabs'), c=getComputedStyle(t,'::before'); return [p.classList.contains('pf-stuck'), t.className, getComputedStyle(t.querySelector('.pfp-seg')).backgroundColor, getComputedStyle(t.querySelector('.pfp-seg')).backdropFilter, getComputedStyle(t.querySelector('.pfp-seg')).opacity]; }"))
        await b.close()
asyncio.run(main())
