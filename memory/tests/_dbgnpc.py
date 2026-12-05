import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp,tag in [({'width':390,'height':844},'m'),({'width':1440,'height':900},'d')]:
            ctx=await b.new_context(viewport=vp)
            await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>npsOpen()"); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>{ const s=document.querySelector('[data-testid=np-style-controls]'); s&&s.scrollIntoView({block:'start'}); }"); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'/app/memory/tests/_npc_sheet_{tag}.jpg', quality=45)
            for st in ['neon','prism']:
                await pg.click(f'[data-testid="np-style-npc-style-{st}"]'); await pg.wait_for_timeout(300)
            await pg.click('[data-testid="np-style-npc-col-accent"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>npsClose(true)"); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'/app/memory/tests/_npc_np_{tag}.jpg', quality=45)
            print(tag, errs, await pg.evaluate("()=>[document.documentElement.className.match(/npc-\\w+|pp-\\w+/g), LS.get('treesh_pp',null), !!document.getElementById('npc-css')]"))
            await ctx.close()
        await b.close()
asyncio.run(main())
