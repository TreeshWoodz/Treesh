import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp,tag in [(p.devices['iPhone 13'],'m'),({'viewport':{'width':1366,'height':800}},'d')]:
            ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}"); await pg.wait_for_timeout(400)
            for i,fn in enumerate(['isLaunch()','tcOpen()']):
                await pg.evaluate("()=>"+fn); await pg.wait_for_timeout(1300)
                r=await pg.evaluate("""()=>{ const n=document.getElementById('mobile-nav'), h=document.querySelector('#app .gl-main > header'); const hit=(el)=>{ if(!el||!el.offsetParent) return 'n/a'; const r=el.getBoundingClientRect(); const x=document.elementFromPoint(innerWidth/2, r.top+r.height/2); return !!(x&&el.contains(x)); }; const p=document.querySelector('.pm-panel'); const pr=p.getBoundingClientRect(); return {nav:hit(n),hdr:hit(h),panel:[Math.round(pr.top),Math.round(pr.bottom)],title:(document.querySelector('[data-testid=popup-title]')||{}).textContent||null,hidden:document.querySelectorAll('.msh-hide').length}; }""")
                print(tag,fn,r); await pg.screenshot(path=f'/tmp/msh_{tag}{i}.png')
                await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(400)
            print(errs[:2]); await ctx.close()
        await b.close()
asyncio.run(main())
