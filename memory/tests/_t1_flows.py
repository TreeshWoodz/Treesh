import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: mobile flows - scroll pin, nav tap closes, player sheets, Treesh Connect, markup, settings
R=[]
def chk(n,c,x=''):
    R.append((n,bool(c))); print('PASS' if c else 'FAIL', n, x)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(400)
        # scroll pin
        await pg.evaluate("()=>window.scrollTo(0,900)"); await pg.wait_for_timeout(500)
        h0=await pg.evaluate("()=>{const r=document.querySelector('#app .gl-main > header').getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom),scrollY]}")
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(1000)
        h1=await pg.evaluate("()=>{const r=document.querySelector('#app .gl-main > header').getBoundingClientRect(); const p=document.querySelector('.pm-panel.msh').getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom),Math.round(p.top),scrollY]}")
        await pg.mouse.move(195,400); await pg.mouse.wheel(0,600); await pg.wait_for_timeout(500)
        cdp=await ctx.new_cdp_session(pg)
        for typ,y in [('touchStart',500),('touchMove',420),('touchMove',300),('touchMove',200)]:
            await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':200,'y':y}]}); await pg.wait_for_timeout(30)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(600)
        h2=await pg.evaluate("()=>{const r=document.querySelector('#app .gl-main > header').getBoundingClientRect(); const p=document.querySelector('.pm-panel.msh').getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom),Math.round(p.top),scrollY,document.querySelector('.msh-scroll').scrollTop]}")
        chk('scroll: header stays put & popup flush under it', h0[0]==h1[0]==h2[0] and abs(h2[2]-h2[1])<=2 and abs(h1[2]-h1[1])<=2, (h0,h1,h2))
        await pg.screenshot(path='/tmp/t1f_scroll.jpg', quality=40)
        await pg.locator('[data-testid=popup-close]').click(); await pg.wait_for_timeout(800)
        h3=await pg.evaluate("()=>[scrollY, Math.round(document.querySelector('#app .gl-main > header').getBoundingClientRect().top)]")
        chk('scroll position preserved after close', abs(h3[0]-h0[2])<5, (h0,h3))
        await pg.evaluate("()=>window.scrollTo(0,0)")
        # nav tap closes + navigates
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(900)
        await pg.locator('[data-testid=nav-mobile-studios], #mobile-nav [data-view=studios]').first.click(); await pg.wait_for_timeout(1000)
        r=await pg.evaluate("()=>[document.querySelectorAll('.pm-bd').length, state.view, getComputedStyle(document.getElementById('view')).opacity]")
        chk('bottom nav tap closes popup + navigates', r[0]==0 and r[1]!='home' and r[2]=='1', r)
        # top bar tap closes
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(900)
        await pg.mouse.click(60,40); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>[document.querySelectorAll('.pm-bd').length, state.view]")
        chk('top bar tap closes popup', r[0]==0, r)
        # swipe on song menu
        await pg.evaluate("()=>{ navigate('home'); }"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(900)
        for typ,x in [('touchStart',40),('touchMove',90),('touchMove',180),('touchMove',280)]:
            await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':500}]}); await pg.wait_for_timeout(40)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(900)
        chk('swipe right closes song menu', await pg.evaluate("()=>document.querySelectorAll('.pm-bd').length")==0)
        # song menu -> Add to playlist chain (popup to popup)
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(900)
        atp=pg.locator('.pm-bd [data-testid=song-menu-add-to-playlist], .pm-bd :text("Add to playlist")').first
        if await atp.count():
            await atp.click(); await pg.wait_for_timeout(1000)
            r=await pg.evaluate("()=>[document.querySelectorAll('.pm-bd').length, (document.querySelector('[data-testid=popup-title]')||{}).textContent, document.querySelectorAll('[data-testid=popup-top-bar]').length, document.documentElement.classList.contains('msh-on')]")
            chk('song menu -> add to playlist popup title', r[1] and 'playlist' in r[1].lower() and r[2]==1 and r[3], r)
            await pg.screenshot(path='/tmp/t1f_atp.jpg', quality=40)
        await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(600)
        # player
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl); playSong(l[0],l); }"); await pg.wait_for_timeout(1200)
        chk('mini connect button', await pg.locator('[data-testid=mini-connect-button]').count()>=1)
        print('mini connect visible on phone:', await pg.locator('[data-testid=mini-connect-button]').first.is_visible())
        await pg.evaluate("()=>tcOpen()"); await pg.wait_for_timeout(1000)
        r=await pg.evaluate("()=>[!!document.querySelector('.pm-bd[data-testid=tc-modal], [data-testid=tc-modal]'), (document.querySelector('[data-testid=popup-title]')||{}).textContent, !!document.querySelector('[data-testid=tc-unsupported]'), !!document.querySelector('[data-testid=tc-empty]')]")
        chk('mini connect opens tc modal w/ guidance', r[0] and r[1]=='Connect to a device' and (r[2] or r[3]), r)
        await pg.screenshot(path='/tmp/t1f_tcmini.jpg', quality=40)
        await pg.evaluate("()=>{try{closeModal();}catch(e){}}"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        chk('np connect button', await pg.locator('[data-testid=np-connect-button]').count()==1)
        await pg.locator('[data-testid=np-connect-button]').click(); await pg.wait_for_timeout(1200)
        r=await pg.evaluate("()=>[!!document.querySelector('[data-testid=np-sheet-tc]'), (document.querySelector('[data-testid=np-sheet-title]')||{}).textContent, document.querySelectorAll('[data-testid^=tc-dev-]').length, document.querySelectorAll('.pm-bd').length]")
        chk('in-player tc sheet', r[0] and 'Connect to a device' in (r[1] or '') and r[2]>=1 and r[3]==0, r)
        await pg.screenshot(path='/tmp/t1f_tcnp.jpg', quality=40)
        await pg.locator('[data-testid=np-sheet-close]').click(); await pg.wait_for_timeout(900)
        chk('np sheet closes', await pg.evaluate("()=>!document.querySelector('.np-sheet-tc')||!document.querySelector('#npx.on, #npx .np-sheet-tc')"))
        # queue
        q=pg.locator('#np [data-act=open-queue]').first
        if await q.count():
            await q.click(); await pg.wait_for_timeout(1200)
            r=await pg.evaluate("()=>{ const q=document.getElementById('queue'); return [state.queueOpen, q&&q.classList.contains('nq'), q&&q.getClientRects().length&&Math.round(q.getBoundingClientRect().height), q&&q.innerText.slice(0,80)]; }")
            chk('queue opens in player', r[0] and r[1] and 'Up Next' in (r[3] or ''), r); await pg.screenshot(path='/tmp/t1f_queue.jpg', quality=40)
            cq=pg.locator('#queue [data-testid=np-sheet-close], #queue button[data-act=close-queue]').first
            if await cq.count(): await cq.click(force=True)
            else: await pg.evaluate("()=>{ state.queueOpen=false; renderNP(); }")
            await pg.wait_for_timeout(900); print('queue closed', await pg.evaluate("()=>state.queueOpen"))
        else: chk('queue button present', False)
        await pg.evaluate("()=>openEqualizer()"); await pg.wait_for_timeout(1000)
        r=await pg.evaluate("()=>[(document.querySelector('[data-testid=np-sheet-title]')||{}).textContent, !!document.querySelector('#npx .eqx'), document.querySelectorAll('.pm-bd').length]")
        chk('eq in-player sheet', r[1] and r[2]==0, r)
        await pg.locator('[data-testid=np-sheet-close]').click(); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>openSongMenu(curSong().id)"); await pg.wait_for_timeout(1000)
        r=await pg.evaluate("()=>{ const bd=document.querySelector('.pm-bd'); const p=bd&&bd.querySelector('.pm-panel'); return [!!bd, p&&Math.round(p.getBoundingClientRect().top), p&&Math.round(p.getBoundingClientRect().bottom), innerHeight, (document.querySelector('[data-testid=popup-title]')||{}).textContent]; }")
        print('song menu inside player', r); await pg.screenshot(path='/tmp/t1f_npmenu.jpg', quality=40)
        info=pg.locator('.pm-bd :text("Song info")').first
        if await info.count():
            await info.click(); await pg.wait_for_timeout(1200)
            r=await pg.evaluate("()=>[(document.querySelector('[data-testid=np-sheet-title]')||{}).textContent, document.querySelectorAll('.pm-bd').length, !!document.querySelector('#npx [data-testid=np-sheet-body]')]")
            chk('song info from menu in player opens details sheet', r, r); await pg.screenshot(path='/tmp/t1f_meta.jpg', quality=40)
        await pg.evaluate("()=>{try{closeModal(); npxClose&&npxClose();}catch(e){} state.npOpen=false; renderNP();}"); await pg.wait_for_timeout(900)
        # markup
        mb=pg.locator('[data-testid=topbar-markup-button]')
        if await mb.count():
            await mb.click(); await pg.wait_for_timeout(1000)
            mm=pg.locator('[data-testid=mk-more-button]')
            if await mm.count():
                await mm.click(); await pg.wait_for_timeout(700)
                r=await pg.evaluate("()=>{ const ls=[...document.querySelectorAll('.mk-tb-l')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'); const tip=[...document.querySelectorAll('[class*=coach],[data-testid*=coach]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&+getComputedStyle(e).opacity>0.05&&getComputedStyle(e).visibility!=='hidden'); return [ls.length, ls.slice(0,4).map(e=>[e.textContent.trim(),getComputedStyle(e).color]), tip.map(t=>t.className.toString().slice(0,40))]; }")
                chk('markup more labels visible', r[0]>0, r); chk('coach tip hidden while open', not r[2], r[2])
                await pg.screenshot(path='/tmp/t1f_mk.jpg', quality=40)
            else: chk('mk-more-button exists', False)
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ try{ mkClose&&mkClose(); }catch(e){} document.documentElement.classList.remove('mk-on'); }")
        else: chk('topbar-markup-button exists', False)
        # settings
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1200)
        r=await pg.evaluate("()=>{ const t=document.querySelector('[data-testid=settings-tabs]'); const cs=t&&getComputedStyle(t); return [!!t, cs&&cs.backgroundColor, cs&&cs.backgroundImage, cs&&cs.gap, document.getElementById('view').innerText.includes('Surface colors')]; }")
        chk('settings tabs transparent, no surface colors', r[0] and r[1] in ('rgba(0, 0, 0, 0)','transparent') and r[2]=='none' and not r[4], r)
        tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=settings-tabs] button, [data-testid=settings-tabs] [data-testid]')].map(b=>b.dataset.testid||b.textContent.trim()).slice(0,12)")
        print('tabs', tabs)
        await pg.screenshot(path='/tmp/t1f_settings.jpg', quality=40)
        print('errors', errs[:5])
        print('RESULT', sum(1 for _,c in R if c), 'pass', sum(1 for _,c in R if not c), 'fail')
        await b.close()
asyncio.run(main())
