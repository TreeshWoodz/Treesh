import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: popup top offset vs top-bar toast appearing/disappearing while popup is open (mobile)
Q="()=>{ const p=document.querySelector('.pm-panel.msh'); const s=document.querySelector('#app .gl-main > header .topbar-surface')||document.querySelector('#app .gl-main > header'); let hb=0; document.querySelectorAll('#app .gl-main > header .topbar-surface, #app .gl-main > header .topbar-surface > *').forEach(x=>{const r=x.getBoundingClientRect(); if(r.height) hb=Math.max(hb,r.bottom)}); return [p&&Math.round(p.getBoundingClientRect().top), Math.round(hb), Math.round(document.querySelector('#app .gl-main > header').getBoundingClientRect().bottom)]; }"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(9000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(900); print('open', await pg.evaluate(Q))
        await pg.evaluate("()=>toast('Saved to library','TEST toast')")
        for t in [300,800,1500,3000,5000,8000]:
            await pg.wait_for_timeout(t - (0 if t==300 else [300,800,1500,3000,5000,8000][[300,800,1500,3000,5000,8000].index(t)-1]))
            print(t, await pg.evaluate(Q))
            if t==800: await pg.screenshot(path='/tmp/t1t_800.jpg', quality=40)
        print('kids', await pg.evaluate("()=>[...document.querySelectorAll('#app .gl-main > header .topbar-surface, #app .gl-main > header .topbar-surface > *')].map(x=>{const r=x.getBoundingClientRect(); const cs=getComputedStyle(x); return [x.className.toString().slice(0,50), x.dataset.testid, Math.round(r.top), Math.round(r.bottom), cs.opacity, cs.visibility, x.innerText.slice(0,20)]})"))
        await b.close()
asyncio.run(main())
