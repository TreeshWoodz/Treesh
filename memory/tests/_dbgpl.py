import asyncio, json, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
SEED="""()=>{ const ids=SONGS.map(s=>s.id); state.playlists=[{id:'p1',name:'Late night drive with a really long playlist name',songIds:ids.slice(0,6)},{id:'p2',name:'Gym',songIds:ids.slice(6,9)},{id:'p3',name:'Chill',songIds:ids.slice(10,11)},{id:'p4',name:'Empty one',songIds:[]},{id:'p5',name:'Road trip summer 2026',songIds:ids.slice(12,20)}];
 state.playCounts={}; state.playCounts[ids[2]]=12; state.playCounts[ids[4]]=3; ids.slice(0,4).forEach(i=>{ state.favs=state.favs||[]; }); }"""
async def run(b,vp,tag):
    ctx=await b.new_context(viewport=vp, has_touch=vp['width']<600)
    await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
    pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate(SEED)
    await pg.evaluate("()=>navigate('playlists')"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'/app/memory/tests/_pl_{tag}.jpg', quality=45)
    await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(1500)
    y=await pg.evaluate("()=>{ const b=document.querySelector('[data-testid^=most-played-badge]'); if(!b) return -1; b.scrollIntoView({block:'center'}); return 1; }")
    await pg.wait_for_timeout(600)
    await pg.screenshot(path=f'/app/memory/tests/_fl_{tag}.jpg', quality=45)
    print(tag, y, await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=most-played-badge]')].map(b=>{ const r=b.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height), b.parentElement.className.slice(0,60)]; })"))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,{'width':390,'height':844},'m')
        await run(b,{'width':1440,'height':900},'d')
        await b.close()
if __name__=="__main__": asyncio.run(main())
