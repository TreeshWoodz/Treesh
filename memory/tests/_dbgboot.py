import asyncio, json, time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
PROBE="""()=>{ const n=document.getElementById('mobile-nav'), m=document.querySelector('#mini [data-mini-root]'), cs=n&&getComputedStyle(n);
 return {mdk:document.documentElement.classList.contains('mdk'), pt:cs&&cs.paddingTop, h:n&&Math.round(n.getBoundingClientRect().height), mdkh:n&&n.style.getPropertyValue('--mdk-h'), mini:!!m, miniVis:m?getComputedStyle(m).opacity+'/'+getComputedStyle(m).visibility:null, cur:!!(window.curSong&&curSong()), nnr:n&&n.className, miniH:getComputedStyle(document.documentElement).getPropertyValue('--mini-h')}; }"""
async def run(b, label, init):
    ctx=await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    await ctx.add_init_script(init)
    pg=await ctx.new_page(); await pg.goto('http://localhost:3000/')
    for t in [800,1600,2500,3500,5000,7000]:
        await pg.wait_for_timeout(t - (0 if t==800 else [800,1600,2500,3500,5000,7000][[800,1600,2500,3500,5000,7000].index(t)-1]))
        print(label, t, json.dumps(await pg.evaluate(PROBE)))
    await pg.screenshot(path=f'/app/memory/tests/_boot_{label}.jpg', quality=40)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        base="if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); %s }"
        await run(b,'fresh',base % '')
        await run(b,'resume',base % "localStorage.setItem('treesh_resume',JSON.stringify({id:'perfektenz-rippin-and-runnin',t:42.5,q:[],b:null,at:Date.now()-60000}));")
        await run(b,'stale',base % "localStorage.setItem('treesh_resume',JSON.stringify({id:'perfektenz-rippin-and-runnin',t:42.5,q:[],b:null,at:Date.now()-600000})); localStorage.setItem('treesh_resume_closed',String(Date.now()-600000));")
        await b.close()
asyncio.run(main())
