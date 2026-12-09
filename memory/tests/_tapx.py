import asyncio, sys
from playwright.async_api import async_playwright
from modpow import EXE
URL=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await (p.webkit.launch() if len(sys.argv)>2 else p.chromium.launch(executable_path=EXE))
        ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300])); pg.on('console',lambda m:errs.append('C '+m.text[:200]) if m.type=='error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(8000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        async def st(t): print(t, await pg.evaluate("()=>[state.view, [...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid+':'+e.className.slice(0,40)).join(','), !!document.getElementById('ps-frame')||!!document.querySelector('#modal2 > *'), JSON.stringify(__LZ.done)]"))
        for card,btn in [('studios-open-image','#modal [data-testid=is-launch-start], #modal button:has-text("Create canvas")'),('studios-open-instrum','[data-testid=ix-launch-new]'),('studios-open-lyric','[data-testid=ls-new-blank]')]:
            await pg.evaluate("()=>{ if(state.view!=='studios') navigate('studios'); }"); await pg.wait_for_timeout(1200)
            await pg.locator(f'[data-testid={card}] >> visible=true').first.tap(); await pg.wait_for_timeout(1500); await st(card)
            l=pg.locator(btn).first
            try:
                await l.tap(timeout=5000); await pg.wait_for_timeout(2000); await st('  after '+btn[:30])
            except Exception as e:
                print('  tap fail',str(e)[:300]); await pg.screenshot(path=f'shots/tapx_{card}.jpg',quality=40,type='jpeg')
            await pg.screenshot(path=f'shots/tapx2_{card}.jpg',quality=40,type='jpeg')
            await pg.evaluate("()=>{ try{closeModal2()}catch(e){} try{closeModal()}catch(e){} try{ if(state.ls&&state.ls.open) lsClose(); }catch(e){} }"); await pg.wait_for_timeout(800)
        print('ERRS',errs[:6])
asyncio.run(main())
