import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(**p.devices['iPhone 13'])
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
        print(await pg.evaluate("""()=>{ const out=[]; const walk=(el,d)=>{ for(const c of el.children){ const cs=getComputedStyle(c); out.push('  '.repeat(d)+c.tagName+'#'+(c.id||'')+' .'+(c.className&&c.className.baseVal===undefined?c.className:'').toString().slice(0,90)+' ['+cs.position+' '+cs.transform.slice(0,20)+' anim:'+cs.animationName+']'); if(d<3 && c.tagName!=='svg' && !/^(P|SPAN|BUTTON|A|IMG|I)$/.test(c.tagName)) walk(c,d+1); } }; walk(document.getElementById('app'),0); return out.slice(0,60).join('\\n'); }"""))
        print(await pg.evaluate("()=>[...document.body.children].map(e=>e.tagName+'#'+e.id+' '+e.children.length).join(' | ')"))
        await b.close()
asyncio.run(main())
