# T1 iteration 44: desktop Escape with focused input; desktop notifications drawer
import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,False)
        cases=[('songmenu-addpl',"()=>navigate('home')"),('editprofile',"()=>{state.settingsEditProfile=true;openProfile()}"),('search',"()=>{navigate('home')}")]
        for name,js in cases:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}; try{state.settingsEditProfile=false;pfeSync()}catch(e){}; try{closeProfile()}catch(e){}}"); await pg.wait_for_timeout(800)
            await pg.evaluate(js); await pg.wait_for_timeout(1500)
            if name=='songmenu-addpl':
                await pg.locator('[data-testid^=song-card-menu-button]').first.click(force=True); await pg.wait_for_timeout(900)
                t=pg.locator('.pm-panel :text("Add to playlist"):visible')
                if await t.count(): await t.first.click(); await pg.wait_for_timeout(900)
                t=pg.locator('.pm-panel :text-matches("New playlist|Create","i"):visible')
                if await t.count(): await t.first.click(); await pg.wait_for_timeout(900)
            if name=='search':
                l=pg.locator('[data-testid=header-search-btn]:visible, header [aria-label*=earch]:visible')
                if await l.count(): await l.first.click(); await pg.wait_for_timeout(1200)
            sel='#set-nick:visible, [data-testid=settings-bio-input]:visible, .pm-bd input[type=text]:visible, .pm-bd input[type=search]:visible, .pm-bd input:not([type]):visible, #pfe input[type=text]:visible, .pm-bd textarea:visible'
            n=await pg.locator(sel).count()
            before=await pg.evaluate("()=>({modal:[...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid),pfe:!!document.querySelector('#pfe.is-in')})")
            if n:
                await pg.locator(sel).first.focus(); await pg.keyboard.type('ab'); await pg.wait_for_timeout(200)
            focused=await pg.evaluate("()=>document.activeElement&&(document.activeElement.dataset.testid||document.activeElement.tagName)")
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(900)
            after=await pg.evaluate("()=>({modal:[...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid),pfe:!!document.querySelector('#pfe.is-in')})")
            print('7',name,'inputs',n,'focused',focused,'before',before,'after',after)
        # desktop notifications drawer
        await pg.evaluate("()=>{try{closeModal()}catch(e){}; navigate('home')}"); await pg.wait_for_timeout(1000)
        await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1300)
        r=await pg.evaluate("""()=>{const P=document.querySelector('#nt-root .nt-panel');const R=e=>{if(!e||!e.getClientRects().length||getComputedStyle(e).display==='none')return null;const q=e.getBoundingClientRect();return [q.top,q.bottom,q.left,q.right].map(Math.round)};
          return {panel:R(P),btns:[...P.querySelectorAll('.nt-head button')].filter(b=>R(b)).map(b=>[b.dataset.testid,b.getAttribute('aria-label'),R(b)]),ntc:document.documentElement.classList.contains('ntc-on'),view:getComputedStyle(document.getElementById('view')).transform}}""")
        print('DESK NOTIF',json.dumps(r))
        await pg.screenshot(path='/tmp/t44_desk_notif.jpg',quality=40,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(700)
        print('desk notif after esc',await pg.evaluate("()=>!!document.querySelector('#nt-root:not(.is-out) .nt-panel')"))
        # desktop own profile menu
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
        l=pg.locator('#pfb [data-act="pfb-menu"]:visible')
        if await l.count():
            await l.first.click(); await pg.wait_for_timeout(800)
            print('desk pfb menu: profile-options-modal?',await pg.evaluate("()=>!!document.querySelector('[data-testid=profile-options-modal]')"),'native menu open',await pg.evaluate("()=>document.getElementById('pfb').classList.contains('menu-open')"))
        else: print('desk: no pfb-menu visible')
        print('ERRS',errs)
asyncio.run(main())
