import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True)
        await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_np_idle','true'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(6000+2600)
        print(await pg.evaluate("()=>{ const h=document.querySelector('.npi-hint'); const out=[]; for(const ss of document.styleSheets){ try{ for(const r of ss.cssRules){ if(r.selectorText&&h.matches(r.selectorText)&&/display/.test(r.cssText)) out.push(r.cssText.slice(0,200)); if(r.cssRules) for(const r2 of r.cssRules){ if(r2.selectorText&&h.matches(r2.selectorText)&&/display/.test(r2.cssText)) out.push('@'+(r.conditionText||'')+' '+r2.cssText.slice(0,200)); } } }catch(e){} } return out; }")); print(await pg.evaluate("()=>{ const h=document.querySelector('.npi-hint'); if(!h) return ['none', localStorage.getItem('treesh_np_idle_hint')]; const cs=getComputedStyle(h), b=h.getBoundingClientRect(); return [cs.opacity, cs.display, cs.visibility, [b.left,b.top,b.width,b.height], h.parentElement.className.slice(0,40)]; }"))
        await pg.screenshot(path='/app/memory/tests/_npi_m_hint.jpg', quality=40)
        await b.close()
asyncio.run(main())
