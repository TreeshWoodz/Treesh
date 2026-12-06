import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: playback regression + meta modal outside player (mobile)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required']); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl); playSong(l[0],l); }"); await pg.wait_for_timeout(4000)
        print('play', await pg.evaluate("()=>[audio.paused, Math.round(audio.currentTime*10)/10, audio.src.slice(-40), audio.error&&audio.error.code]"))
        await pg.evaluate("()=>document.querySelector('[data-act=next]')&&document.querySelector('[data-act=next]').click()"); await pg.wait_for_timeout(1500)
        print('next', await pg.evaluate("()=>[curSong().title, audio.paused]"))
        await pg.evaluate("()=>openSongMenu(curSong().id)"); await pg.wait_for_timeout(900)
        await pg.locator('.pm-bd :text("Song info")').first.click(); await pg.wait_for_timeout(1200)
        print('meta', await pg.evaluate("()=>[[...document.querySelectorAll('.pm-bd')].map(b=>b.dataset.testid||b.querySelector('.pm-panel').dataset.testid), [...document.querySelectorAll('[data-testid=popup-title]')].map(t=>t.textContent), document.documentElement.classList.contains('msh-on')]"))
        await pg.screenshot(path='/tmp/t1p_meta.jpg', quality=40)
        await pg.evaluate("()=>{try{closeModal();}catch(e){}}"); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>openSongMenu(curSong().id)"); await pg.wait_for_timeout(1000)
        print('mini vs popup', await pg.evaluate("()=>{ const nv=document.getElementById('mobile-nav'); const mp=document.getElementById('mini-pp'); const mini=mp&&mp.closest('[data-testid*=mini], .mini-player, #mini')||mp&&mp.parentElement.parentElement; const p=document.querySelector('.pm-panel.msh'); const sc=p.querySelector('.msh-scroll'); sc.scrollTop=1e5; const last=[...sc.querySelectorAll('button')].filter(b=>b.getClientRects().length).pop(); const lr=last.getBoundingClientRect(); const hit=document.elementFromPoint(lr.left+lr.width/2, lr.top+lr.height/2); return {nav:Math.round(nv.getBoundingClientRect().top), mini:mini&&[Math.round(mini.getBoundingClientRect().top), mini.id||mini.className.toString().slice(0,30)], pbot:Math.round(p.getBoundingClientRect().bottom), lastBtn:[Math.round(lr.top),Math.round(lr.bottom), last.textContent.trim().slice(0,20)], lastHittable: !!(hit&&last.contains(hit)), hit: hit&&(hit.id||hit.className.toString().slice(0,30))}; }"))
        await pg.screenshot(path='/tmp/t1p_menu_mini.jpg', quality=40)
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
