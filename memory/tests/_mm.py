import asyncio, sys
from playwright.async_api import async_playwright
from modpow import EXE
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300])); pg.on('console',lambda m:errs.append('C '+m.text[:200]) if m.type in ('error','warning') else None)
        await pg.goto(sys.argv[1]); await pg.wait_for_timeout(8000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
        await pg.locator('[data-testid=studios-open-music] >> visible=true').first.tap(); await pg.wait_for_timeout(2000)
        print(await pg.evaluate("()=>[state.view, document.getElementById('modal').innerHTML.slice(0,200), document.getElementById('modal').className, document.querySelector('.toast,[data-testid*=toast]')&&document.querySelector('.toast,[data-testid*=toast]').textContent]"))
        await pg.screenshot(path='shots/mm.jpg',quality=40,type='jpeg')
        print(errs[:6])
asyncio.run(main())
