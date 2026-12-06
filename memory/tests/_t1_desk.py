import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: desktop popups unchanged + mobile markup more menu + settings page
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        S=init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})
        ctx=await b.new_context(viewport={'width':1366,'height':800}); await ctx.add_init_script(S)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        for n,js in [('isLaunch',"()=>isLaunch()"),('songmenu',"()=>openSongMenu(SONGS[0].id)"),('tc',"()=>tcOpen()"),('auth',"()=>sbAuthOpen()")]:
            await pg.evaluate(js); await pg.wait_for_timeout(900)
            r=await pg.evaluate("()=>{ const p=[...document.querySelectorAll('.pm-panel')].pop(); const r=p.getBoundingClientRect(); return [document.querySelectorAll('[data-testid=popup-top-bar]').length, Math.round(r.left+r.width/2), Math.round(r.top+r.height/2), Math.round(r.width), getComputedStyle(p).backgroundColor, document.documentElement.classList.contains('msh-on')]; }")
            print('DESKTOP', n, r, 'PASS' if r[0]==0 and abs(r[1]-683)<40 and not r[5] else 'FAIL')
            if n=='tc': await pg.screenshot(path='/tmp/t1d_desk_tc.jpg', quality=40)
            await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(500)
        await ctx.close()
        ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(S); pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(400)
        await pg.locator('[data-testid=topbar-markup-button]').click(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='/tmp/t1m_mk0.jpg', quality=40)
        mm=pg.locator('[data-testid=mk-more-button]')
        print('mk-more count', await mm.count())
        if await mm.count():
            await mm.first.click(); await pg.wait_for_timeout(800)
            r=await pg.evaluate("()=>{ const ls=[...document.querySelectorAll('.mk-tb-l')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'); const tips=[...document.querySelectorAll('[class*=coach],[class*=mk-tip],[data-testid*=coach],[data-testid*=tip]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&+getComputedStyle(e).opacity>0.05&&getComputedStyle(e).visibility!=='hidden'); return [ls.length, ls.slice(0,8).map(e=>[e.textContent.trim(),getComputedStyle(e).color,getComputedStyle(e).fontSize]), tips.map(t=>(t.dataset.testid||t.className.toString()).slice(0,50))]; }")
            print('MK labels', json.dumps(r))
            await pg.screenshot(path='/tmp/t1m_mk1.jpg', quality=40)
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("()=>{ const t=document.querySelector('[data-testid=settings-tabs]'); const cs=t&&getComputedStyle(t); const kids=t?[...t.querySelectorAll('button')].filter(b=>b.getClientRects().length):[]; const gaps=kids.slice(1,4).map((b,i)=>Math.round(b.getBoundingClientRect().left-kids[i].getBoundingClientRect().right)); return [!!t, cs&&cs.backgroundColor, cs&&cs.backgroundImage, cs&&cs.backdropFilter, cs&&cs.gap, gaps, kids.map(b=>b.dataset.testid||b.textContent.trim()).slice(0,10), document.body.innerText.includes('Surface colors')]; }")
        print('SETTINGS', json.dumps(r))
        await pg.screenshot(path='/tmp/t1m_set.jpg', quality=40)
        # search inside settings
        si=pg.locator('[data-testid=settings-search-input], [data-testid=settings-search] input, input[placeholder*="Search settings" i]').first
        if await si.count():
            await si.fill('theme'); await pg.wait_for_timeout(900)
            print('SEARCH', await pg.evaluate("()=>document.getElementById('view').innerText.slice(0,300).replace(/\\n+/g,' | ')"))
            await pg.screenshot(path='/tmp/t1m_setsearch.jpg', quality=40)
        else: print('settings search input not found')
        print('errs', errs[:4]); await b.close()
asyncio.run(main())
