import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.click(); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("""()=>{ const e=document.elementFromPoint(338,45); const b=e&&e.closest('button'); const r=document.getElementById('nt-root'); const q=r&&r.getBoundingClientRect();
          const head=document.querySelector('.nt-head'); return [e&&e.outerHTML.slice(0,200), b&&[b.dataset.testid,b.getAttribute('aria-label'), !!b.closest('#nt-root'), b.parentElement.className.toString().slice(0,80)], q&&[q.top,q.height], head&&head.outerHTML.slice(0,600)] }"""))
        bt=await pg.evaluate("()=>{ const e=document.elementFromPoint(338,45); const b=e&&e.closest('button'); if(b) b.setAttribute('data-t1','x'); return !!b }")
        if bt:
            await pg.locator('[data-t1=x]').click(); await pg.wait_for_timeout(1000)
            print('menu items', await pg.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>{const q=e.getBoundingClientRect(); return q.width&&q.top>60&&q.top<500&&e.closest('[role=menu],.pm-panel,[class*=menu],[class*=pop]')}).map(e=>e.textContent.trim().slice(0,25)).slice(0,12)"))
            await pg.screenshot(path='shots/t1_nt_menu.jpg',quality=40,type='jpeg')
        await b.close()
asyncio.run(main())
