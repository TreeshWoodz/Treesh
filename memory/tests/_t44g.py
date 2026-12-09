# T1 iteration 44: notifications swipe-right close on phones + null anchor more menu
import asyncio, sys, json
from _t43h import *
OPEN="()=>!!document.querySelector('#nt-root:not(.is-out) .nt-panel')"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>navigate('home')"); await pg.wait_for_timeout(1000)
        for (y,label) in [(110,'head-buttons-row'),(168,'title row'),(300,'body'),(500,'body-low')]:
            if not await pg.evaluate(OPEN):
                await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1300)
            hit=await pg.evaluate(f"()=>{{const e=document.elementFromPoint(150,{y});return e?(e.className||e.tagName).toString().slice(0,50)+' | '+(e.closest('input,textarea,.nt-seg,.nt-tabs,.overflow-x-auto,.nt-menu,.nt-row-wrap')?'EXCLUDED':'ok'):null}}")
            await touch_swipe(pg,100,y,370,y+4,steps=10); await pg.wait_for_timeout(500)
            print(label,y,hit,'closed:',not await pg.evaluate(OPEN), 'ntc',await pg.evaluate("()=>document.documentElement.classList.contains('ntc-on')"))
        if not await pg.evaluate(OPEN):
            await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1300)
        e0=len(errs)
        print('9 ntcMoreMenu(null):',await pg.evaluate("()=>{try{ntcMoreMenu(null);return 'ok'}catch(e){return 'THROW '+e.message}}"))
        await pg.wait_for_timeout(500)
        print('   menu shown:',await pg.evaluate("()=>{const m=document.querySelector('[data-testid=notifications-more-menu]');return m&&m.getClientRects().length?(r=>[r.top,r.left].map(Math.round))(m.getBoundingClientRect()):null}"),errs[e0:])
        print('   ntcMenuAt(null):',await pg.evaluate("()=>{try{ntcMenuAt(null);return 'ok'}catch(e){return 'THROW '+e.message}}"))
        await pg.screenshot(path='/tmp/t44_ntnull.jpg',quality=40,type='jpeg')
        print('ERRS',errs)
asyncio.run(main())
