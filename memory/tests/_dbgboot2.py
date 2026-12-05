import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
PROBE="""()=>{ const m=document.querySelector('#mini [data-mini-root]'); if(!m) return null; const card=m.querySelector('.gl-mini'); const r=m.getBoundingClientRect(), cr=card&&card.getBoundingClientRect();
 const chain=[]; let e=card; while(e&&e!==document.body){ const cs=getComputedStyle(e); chain.push([e.id||e.className.toString().slice(0,40), cs.opacity, cs.visibility, cs.display, cs.transform.slice(0,40), cs.zIndex, cs.position, cs.clipPath, cs.filter]); e=e.parentElement; }
 const hit=document.elementFromPoint(cr.left+cr.width/2, cr.top+cr.height/2);
 const n=document.getElementById("mobile-nav"), inn=n.querySelector(":scope > div:not(.nnr)"); return {mdkb:document.documentElement.style.getPropertyValue("--mdk-b"), navB:getComputedStyle(n).bottom, navAnim:n.getAnimations().map(a=>a.animationName||a.transitionProperty), navR:JSON.stringify(n.getBoundingClientRect()), innTop:inn.getBoundingClientRect().top, innOff:inn.offsetTop, navOH:n.offsetHeight, root:[r.left,r.top,r.width,r.height], card:cr&&[cr.left,cr.top,cr.width,cr.height], hit:hit&&(hit.id||hit.className.toString().slice(0,60)), chain, html:m.outerHTML.slice(0,300), cls:document.documentElement.className}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); localStorage.setItem('treesh_resume',JSON.stringify({id:'perfektenz-rippin-and-runnin',t:42.5,q:[],b:null,at:Date.now()-60000})); }")
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(5000)
        print(json.dumps(await pg.evaluate(PROBE),indent=None))
        await b.close()
asyncio.run(main())
