import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.tap(); await pg.wait_for_timeout(1300)
        print(await pg.evaluate("()=>[document.documentElement.classList.contains('ntc-on'), getComputedStyle(document.getElementById('view')).opacity, document.querySelector('#nt-root .nt-panel').getBoundingClientRect().toJSON()]"))
        await pg.screenshot(path='shots/ntm1.jpg',quality=40,type='jpeg')
        await pg.locator('[data-testid=notifications-more-btn]').tap(); await pg.wait_for_timeout(700); await pg.screenshot(path='shots/ntm2.jpg',quality=40,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        # swipe right on header
        cdp=await ctx.new_cdp_session(pg)
        async def tp(t,x,y): await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y}] if t!='touchEnd' else []})
        await tp('touchStart',60,200)
        for i in range(1,11): await tp('touchMove',60+i*22,202); await pg.wait_for_timeout(16)
        await tp('touchEnd',0,0); await pg.wait_for_timeout(900)
        print('closed', await pg.evaluate("()=>[state.ntOpen, document.documentElement.classList.contains('ntc-on'), getComputedStyle(document.getElementById('view')).opacity]"))
        print('ERRS',errs[:4])
asyncio.run(main())
