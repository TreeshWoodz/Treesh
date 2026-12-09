# T1 iteration 44: retest iteration_43 fixes on mobile (items 1,2,4,5,6,8,9)
import asyncio, sys, json
from _t43h import *
async def bars(pg):
    return await pg.evaluate("""()=>{const R=e=>{if(!e||!e.getClientRects().length)return null;const q=e.getBoundingClientRect();return [q.top,q.bottom,q.left,q.right].map(Math.round)};
     return {hd:R(document.querySelector('#app .gl-main > header, #app header')),nv:R(document.getElementById('mobile-nav'))}}""")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        print('BARS',await bars(pg))
        # (1) edit profile
        try:
            await pg.evaluate("()=>{state.settingsEditProfile=true; openProfile();}"); await pg.wait_for_timeout(1500)
            r=await pg.evaluate("""()=>{const e=document.getElementById('pfe'),c=e&&e.querySelector('.pfe-card');if(!e)return null;const q=c.getBoundingClientRect();
              const hd=document.querySelector('#app .gl-main > header, #app header');const nv=document.getElementById('mobile-nav');
              const top=document.elementFromPoint(195,(hd.getBoundingClientRect().bottom)-10), bot=document.elementFromPoint(195,nv.getBoundingClientRect().top+10);
              return {card:[q.top,q.bottom].map(Math.round),cls:e.className,topEl:(top&&(top.closest('header')?'header':top.className)).toString().slice(0,40),botEl:(bot&&(bot.closest('#mobile-nav')?'nav':bot.className)).toString().slice(0,40)}}""")
            print('1 EDITPROFILE',r, await bars(pg))
            await pg.screenshot(path='/tmp/t44_pfe.jpg',quality=40,type='jpeg')
            # (8) open other profile while edit open
            await pg.evaluate("()=>sxOpenProfile('bobby')"); await pg.wait_for_timeout(1500)
            r=await pg.evaluate("()=>({edit:state.settingsEditProfile,pfe:!!document.querySelector('#pfe:not(.is-out)')})")
            print('8 OTHERPROFILE closes edit',r)
            await pg.screenshot(path='/tmp/t44_other.jpg',quality=40,type='jpeg')
            # (5) other profile menu: no Close rows
            loc=pg.locator('[data-act=sx-menu]:visible')
            if await loc.count():
                await loc.first.click(); await pg.wait_for_timeout(1000)
                m=await measure(pg); rows=await pg.evaluate("()=>[...document.querySelectorAll('.pm-bd .pm-panel button')].filter(b=>b.getClientRects().length&&!b.closest('.msh-hide')&&!b.classList.contains('msh-hide')).map(b=>b.textContent.trim().slice(0,25))")
                print('5 OTHERMENU',json.dumps(m)[:500],rows)
                await pg.screenshot(path='/tmp/t44_othermenu.jpg',quality=40,type='jpeg')
                await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(600)
            else: print('5 no sx-menu visible')
            await pg.evaluate("()=>{try{closeProfile()}catch(e){}}"); await pg.wait_for_timeout(800)
        except Exception as ex: print('EXC1',str(ex)[:300])
        # (4) own profile menu
        try:
            await pg.evaluate("()=>{state.settingsEditProfile=false;try{pfeSync()}catch(e){};openProfile()}"); await pg.wait_for_timeout(1500)
            n=await pg.locator('#pfb [data-act="pfb-menu"]').count(); print('4 pfb-menu count',n)
            await pg.locator('#pfb [data-act="pfb-menu"]').first.click(); await pg.wait_for_timeout(1000)
            m=await measure(pg); print('4 PROFMENU',json.dumps(m)[:600])
            rows=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=profile-options-modal] [data-pfbm]')].map(b=>[b.dataset.testid,b.textContent.trim().slice(0,25)])")
            print('   rows',rows)
            await pg.screenshot(path='/tmp/t44_profmenu.jpg',quality=40,type='jpeg')
            # click each row in turn (re-open)
            for i,(tid,tx) in enumerate(rows):
                await pg.evaluate("()=>{try{closeModal()}catch(e){}; try{spEdClose&&spEdClose(true)}catch(e){}}"); await pg.wait_for_timeout(500)
                await pg.evaluate("()=>{if(!document.querySelector('#pfb'))openProfile()}"); await pg.wait_for_timeout(800)
                await pg.locator('#pfb [data-act="pfb-menu"]').first.click(); await pg.wait_for_timeout(700)
                e0=len(errs)
                await pg.locator(f'[data-testid="{tid}"]').first.click(); await pg.wait_for_timeout(1200)
                st=await pg.evaluate("()=>({modal:(document.querySelector('.pm-bd .pm-panel')||{}).dataset?.testid||(document.querySelector('#modal .pm-bd')||{}).dataset?.testid||null, sp:!!document.querySelector('#sp-ed'), pfe:!!document.querySelector('#pfe:not(.is-out)'), prof:!!document.querySelector('#profile-panel'), view:state.view})")
                print('   row',tx,'->',st,errs[e0:])
        except Exception as ex: print('EXC4',str(ex)[:300])
        await pg.evaluate("()=>{try{closeModal()}catch(e){}; try{spEdClose&&spEdClose(true)}catch(e){}; try{state.settingsEditProfile=false;pfeSync()}catch(e){}; try{closeProfile()}catch(e){}}"); await pg.wait_for_timeout(800)
        # (6) backdrops swipe on header
        try:
            await pg.evaluate("()=>openBackdrops()"); await pg.wait_for_timeout(1200)
            m=await measure(pg); print('6 BACKDROPS',json.dumps(m)[:400])
            if m.get('open'):
                pr=m['panel']; await touch_swipe(pg,60,pr[0]+28,330,pr[0]+34)
                print('   swipe-right on header closes:',not await is_open(pg))
                if await is_open(pg):
                    await touch_swipe(pg,195,pr[0]+28,195,pr[0]+420); print('   swipe-down closes:',not await is_open(pg))
        except Exception as ex: print('EXC6',str(ex)[:300])
        await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(600)
        # (2) notifications on phone
        try:
            await pg.evaluate("()=>navigate('home')"); await pg.wait_for_timeout(1200)
            await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(300)
            vt=await pg.evaluate("()=>getComputedStyle(document.getElementById('view')).transform"); print('2 view transform @300ms',vt)
            await pg.wait_for_timeout(900)
            r=await pg.evaluate("""()=>{const P=document.querySelector('#nt-root .nt-panel');if(!P)return null;const R=e=>{if(!e||!e.getClientRects().length||getComputedStyle(e).display==='none')return null;const q=e.getBoundingClientRect();return [q.top,q.bottom,q.left,q.right].map(Math.round)};
              const t=P.querySelector('.nt-title');const btns=[...P.querySelectorAll('.nt-head button')].filter(b=>R(b)).map(b=>[b.dataset.testid||b.dataset.act,R(b)]);
              return {panel:R(P),title:t&&t.textContent.trim(),titleR:R(t),btns,ntcOn:document.documentElement.classList.contains('ntc-on'),view:getComputedStyle(document.getElementById('view')).transform,viewOp:getComputedStyle(document.getElementById('view')).opacity,bg:getComputedStyle(P).backgroundColor}}""")
            print('2 NOTIF',json.dumps(r)); print('   bars',await bars(pg))
            await pg.screenshot(path='/tmp/t44_notif.jpg',quality=40,type='jpeg')
            # more menu
            await pg.locator('#nt-root [data-act=nt-more]').first.click(); await pg.wait_for_timeout(800)
            mm=await pg.evaluate("()=>{const m=document.querySelector('#nt-root .nt-menu, .nt-menu');return m&&m.getClientRects().length?[m.textContent.trim().slice(0,120),(r=>[r.top,r.bottom,r.left,r.right].map(Math.round))(m.getBoundingClientRect())]:null}")
            print('   more menu',mm); await pg.screenshot(path='/tmp/t44_notifmore.jpg',quality=40,type='jpeg')
            await pg.mouse.click(195,600); await pg.wait_for_timeout(500)
            print('   still open after outside tap:',await pg.evaluate("()=>!!document.querySelector('#nt-root .nt-panel')"))
            # (9) null anchor
            e0=len(errs)
            ex=await pg.evaluate("()=>{try{const f=window.ntcMore||window.ntMore||window.ntcMenu; if(!f) return 'nofn'; f(null); return 'ok'}catch(e){return 'THROW '+e.message}}")
            print('9 null-anchor',ex,errs[e0:])
            # swipe right closes
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            if not await pg.evaluate("()=>!!document.querySelector('#nt-root .nt-panel')"):
                await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1200)
            await touch_swipe(pg,60,400,340,410); await pg.wait_for_timeout(600)
            r=await pg.evaluate("()=>({panel:!!document.querySelector('#nt-root .nt-panel:not(.x)'),root:(document.getElementById('nt-root')||{}).className,ntc:document.documentElement.classList.contains('ntc-on')})")
            print('2 after swipe-right',r)
            # escape closes
            if not r['panel'] or r['ntc']:
                pass
            await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1200)
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
            print('2 after Escape',await pg.evaluate("()=>({root:(document.getElementById('nt-root')||{}).className,ntc:document.documentElement.classList.contains('ntc-on'),panelVis:!!(document.querySelector('#nt-root .nt-panel')||{getClientRects:()=>[]}).getClientRects().length})"))
            await pg.locator('[data-testid=header-notifications-bell-btn]:visible').first.click(); await pg.wait_for_timeout(1200)
            await pg.locator('[data-testid=notifications-close-btn]:visible').first.click(); await pg.wait_for_timeout(800)
            print('2 after back arrow',await pg.evaluate("()=>({ntc:document.documentElement.classList.contains('ntc-on'),panelVis:!!(document.querySelector('#nt-root .nt-panel')||{getClientRects:()=>[]}).getClientRects().length, view:getComputedStyle(document.getElementById('view')).transform})"))
        except Exception as ex: print('EXC2',str(ex)[:300])
        print('ALL ERRS',errs[:10])
asyncio.run(main())
