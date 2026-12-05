import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for gl in ['', "localStorage.setItem('treesh_glass',JSON.stringify(false));"]:
            ctx=await b.new_context(**p.devices['iPhone 13'])
            await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_notif_bottom','true'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));"+gl)
            pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(8000)
            await pg.evaluate("()=>{ document.querySelectorAll('#toast > *').forEach(e=>e.remove()); clearNavNotify(); }"); await pg.wait_for_timeout(800)
            await pg.evaluate("()=>toast('Added to playlist','Late Night')"); await pg.wait_for_timeout(900)
            print(await pg.evaluate("""()=>{ const n=document.getElementById('mobile-nav').getBoundingClientRect(), c=document.querySelector('#nav-notif-row-bottom .nnr-card').getBoundingClientRect(), bt=document.querySelector('#mobile-nav .gl-bnav-item').getBoundingClientRect(); return {gapTop:+(c.top-n.top).toFixed(1), gapSide:+(c.left-n.left).toFixed(1), gapBtn:+(bt.top-c.bottom).toFixed(1), glass:document.documentElement.classList.contains('gl-on')} }"""))
            await pg.screenshot(path=f'_nb_pad{1 if gl else 0}.jpg', quality=50, clip={'x':0,'y':560,'width':390,'height':284})
            await ctx.close()
        await b.close()
asyncio.run(main())
