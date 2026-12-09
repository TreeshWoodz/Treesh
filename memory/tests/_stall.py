import asyncio, sys
from playwright.async_api import async_playwright
from modpow import EXE
URL=sys.argv[1]; ENG=sys.argv[2] if len(sys.argv)>2 else 'chromium'
async def main():
    async with async_playwright() as p:
        b=await (p.webkit.launch() if ENG=='webkit' else p.chromium.launch(executable_path=EXE))
        ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300])); pg.on('console',lambda m:errs.append('C '+m.text[:200]) if m.type=='error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(8000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
        cards=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-testid^=studios-open]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.testid)")
        print(cards)
        for c in cards:
            await pg.locator(f'[data-testid={c}] >> visible=true').first.tap(); await pg.wait_for_timeout(1800)
            print(c, await pg.evaluate("()=>[state.view, [...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid).join(','), !!document.querySelector('#ls.is-open, #ls > *'), JSON.stringify(window.__LZ&&__LZ.done)]"))
            await pg.evaluate("()=>{ try{closeModal()}catch(e){} try{lsClose&&lsClose()}catch(e){} if(state.view!=='studios') navigate('studios'); }"); await pg.wait_for_timeout(900)
        print('ERRS',errs[:8])
asyncio.run(main())
