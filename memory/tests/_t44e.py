# T1 iteration 44: other-profile menu "More" row + pfb leftover after closing other profile
import asyncio, sys, json
from _t43h import *
PFB="()=>{const p=document.getElementById('pfb');return p?[p.className,p.dataset.kind,getComputedStyle(p).pointerEvents,getComputedStyle(p).opacity]:null}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        await pg.locator('#pfb [data-act=pfb-menu]:visible').first.click(); await pg.wait_for_timeout(900)
        await pg.locator('[data-testid=profile-options-modal] button:has-text("More")').first.click(); await pg.wait_for_timeout(1200)
        m=await measure(pg); rows=await pg.evaluate("()=>[...document.querySelectorAll('.pm-bd .pm-panel button, .sx-menu button')].filter(b=>b.getClientRects().length&&!b.closest('.msh-hide')).map(b=>b.textContent.trim().slice(0,25)||b.dataset.testid)")
        print('MORE ->',json.dumps(m)[:300],rows)
        await pg.screenshot(path='/tmp/t44_more.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(700)
        print('pfb before back',await pg.evaluate(PFB))
        await pg.locator('#pfb button:visible').first.click(); await pg.wait_for_timeout(1500)
        print('pfb after back arrow',await pg.evaluate(PFB), await pg.evaluate("()=>!!document.getElementById('sx-root')"))
        await pg.screenshot(path='/tmp/t44_afterback.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        await pg.locator('#pfb [data-act=pfb-menu]:visible').first.click(); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(700)
        print('sx-root after menu close',await pg.evaluate("()=>[!!document.getElementById('sx-root'),state.view]"),await pg.evaluate(PFB))
        await pg.evaluate("()=>{sxClose(); navigate('home')}"); await pg.wait_for_timeout(1500)
        print('sx-root',await pg.evaluate("()=>!!document.getElementById('sx-root')"))
        await pg.screenshot(path='/tmp/t44_stuck.jpg',quality=40,type='jpeg')
        print('pfb after sxClose+navigate',await pg.evaluate(PFB))
        print(errs)
asyncio.run(main())
