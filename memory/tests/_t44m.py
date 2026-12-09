# T1 iteration 44: debug empty top bar after sxClose(); also real Block confirm path
import asyncio, sys, json
from _t43h import *
H="()=>{const h=document.querySelector('#app .gl-main > header, #app header');return {cls:h.className.slice(0,80),btns:[...h.querySelectorAll('button')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden'&&+getComputedStyle(b).opacity>0.1).length,html:document.documentElement.className.match(/pf\\S*|sx\\S*|rep\\S*/g),pfb:!!document.getElementById('pfb'),sx:!!document.getElementById('sx-root')}}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        print('start',await pg.evaluate(H))
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(1800)
        print('sx open',await pg.evaluate(H))
        await pg.evaluate("()=>sxClose()"); await pg.wait_for_timeout(1500)
        print('after sxClose',await pg.evaluate(H))
        await pg.evaluate("()=>navigate('home')"); await pg.wait_for_timeout(1500)
        print('after navigate',await pg.evaluate(H))
        # real: block flow confirm
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(1800)
        await pg.locator('#pfb [data-act=pfb-menu]:visible').first.click(); await pg.wait_for_timeout(900)
        await pg.locator('[data-testid=profile-options-modal] button:has-text("More")').first.click(); await pg.wait_for_timeout(1000)
        await pg.locator('.pm-panel button:has-text("Block")').locator('visible=true').first.click(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-testid=confirm-ok], .pm-panel button:has-text("Block")').locator('visible=true').last.click(); await pg.wait_for_timeout(2000)
        print('after block confirm',await pg.evaluate(H), await measure(pg))
        await pg.screenshot(path='/tmp/t44_block.jpg',quality=40,type='jpeg')
        print(errs)
asyncio.run(main())
