import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for nm,vp in [('d',{'viewport':{'width':1440,'height':900}}),('m',p.devices['iPhone 13'])]:
            ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
            await pg.evaluate("()=>{ state.settingsTab='display'; navigate('settings'); }"); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>{ const r=[...document.querySelectorAll('input[type=range].rx')].filter(x=>x.offsetParent); if(r[2]) r[2].scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'shots/rng_{nm}_set.png')
            await pg.evaluate("()=>{ openVideoStudio(vsNew('16:9')); }"); await pg.wait_for_timeout(800)
            await pg.evaluate("async()=>{ await vsAddSong(vsSongs()[0].id); }"); await pg.wait_for_timeout(4000)
            await pg.evaluate("()=>{ _vs.sel=[_vs.p.clips[0].id]; vsSelUI(); vsInsp(); if(vsMob()) vsTab('edit'); }"); await pg.wait_for_timeout(600); await pg.screenshot(path=f'shots/rng_{nm}_vs.png')
            print(nm,errs[:2]); await ctx.close()
        await b.close()
asyncio.run(main())
