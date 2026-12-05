import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=1)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ document.querySelector('[data-testid=mini-player-expand-button]').click(); }")
        for i,t in enumerate([60,120,120,150,200]):
            await pg.wait_for_timeout(t); await pg.screenshot(path=f'/app/memory/tests/_npm_o{i}.jpg', quality=35)
        await pg.wait_for_timeout(600)
        print('open state', await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'); return [r.className.match(/np\\S*/g), r.getAttribute('style').slice(-120), document.documentElement.classList.contains('np-cover'), document.querySelector('#np .np9-stage').getAttribute('style')]; }"))
        await pg.evaluate("()=>{ document.querySelector('[data-testid=now-playing-close-button]').click(); }")
        for i,t in enumerate([50,90,90,120]):
            await pg.wait_for_timeout(t); await pg.screenshot(path=f'/app/memory/tests/_npm_c{i}.jpg', quality=35)
        await pg.wait_for_timeout(500)
        print('closed', await pg.evaluate("()=>[!!document.querySelector('#np .np9'), document.body.style.position, document.documentElement.classList.contains('np-cover')]"), errs)
        await b.close()
asyncio.run(main())
