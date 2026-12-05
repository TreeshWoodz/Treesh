import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':860})
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1300)
        await pg.evaluate("()=>{ document.querySelector('#np .np9-body').scrollTop=1500; }"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("""async()=>{ const b=document.querySelector('#np .np9-body'); const out=[b.scrollTop, getComputedStyle(b).scrollBehavior]; let n=0; const orig=window.renderNP; window.renderNP=function(){ n++; return orig.apply(this,arguments); };
          document.querySelector('[data-testid=dnp-tab-overview]').click(); for(let i=0;i<12;i++){ await new Promise(r=>setTimeout(r,80)); out.push([Math.round(document.querySelector('#np .np9-body').scrollTop), _dnp.raf?1:0, Math.round(_dnp.target)]); } out.push('renders',n); return out; }"""))
        await b.close()
asyncio.run(main())
