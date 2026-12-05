import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
SEED="""if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp in ({'width':390,'height':844},{'width':1440,'height':900}):
            ctx=await b.new_context(viewport=vp,has_touch=vp['width']<500)
            await ctx.add_init_script(SEED); pg=await ctx.new_page()
            await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
            await pg.evaluate("playSong(SONGS[3],SONGS); state.npOpen=true; renderNP();"); await pg.wait_for_timeout(1200)
            await pg.locator('[data-testid="np-style-btn"]').first.click(); await pg.wait_for_timeout(2500)
            await pg.locator('[data-testid="np-style-controls"]').scroll_into_view_if_needed(); await pg.wait_for_timeout(1500)
            r=await pg.evaluate("""()=>{const t=document.querySelector('[data-testid=np-style-npc-style-glow]'); const pv=t.querySelector('.npk-pv'); const cs=getComputedStyle(t), pc=getComputedStyle(pv);
              const r=t.getBoundingClientRect(); const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
              return {op:cs.opacity,vis:cs.visibility,anim:cs.animationName, pvop:pc.opacity, pvdisp:pc.display, pvfilter:pc.filter, rect:[r.width,r.height], top:top&&(top.className||top.tagName), html:t.innerHTML.slice(0,200)}}""")
            print(vp['width'], r)
            await pg.locator('[data-testid="np-style-controls"]').screenshot(path=f'/app/memory/tests/_t10_ctl_{vp["width"]}.png')
            await ctx.close()
        await b.close()
asyncio.run(main())
