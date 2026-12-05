import asyncio,time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
from t10_mobile import seed, GEO
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp in ({'width':390,'height':844},{'width':768,'height':1024}):
            ctx=await b.new_context(viewport=vp,has_touch=True,is_mobile=True); await ctx.add_init_script(seed(60000))
            pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
            print(vp['width'],'start',await pg.evaluate(GEO))
            await pg.mouse.wheel(0,1500); await pg.evaluate("window.scrollBy(0,1500)"); await pg.wait_for_timeout(1200)
            print(vp['width'],'scrolled',await pg.evaluate(GEO))
            await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(1200)
            print(vp['width'],'back',await pg.evaluate(GEO))
            await pg.evaluate("navigate('studios')"); await pg.wait_for_timeout(1200); print(vp['width'],'studios',await pg.evaluate(GEO))
            await pg.screenshot(path=f'/app/memory/tests/_t10_sc_{vp["width"]}.jpg',quality=40)
            await ctx.close()
        await b.close()
asyncio.run(main())
