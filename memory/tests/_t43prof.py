# T1 iteration 43: own profile + other profile (mobile/desktop), double-tap quick edit, edit profile save
import asyncio, sys, json
from _t43h import *
MOB='desk' not in sys.argv
S='m' if MOB else 'd'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,MOB)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(2000)
        await pg.screenshot(path=f'/tmp/t43p_own_{S}.jpg',quality=40,type='jpeg')
        r=await pg.evaluate("""()=>{ const q=s=>document.querySelector(s), R=e=>e&&e.getClientRects().length?(b=>[Math.round(b.top),Math.round(b.bottom),Math.round(b.left),Math.round(b.right)])(e.getBoundingClientRect()):null;
          const nv=q('#mobile-nav'), pp=q('#profile-panel'); const nr=nv&&nv.getBoundingClientRect();
          const topAtNav=nr&&nr.height?document.elementFromPoint(195,nr.top+nr.height/2):null;
          return {panel:R(pp), nav:R(nv), navOnTop: topAtNav?!!topAtNav.closest('#mobile-nav'):null, topEl: topAtNav&&(topAtNav.dataset.testid||topAtNav.className.toString().slice(0,40)),
            banner:R(q('[data-testid=profile-banner]')), name:R(q('[data-testid=settings-profile-name]')), bio:R(q('[data-testid=settings-profile-bio]')), status:R(q('[data-testid=profile-status-badge]')), statusAdd:R(q('[data-testid=profile-status-add]')), song:R(q('[data-testid=profile-song-title]')),
            avatar:R(q('[data-testid="settings-profile"] .-mt-12 > :first-child')), hscroll: document.documentElement.scrollWidth>innerWidth+2 };}""")
        print('OWN',json.dumps(r))
        # quick edit via double click / double tap
        for k,sel in [('name','[data-testid=settings-profile-name]'),('bio','[data-testid=settings-profile-bio]'),('banner','[data-testid=profile-banner]'),('pic','[data-testid="settings-profile"] .-mt-12 > :first-child'),('status','[data-testid=profile-status-badge]'),('song','[data-testid=profile-song-title]')]:
            try:
                await pg.evaluate("()=>{try{closeModal();closeModal2&&closeModal2();}catch(e){} state.settingsEditProfile=false; openProfile();}"); await pg.wait_for_timeout(1300)
                loc=pg.locator('#profile-panel '+sel).first
                if not await loc.count(): print('QUICK',k,'element missing'); continue
                await loc.scroll_into_view_if_needed(); bb=await loc.bounding_box()
                x=bb['x']+min(bb['width']/2,40); y=bb['y']+bb['height']/2
                if MOB:
                    await pg.touchscreen.tap(x,y); await pg.wait_for_timeout(120); await pg.touchscreen.tap(x,y)
                else: await pg.mouse.dblclick(x,y)
                await pg.wait_for_timeout(1200)
                st=await pg.evaluate("()=>({edit:!!state.settingsEditProfile, act:document.activeElement&&(document.activeElement.id||document.activeElement.dataset.testid), sped:!!document.querySelector('#sp-ed'), pulse:(document.querySelector('.pfq-pulse')||{}).id||(document.querySelector('.pfq-pulse')||{dataset:{}}).dataset.testid||null, modal: (m=>m&&m.dataset.testid)([...document.querySelectorAll('.pm-bd')].pop())})")
                print('QUICK',k,st)
                await pg.screenshot(path=f'/tmp/t43p_q_{k}_{S}.jpg',quality=40,type='jpeg')
            except Exception as ex: print('QUICK',k,'EXC',str(ex)[:150])
        # edit profile save flow
        try:
            await pg.evaluate("()=>{try{closeModal();closeModal2&&closeModal2();}catch(e){} state.settingsEditProfile=true; state._pfDraft=null; openProfile();}"); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'/tmp/t43p_edit_{S}.jpg',quality=40,type='jpeg')
            await pg.fill('#set-nick','TEST_Alice2'); await pg.fill('[data-testid=settings-bio-input]','TEST bio line')
            tids=await pg.evaluate("()=>[...document.querySelectorAll('#profile-panel button[data-testid]')].filter(e=>e.getClientRects().length&&/save|done/i.test(e.dataset.testid+e.textContent)).map(e=>e.dataset.testid+':'+e.textContent.trim().slice(0,20))")
            print('save buttons',tids)
            if tids:
                await pg.locator(f'#profile-panel [data-testid="{tids[0].split(":")[0]}"]').first.click(); await pg.wait_for_timeout(1800)
                r=await pg.evaluate("()=>({edit:state.settingsEditProfile, name:(document.querySelector('[data-testid=settings-profile-name]')||{}).textContent, bio:(document.querySelector('[data-testid=settings-profile-bio]')||{}).textContent, db:JSON.parse(localStorage.getItem('__mock_sb_db')).profiles.ua1.display_name})")
                print('SAVED',r)
                await pg.screenshot(path=f'/tmp/t43p_saved_{S}.jpg',quality=40,type='jpeg')
        except Exception as ex: print('EDIT EXC',str(ex)[:200])
        # other user's profile
        try:
            await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'/tmp/t43p_other_{S}.jpg',quality=40,type='jpeg')
            m=await pg.evaluate("()=>{ const nv=document.getElementById('mobile-nav'); const n=nv&&nv.getBoundingClientRect(); const e=n&&n.height?document.elementFromPoint(195,n.top+n.height/2):null; return {navOnTop:e?!!e.closest('#mobile-nav'):null, el:e&&(e.dataset.testid||e.className.toString().slice(0,50)), menu:!!document.querySelector('[data-testid=user-profile-menu]')}; }")
            print('OTHER',m)
            if m['menu']:
                await pg.locator('[data-testid=user-profile-menu]:visible').first.click(); await pg.wait_for_timeout(900)
                print('OTHER MENU',json.dumps(await measure(pg))); await pg.screenshot(path=f'/tmp/t43p_othermenu_{S}.jpg',quality=40,type='jpeg')
        except Exception as ex: print('OTHER EXC',str(ex)[:200])
        print('ERRS',errs[:15]); print('LZ',await pg.evaluate("()=>JSON.stringify(__LZ.done)"))
asyncio.run(main())
