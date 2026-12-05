import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
import glob
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp in [(390,844,True),(1366,800,False)]:
            ctx=await b.new_context(viewport={'width':vp[0],'height':vp[1]}, is_mobile=vp[2], has_touch=vp[2])
            await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));"); pg=await ctx.new_page()
            await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(5000)
            await pg.evaluate("()=>openGameFrame('chainz')"); await pg.wait_for_timeout(800)
            q="()=>[...document.querySelectorAll('#game-frame .gf-head button, #game-frame .gf-head a')].map(e=>[e.dataset.testid, getComputedStyle(e).display, e.getAttribute('aria-label')])"
            print(vp, 'open', await pg.evaluate(q))
            await pg.screenshot(path=f'_gf_{vp[0]}_open.jpg', quality=40)
            await pg.evaluate("()=>gameFrameToggleMin()"); await pg.wait_for_timeout(600)
            print(vp, 'min', await pg.evaluate(q))
            await pg.screenshot(path=f'_gf_{vp[0]}_min.jpg', quality=40)
            await ctx.close()
        await b.close()
asyncio.run(main())
