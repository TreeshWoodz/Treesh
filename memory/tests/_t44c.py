# T1 iteration 44: profile options rows, other-profile menu, notifications sheet on phone
import asyncio, sys, json
from _t43h import *
ST="()=>({modal:[...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid), sp:!!document.querySelector('#sp-ed'), pfe:!!document.querySelector('#pfe:not(.is-out)'), prof:!!document.querySelector('#profile-panel'), preview:document.documentElement.className.match(/\\S*(prev|dc-|desk|fs)\\S*/g), view:state.view})"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for tid in ['profile-options-topbar-profile-menu-edit-profile','profile-options-topbar-profile-menu-preview-profile','profile-options-profile-view-toggle']:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}; try{state.settingsEditProfile=false;pfeSync()}catch(e){}}"); await pg.wait_for_timeout(600)
            await pg.evaluate("()=>{if(!document.querySelector('#pfb'))openProfile()}"); await pg.wait_for_timeout(1200)
            print('before',await pg.evaluate(ST))
            await pg.locator('#pfb [data-act="pfb-menu"]').first.click(); await pg.wait_for_timeout(800)
            await pg.locator(f'[data-testid="{tid}"]').first.click(); await pg.wait_for_timeout(1300)
            print(tid,'->',await pg.evaluate(ST))
            await pg.screenshot(path=f'/tmp/t44_row_{tid[-12:]}.jpg',quality=40,type='jpeg')
            if 'view-toggle' in tid or 'preview' in tid:
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
                print('   after esc',await pg.evaluate(ST))
        await ctx.close()
        ctx,pg,errs2=await open_ctx(p,b,True); errs+=errs2
        # other profile menu
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        n=await pg.locator('#pfb [data-act=pfb-menu]:visible').count(); print('sx-menu visible',n)
        if n:
            await pg.locator('#pfb [data-act=pfb-menu]:visible').first.click(); await pg.wait_for_timeout(1000)
            m=await measure(pg); rows=await pg.evaluate("()=>[...document.querySelectorAll('.pm-bd .pm-panel button')].filter(b=>b.getClientRects().length&&!b.closest('.msh-hide')).map(b=>b.textContent.trim().slice(0,25)||b.dataset.testid)")
            print('5 OTHERMENU',json.dumps(m)[:420],rows)
            await pg.screenshot(path='/tmp/t44_othermenu.jpg',quality=40,type='jpeg')
            await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(600)
        await pg.locator('#pfb button:visible').first.click(); await pg.wait_for_timeout(1500)
        print('PFB',await pg.evaluate("()=>{const p=document.getElementById('pfb');return p?[p.className,p.dataset.kind,!!document.getElementById('sx-root'),!!document.getElementById('profile-panel'),state.view]:null}"))
        await pg.wait_for_timeout(3000)
        print('PFB2',await pg.evaluate("()=>{const p=document.getElementById('pfb');return p?[p.className,p.dataset.kind,!!document.getElementById('sx-root'),!!document.getElementById('profile-panel'),state.view,(document.querySelector('#pfb')||{}).textContent.trim().slice(0,40)]:null}"))
        await pg.screenshot(path='/tmp/t44_stuck.jpg',quality=40,type='jpeg')
        # notifications
        await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click()
        samples=[]
        for i in range(8):
            samples.append(await pg.evaluate("()=>{const v=getComputedStyle(document.getElementById('view'));const P=document.querySelector('#nt-root .nt-panel');return [v.transform.replace('matrix',''),(+v.opacity).toFixed(2),P?(P.getBoundingClientRect().left|0):null]}")); await pg.wait_for_timeout(100)
        print('2 anim samples',samples)
        await pg.wait_for_timeout(500)
        r=await pg.evaluate("""()=>{const P=document.querySelector('#nt-root .nt-panel');if(!P)return null;const R=e=>{if(!e||!e.getClientRects().length||getComputedStyle(e).display==='none'||getComputedStyle(e).visibility==='hidden')return null;const q=e.getBoundingClientRect();return [q.top,q.bottom,q.left,q.right].map(Math.round)};
          const t=P.querySelector('.nt-title');const btns=[...P.querySelectorAll('.nt-head button')].filter(b=>R(b)).map(b=>[b.dataset.testid||b.dataset.act,R(b)]);
          return {panel:R(P),title:t&&t.textContent.trim(),titleR:R(t),btns,ntcOn:document.documentElement.classList.contains('ntc-on'),bg:getComputedStyle(P).backgroundColor}}""")
        print('2 NOTIF',json.dumps(r))
        await pg.screenshot(path='/tmp/t44_notif.jpg',quality=40,type='jpeg')
        await pg.locator('#nt-root [data-act=nt-more]:visible').first.click(); await pg.wait_for_timeout(800)
        mm=await pg.evaluate("()=>{const m=[...document.querySelectorAll('.nt-menu, [data-testid*=notifications-more], .pm-bd')].filter(e=>e.getClientRects().length);return m.map(e=>[e.className.slice(0,40),e.dataset.testid,e.textContent.trim().slice(0,100),(r=>[r.top,r.bottom,r.left,r.right].map(Math.round))(e.getBoundingClientRect())])}")
        print('2 more menu',mm); await pg.screenshot(path='/tmp/t44_notifmore.jpg',quality=40,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
        print('   after esc (menu):',await pg.evaluate("()=>({panel:!!document.querySelector('#nt-root:not(.is-out) .nt-panel'),menu:[...document.querySelectorAll('.nt-menu')].filter(e=>e.getClientRects().length).length})"))
        e0=len(errs)
        print('9 fns',await pg.evaluate("()=>Object.keys(window).filter(k=>/^nt/i.test(k)&&typeof window[k]==='function').join(',')"))
        await pg.wait_for_timeout(300)
        if not await pg.evaluate("()=>!!document.querySelector('#nt-root:not(.is-out) .nt-panel')"):
            await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1300)
        await touch_swipe(pg,60,420,350,425); await pg.wait_for_timeout(700)
        print('2 after swipe-right',await pg.evaluate("()=>({root:!!document.querySelector('#nt-root:not(.is-out) .nt-panel'),ntc:document.documentElement.classList.contains('ntc-on'),view:getComputedStyle(document.getElementById('view')).transform})"))
        await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1300)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
        print('2 after Escape',await pg.evaluate("()=>({root:!!document.querySelector('#nt-root:not(.is-out) .nt-panel'),ntc:document.documentElement.classList.contains('ntc-on')})"))
        await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1300)
        await pg.locator('[data-testid=notifications-close-btn]:visible').first.click()
        cl=[]
        for i in range(6): cl.append(await pg.evaluate("()=>{const v=getComputedStyle(document.getElementById('view'));return [v.transform.replace('matrix',''),(+v.opacity).toFixed(2)]}")); await pg.wait_for_timeout(80)
        print('2 close-anim samples',cl)
        await pg.wait_for_timeout(600)
        print('2 after back arrow',await pg.evaluate("()=>({root:!!document.querySelector('#nt-root:not(.is-out) .nt-panel'),ntc:document.documentElement.classList.contains('ntc-on')})"))
        # open notifications while profile open
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
        bell=pg.locator('[data-testid=header-notifications-bell-btn]:visible')
        print('bell visible over profile',await bell.count())
        if await bell.count():
            await bell.first.click(); await pg.wait_for_timeout(1300)
            print('notif over profile',await pg.evaluate("()=>({pp:getComputedStyle(document.getElementById('profile-panel')).transform,ntc:document.documentElement.classList.contains('ntc-on')})"))
            await pg.screenshot(path='/tmp/t44_notifprof.jpg',quality=40,type='jpeg')
        print('ALL ERRS',errs[:10])
asyncio.run(main())
