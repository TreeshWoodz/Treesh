import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':860})
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' or 'dnp' in m.text else None)
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
        sid=await pg.evaluate("()=>{ const s=SONGS.find(x=>(x.lyrics||[]).filter(l=>l.text&&l.t>0).length>10)||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); return s.id; }"); await pg.wait_for_timeout(1500)
        print('sid',sid, await pg.evaluate("()=>[document.documentElement.classList.contains('dnp-on'), !!document.querySelector('#np .np9.dnp'), document.querySelectorAll('#np [data-dnp-sec]').length, (()=>{const r=document.querySelector('#np .np9').getBoundingClientRect(); return [r.x,r.y,r.width,r.height]})(), document.querySelector('#np .np9-body').scrollHeight]"))
        await pg.screenshot(path='_dnp0.jpg', quality=45)
        await pg.mouse.move(900,500)
        for i in range(6): await pg.mouse.wheel(0,220); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(900)
        await pg.screenshot(path='_dnp1.jpg', quality=45)
        await pg.evaluate("()=>document.querySelector('#np [data-act=open-queue]:not([data-dnp-skip])').click()"); await pg.wait_for_timeout(1400)
        for k in range(5):
            print(await pg.evaluate("()=>[...document.querySelectorAll('#np .dnp-sec')].map(x=>{ const r=x.getBoundingClientRect(); return [x.dataset.dnpSec, Math.round(r.width), getComputedStyle(x).transform.slice(0,40), x.className] })"))
            await pg.wait_for_timeout(300)
        await pg.screenshot(path='_dnp2.jpg', quality=45)
        await pg.evaluate("()=>document.querySelector('#np [data-dnp-sec=more]').scrollIntoView()"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='_dnp3.jpg', quality=45)
        print(await pg.evaluate("()=>[document.querySelector('#np .np9-body').scrollTop, _dnp.cur, document.querySelector('#queue').childElementCount]"))
        print(errs[:6])
        await b.close()
asyncio.run(main())
