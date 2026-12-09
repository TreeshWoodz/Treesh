import asyncio, sys
from playwright.async_api import async_playwright
from modpow import EXE
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for k in ['photocap','instrum']:
            ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
            await pg.goto(f'{sys.argv[1]}/studio/{k}.html'); await pg.wait_for_timeout(200); await pg.screenshot(path=f'shots/sp_{k}0.jpg',quality=40,type='jpeg')
            await pg.wait_for_timeout(10000)
            print(k, pg.url, await pg.evaluate("()=>[state.view, [...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid).join(','), JSON.stringify(__LZ.done)]"), errs[:3])
            await pg.screenshot(path=f'shots/sp_{k}.jpg',quality=40,type='jpeg'); await ctx.close()
        await b.close()
asyncio.run(main())
