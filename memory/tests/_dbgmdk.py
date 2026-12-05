import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(**p.devices['iPhone 13'])
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000)
        await pg.evaluate("()=>{ document.querySelectorAll('#toast > *').forEach(e=>e.remove()); clearNavNotify(); playSong(SONGS[0],SONGS); }"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>{ const n=document.getElementById('mobile-nav').getBoundingClientRect(), m=document.querySelector('#mini [data-mini-root]').getBoundingClientRect(), b=document.querySelector('#mobile-nav .gl-bnav-item').getBoundingClientRect(); return {mdk:document.documentElement.classList.contains('mdk'), nav:[n.top,n.bottom,n.left,n.right], mini:[m.top,m.bottom,m.left,m.right], btnTop:b.top} }"))
        await pg.screenshot(path='_mdk0.jpg', quality=50, clip={'x':0,'y':560,'width':390,'height':284})
        await pg.evaluate("()=>{ state.notifInBottom=true; toast('Added to playlist','Late Night'); }"); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='_mdk1.jpg', quality=50, clip={'x':0,'y':500,'width':390,'height':344})
        await pg.wait_for_timeout(4800)
        await pg.evaluate("()=>{ state.miniFloat=true; renderMini(); }"); await pg.wait_for_timeout(900)
        await pg.screenshot(path='_mdk2.jpg', quality=50, clip={'x':0,'y':560,'width':390,'height':284})
        await pg.evaluate("()=>{ state.miniFloat=false; renderMini(); state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{ const l=document.querySelector('#queue [data-reorder]'); l.scrollTop=l.scrollHeight; }"); await pg.wait_for_timeout(900)
        await pg.screenshot(path='_mdk3.jpg', quality=50)
        print(errs[:4])
        await b.close()
asyncio.run(main())
