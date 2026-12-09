# T1 iteration 43: edit profile save (mobile), backdrops swipe RCA, notif more menu
import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ state.settingsEditProfile=true; state._pfDraft=null; openProfile(); }"); await pg.wait_for_timeout(1500)
        await pg.fill('#set-nick','TEST_Alice2'); await pg.wait_for_timeout(400)
        bt=await pg.evaluate("()=>[...document.querySelectorAll('#pfe button, #profile-panel button')].filter(b=>b.getClientRects().length&&/save|done|update/i.test(b.textContent+(b.dataset.testid||''))).map(b=>[b.dataset.testid,b.textContent.trim().slice(0,25),Math.round(b.getBoundingClientRect().top)])")
        print('save candidates',bt)
        await pg.screenshot(path='/tmp/t43i_edit_dirty.jpg',quality=40,type='jpeg')
        if bt:
            await pg.locator(f'[data-testid="{bt[0][0]}"] >> visible=true').first.click(); await pg.wait_for_timeout(2000)
            print('after save',await pg.evaluate("()=>({edit:state.settingsEditProfile, nick:(JSON.parse(localStorage.getItem('treesh_profile')||'{}')).nickname, db:JSON.parse(localStorage.getItem('__mock_sb_db')).profiles.ua1.display_name, shown:(document.querySelector('[data-testid=settings-profile-name]')||{}).textContent})"))
            await pg.screenshot(path='/tmp/t43i_saved.jpg',quality=40,type='jpeg')
        # backdrops RCA
        await pg.evaluate("()=>{ state.settingsEditProfile=false; try{closeProfile()}catch(e){} openBackdrops(); }"); await pg.wait_for_timeout(1200)
        print('backdrops excl', await pg.evaluate("""()=>{ const p=[...document.querySelectorAll('.pm-panel.msh')].pop(); const e=document.elementFromPoint(195,110); const x=e.closest('input[type=range],canvas,textarea,[data-reorder],.no-swipe,.no-scrollbar,[class*="scroll-x"],.overflow-x-auto'); return [p&&p.className.slice(0,120), x&&(x.className.toString().slice(0,80)+'|'+x.tagName+'|'+(x.dataset.testid||''))]; }"""))
        await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(500)
        # notif more
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.click(); await pg.wait_for_timeout(1200)
        await pg.locator('[data-testid=notifications-more-btn]').first.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='/tmp/t43i_notifmore.jpg',quality=40,type='jpeg')
        print('title overlap', await pg.evaluate("()=>{ const h=[...document.querySelectorAll('[data-testid=notifications-center-drawer] h1,[data-testid=notifications-center-drawer] h2,[data-testid=notifications-center-drawer] h3')].find(e=>/Notifications/.test(e.textContent)); const b=document.querySelector('[data-testid=notifications-mark-all-read-btn]'); if(!h||!b) return null; const r=h.getBoundingClientRect(), q=b.getBoundingClientRect(); const rng=document.createRange(); rng.selectNodeContents(h); const t=rng.getBoundingClientRect(); return {textRight:Math.round(t.right), btnLeft:Math.round(q.left), textTop:Math.round(t.top), textBottom:Math.round(t.bottom), btnTop:Math.round(q.top), btnBottom:Math.round(q.bottom), btnOpacity:getComputedStyle(b).opacity}; }"))
        print('ERRS',errs[:6])
asyncio.run(main())
