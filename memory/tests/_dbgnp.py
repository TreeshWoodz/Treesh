import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1280,'height':620})
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); }"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='_np_d0.jpg', quality=45)
        await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='_np_d2.jpg', quality=45)
        print(await pg.evaluate("()=>{ const n=document.querySelector('#np > *'); const cs=getComputedStyle(n); const r=n.getBoundingClientRect(); return [n.className.slice(0,200), cs.position, cs.zIndex, r.x,r.y,r.width,r.height, getComputedStyle(document.querySelector('header')).zIndex, document.querySelector('#mini > *') && getComputedStyle(document.querySelector('#mini > *')).display] }"))
        await b.close()
asyncio.run(main())
