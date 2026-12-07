import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        for i,fn in enumerate(["openMetadata(SONGS[0].id)","clOpen()","renderParentalModal&&renderParentalModal()","sbAuthOpen()","openSongMenu(SONGS[0].id)","tcOpen()","isLaunch()"]):
            try: await pg.evaluate("()=>{ try{ "+fn+" }catch(e){ return String(e) } }")
            except Exception as e: print(fn,e); continue
            await pg.wait_for_timeout(1200)
            r=await pg.evaluate("()=>{ const t=document.querySelector('[data-testid=popup-title]'); if(!t) return null; const tt=t.textContent.trim(); const body=document.querySelector('.msh-scroll'); const dup=body?[...body.querySelectorAll('*')].filter(e=>e.getClientRects().length&&!e.closest('.msh-hide')&&e.textContent.trim()===tt&&parseFloat(getComputedStyle(e).fontSize)>=16).length:-1; const x=body?[...body.querySelectorAll('[data-act$=close],[aria-label=Close]')].filter(e=>e.getClientRects().length).length:-1; return [tt,dup,x, body?body.innerText.slice(0,60).replace(/\\n/g,' | '):'']; }")
            print(fn[:22],r); await pg.screenshot(path=f'/tmp/dup{i}.png')
            await pg.evaluate("()=>{ try{closeModal();closeModal2();}catch(e){} }"); await pg.wait_for_timeout(500)
        print(errs[:2]); await b.close()
asyncio.run(main())
