import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}"); await pg.wait_for_timeout(300)
        for i,fn in enumerate(["openSongMenu(SONGS[0].id)","openSongFacts(SONGS[0].id)","tcOpen()","isLaunch()","viewSettings&&0"]):
            if '&&0' in fn: break
            try: await pg.evaluate("()=>{ try{ "+fn+" }catch(e){ return String(e) } }")
            except Exception as e: print(e); continue
            await pg.wait_for_timeout(1300)
            r=await pg.evaluate("()=>{ const t=document.querySelector('[data-testid=popup-top-bar]'); if(!t) return null; const ic=t.querySelector('.msh-ic'); const p=t.parentElement.querySelector('.msh-scroll'); if(p) p.scrollTop=260; return [t.textContent.trim(), ic.tagName, ic.getAttribute('data-lucide')||[...ic.classList].join(' '), !!t.querySelector('img'), getComputedStyle(t).backdropFilter]; }")
            print(fn,r); await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/m5_{i}.png')
            await pg.evaluate("()=>{ try{closeModal();closeModal2();}catch(e){} }"); await pg.wait_for_timeout(500)
        print(errs[:2]); await b.close()
asyncio.run(main())
