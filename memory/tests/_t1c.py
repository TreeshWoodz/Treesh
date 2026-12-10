import asyncio
from _t43h import *
Q="""()=>{const r=document.getElementById('nt-root'); if(!r) return 'no nt-root';
 const bs=[...r.querySelectorAll('button')].filter(b=>{const q=b.getBoundingClientRect(); return q.width&&q.top<200&&q.bottom>0 && getComputedStyle(b).visibility!='hidden';}).map(b=>{const q=b.getBoundingClientRect(); return [b.dataset.testid||b.getAttribute('aria-label')||b.textContent.trim().slice(0,15), Math.round(q.top), Math.round(q.left), b.closest('header,[class*=top]')?.className?.toString().slice(0,40)]});
 return bs}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            ctx,pg,errs=await open_ctx(p,b,mob)
            await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.click(); await pg.wait_for_timeout(2500)
            print('mob' if mob else 'desk', await pg.evaluate(Q))
            await pg.screenshot(path=f'shots/t1_nt_{"m" if mob else "d"}2.jpg',quality=40,type='jpeg')
            if mob:
                mb=pg.locator('#nt-root button[aria-label*="ptions"], #nt-root button[aria-label*="enu"], #nt-root [data-testid*=menu]').first
                print('menu count', await mb.count())
                if await mb.count():
                    await mb.click(); await pg.wait_for_timeout(900)
                    print('menu items', await pg.evaluate("()=>[...document.querySelectorAll('[role=menu] button, .pm-panel button, [class*=menu] button')].filter(e=>e.getClientRects().length).map(e=>e.textContent.trim().slice(0,25)).slice(0,12)"))
                    await pg.screenshot(path='shots/t1_nt_menu.jpg',quality=40,type='jpeg')
            print(errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main())
