import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for w in [1440,1100]:
            ctx=await b.new_context(viewport={'width':w,'height':860})
            await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
            await pg.screenshot(path=f'_dl_{w}_a.jpg', quality=45, clip={'x':0,'y':0,'width':w,'height':110})
            await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'_dl_{w}_b.jpg', quality=45)
            print(w, await pg.evaluate("()=>[...document.querySelectorAll('.dl-c')].map(c=>[c.className.slice(0,40), c.classList.contains('dl-off'), c.querySelectorAll('.dl-b').length])"))
            await pg.evaluate("()=>{ closeNP(); }"); await pg.wait_for_timeout(600)
            await pg.evaluate("()=>openGameFrame('chainz')"); await pg.wait_for_timeout(1000)
            await pg.screenshot(path=f'_dl_{w}_c.jpg', quality=45, clip={'x':0,'y':0,'width':w,'height':80})
            print(w, await pg.evaluate("()=>[...document.querySelectorAll('.dl-c')].map(c=>[c.className.slice(0,40), c.classList.contains('dl-off'), c.querySelectorAll('.dl-b').length])"), errs[:3])
            await ctx.close()
        await b.close()
asyncio.run(main())
