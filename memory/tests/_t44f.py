# T1 iteration 44: other-profile menu "More" row + pfb leftover after closing other profile
import asyncio, sys, json
from _t43h import *
PFB="()=>{const p=document.getElementById('pfb');return p?[p.className,p.dataset.kind,getComputedStyle(p).pointerEvents,getComputedStyle(p).opacity]:null}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        await pg.locator('#mobile-nav button:has-text("Home"), #mobile-nav a:has-text("Home")').first.click(); await pg.wait_for_timeout(1500)
        print('after nav Home',await pg.evaluate(PFB),await pg.evaluate("()=>[!!document.getElementById('sx-root'),state.view,document.querySelectorAll('#app header button:not([hidden])').length]"))
        await pg.screenshot(path='/tmp/t44_navhome.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        await pg.locator('#mobile-nav button:has-text("Studios"), #mobile-nav a:has-text("Studios")').first.click(); await pg.wait_for_timeout(1500)
        print('after nav Studios',await pg.evaluate(PFB),await pg.evaluate("()=>[!!document.getElementById('sx-root'),state.view]"))
        await pg.screenshot(path='/tmp/t44_navstudios.jpg',quality=40,type='jpeg')
        print(errs)
asyncio.run(main())
