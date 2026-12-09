# T1 iteration 44: debug own-profile menu rows + bell click interception
import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
        await pg.locator('#pfb [data-act="pfb-menu"]').first.click(); await pg.wait_for_timeout(1000)
        print(await pg.evaluate("()=>{const m=document.querySelector('[data-testid=profile-options-modal]');return m?m.outerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g,'').slice(0,2500):null}"))
        print('src menu',await pg.evaluate("()=>{const m=document.querySelector('#pfb .pfb-menu');return m?m.outerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g,'').slice(0,1500):null}"))
        await pg.evaluate("()=>{closeModal();closeProfile()}"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>openBackdrops()"); await pg.wait_for_timeout(1200)
        pr=(await measure(pg))['panel']; await touch_swipe(pg,60,pr[0]+28,330,pr[0]+34); await pg.wait_for_timeout(800)
        info=await pg.evaluate("""()=>{const b=document.querySelector('[data-testid=header-notifications-bell-btn]');const q=b.getBoundingClientRect();const el=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);
          return {r:[q.x,q.y,q.width,q.height],hit:el&&(el.outerHTML.slice(0,200)),view:getComputedStyle(document.getElementById('view')).transform,html:document.documentElement.className,bds:[...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid+':'+e.className.slice(0,60))}}""")
        print('AFTER BACKDROP SWIPE',json.dumps(info,indent=0))
        await pg.screenshot(path='/tmp/t44_afterbd.jpg',quality=40,type='jpeg')
        print(errs)
asyncio.run(main())
