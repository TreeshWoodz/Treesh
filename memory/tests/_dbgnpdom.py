import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
PROBE="""()=>{ const r=document.querySelector('#np .np9'); const out=[]; const walk=(el,d)=>{ if(d>4) return; [...el.children].forEach(c=>{ const b=c.getBoundingClientRect(); out.push('  '.repeat(d)+c.tagName.toLowerCase()+'.'+String(c.className).split(' ').slice(0,3).join('.')+' '+Math.round(b.left)+','+Math.round(b.top)+' '+Math.round(b.width)+'x'+Math.round(b.height)); if(!/np9-dock|np9-acts|dnp-secs|np9-bg|np-bg/.test(c.className)) walk(c,d+1); }); }; walk(r,0); return out.join('\\n'); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp,tag in [({'width':390,'height':844},'m'),({'width':1440,'height':900},'d')]:
            ctx=await b.new_context(viewport=vp)
            await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
            pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
            print(tag); print(await pg.evaluate(PROBE))
            await ctx.close()
        await b.close()
asyncio.run(main())
