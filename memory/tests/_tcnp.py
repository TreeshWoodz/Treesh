import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp,tag in [(p.devices['iPhone 13'],'m'),({'viewport':{'width':1366,'height':800}},'d')]:
            ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
            await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl).slice(0,4); playSong(l[0],l); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
            await pg.locator('[data-testid=np-connect-button]').first.click(); await pg.wait_for_timeout(1900)
            print(tag, await pg.evaluate("()=>[!!document.querySelector('[data-testid=np-sheet-tc]'), !!document.querySelector('#modal .pm-panel'), (document.querySelector('[data-testid=np-sheet-title]')||{}).textContent, !!document.querySelector('#npx #tc-body [data-testid=tc-device-list]')]"), errs[:2])
            await pg.screenshot(path=f'/tmp/tcnp_{tag}.png')
            await pg.locator('[data-testid=np-sheet-close]').click(); await pg.wait_for_timeout(600)
            print('  closed', await pg.evaluate("()=>!document.querySelector('[data-testid=np-sheet-tc]')"))
            await ctx.close()
        await b.close()
asyncio.run(main())
