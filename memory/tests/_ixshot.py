import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1400,'height':860})
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>navigate('instrum')"); await pg.wait_for_timeout(1500)
        await pg.get_by_text('New project').first.click(timeout=3000); await pg.wait_for_timeout(2000)
        await pg.hover('[data-testid=instrum-metronome]'); await pg.wait_for_timeout(400)
        print(await pg.evaluate("()=>['ix-loop','ix-export','instrum-metronome'].map(t=>t+': '+getComputedStyle(document.querySelector('[data-testid='+t+']')).boxShadow.slice(0,90))"))
        await pg.screenshot(path='/app/memory/tests/_ix_glow.jpg', quality=50, clip={'x':280,'y':0,'width':1120,'height':300})
        await b.close()
asyncio.run(main())
