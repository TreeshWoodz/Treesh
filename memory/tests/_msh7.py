import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(9000); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        G="()=>{ const p=document.querySelector('.pm-panel'), s=document.querySelector('#app header .topbar-surface'); return [p&&Math.round(p.getBoundingClientRect().top), s&&Math.round(s.getBoundingClientRect().bottom)]; }"
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(1000); print('open',await pg.evaluate(G))
        await pg.evaluate("()=>toast('Saved','x')"); await pg.wait_for_timeout(1200); print('toast',await pg.evaluate(G))
        await pg.wait_for_timeout(5000); print('after',await pg.evaluate(G))
        await pg.evaluate("()=>{ closeModal(); const l=SONGS.filter(s=>s.audioUrl).slice(0,3); playSong(l[0],l); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>openSongMenu(curSong().id)"); await pg.wait_for_timeout(1300)
        print('np', await pg.evaluate("()=>{ const p=document.querySelector('.pm-panel'), t=document.querySelector('#np .np9-top'); return [Math.round(p.getBoundingClientRect().top), Math.round(t.getBoundingClientRect().bottom)]; }"), errs[:2])
        await pg.screenshot(path='/tmp/m7.png'); await b.close()
asyncio.run(main())
