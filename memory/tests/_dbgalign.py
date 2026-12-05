import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for dev in ['iPhone 13','Pixel 7','iPhone SE']:
            ctx=await b.new_context(**p.devices[dev])
            await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
            pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
            await pg.evaluate("()=>{ document.querySelectorAll('#toast > *').forEach(e=>e.remove()); clearNavNotify(); playSong(SONGS[0],SONGS); }"); await pg.wait_for_timeout(1600)
            r=await pg.evaluate("""()=>{ const c=(el)=>{ const r=el.getBoundingClientRect(); return Math.round((r.left+r.width/2)*10)/10; }; const row=document.querySelector('#mini .gl-mini > div:first-child'); return {cover:c(row.querySelector('[data-act="mini-open"] > div:first-child')), game:c(document.querySelector('#mobile-nav .gl-bnav-item svg')), chev:c(row.querySelector(':scope > div:last-child').lastElementChild), last:c([...document.querySelectorAll('#mobile-nav .gl-bnav-item')].pop())} }""")
            print(dev, r)
            vw=ctx.pages[0].viewport_size
            await pg.screenshot(path=f'_al_{dev.replace(" ","")}.jpg', quality=50, clip={'x':0,'y':vw['height']-170,'width':vw['width'],'height':170})
            await ctx.close()
        await b.close()
asyncio.run(main())
