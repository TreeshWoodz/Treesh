import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
ST="""()=>{ const r=document.querySelector('#np .np9'); const q=s=>r.querySelector(s); const rc=e=>e?(b=>[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)])(e.getBoundingClientRect()):null;
 return {idle:r.classList.contains('np-idle'), html:document.documentElement.classList.contains('npi-on'), dock:getComputedStyle(q('.np9-dock')).opacity, top:getComputedStyle(q('.np9-top')).visibility, art:rc(q('.np9-art')), title:rc(q('.np9-title')), root:rc(r), shield:!!q('.npi-shield'), playing:state.isPlaying}; }"""
async def run(b,vp,tag):
    ctx=await b.new_context(viewport=vp, has_touch=vp['width']<600)
    await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_np_idle','true'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1200)
    print(tag,'before',await pg.evaluate(ST))
    await pg.screenshot(path=f'/app/memory/tests/_npi_{tag}_0.jpg', quality=40)
    await pg.wait_for_timeout(5600)
    print(tag,'6.8s',await pg.evaluate(ST))
    await pg.wait_for_timeout(1700)
    await pg.screenshot(path=f'/app/memory/tests/_npi_{tag}_1.jpg', quality=40)
    print(tag,'idle',await pg.evaluate(ST))
    pp=await pg.evaluate("()=>{ const b=document.querySelector('#np .np9-play').getBoundingClientRect(); return [b.left+b.width/2,b.top+b.height/2]; }")
    was=await pg.evaluate("()=>state.isPlaying")
    if vp['width']<600: await pg.touchscreen.tap(pp[0],pp[1])
    else: await pg.mouse.click(pp[0],pp[1])
    await pg.wait_for_timeout(1300)
    s=await pg.evaluate(ST); print(tag,'after tap',s,'play state unchanged:',s['playing']==was)
    await pg.screenshot(path=f'/app/memory/tests/_npi_{tag}_2.jpg', quality=40)
    print(tag,'errors',errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,{'width':390,'height':844},'m')
        await run(b,{'width':1440,'height':900},'d')
        await b.close()
asyncio.run(main())
