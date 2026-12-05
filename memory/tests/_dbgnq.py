import asyncio, json
from playwright.async_api import async_playwright
from _dbgpl import SEED, EXE
INIT="if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_np_idle','true'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"
GEO="""()=>{ const p=document.querySelector('#queue .queue-panel'), b=document.querySelector('#np .np9-body'), r=document.querySelector('#np .np9'); const rc=e=>e?(x=>[Math.round(x.left),Math.round(x.top),Math.round(x.width),Math.round(x.height)])(e.getBoundingClientRect()):null;
 return {nq:document.getElementById('queue').className, open:r&&r.classList.contains('nq-open'), panel:rc(p), panelBg:p&&getComputedStyle(p).backgroundColor, body:rc(b), bodyT:b&&getComputedStyle(b).transform.slice(0,60), list:p&&(l=>[l.scrollHeight,l.clientHeight,getComputedStyle(l).overflowY])(p.querySelector('[data-reorder]')) }; }"""
async def run(b,vp,tag):
    ctx=await b.new_context(viewport=vp, has_touch=vp['width']<600)
    await ctx.add_init_script(INIT)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate(SEED)
    await pg.evaluate("()=>{ localStorage.setItem('treesh_np_idle','false'); state.npIdle=false; playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{ state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(350)
    await pg.screenshot(path=f'/app/memory/tests/_nq_{tag}_mid.jpg', quality=40)
    await pg.wait_for_timeout(900)
    print(tag,'open',json.dumps(await pg.evaluate(GEO)))
    await pg.screenshot(path=f'/app/memory/tests/_nq_{tag}_open.jpg', quality=45)
    await pg.evaluate("()=>{ const l=document.querySelector('#queue [data-reorder]'); l.scrollTop=400; }"); await pg.wait_for_timeout(300)
    print(tag,'scrolled', await pg.evaluate("()=>document.querySelector('#queue [data-reorder]').scrollTop"))
    await pg.click('#queue .queue-panel [data-act="close-queue"]'); await pg.wait_for_timeout(1000)
    print(tag,'closed',json.dumps(await pg.evaluate(GEO)))
    if vp['width']>=1024:
        await pg.evaluate("()=>{ localStorage.setItem('treesh_np_tv','black'); state.npIdle=true; LS.set('treesh_np_idle',true); renderNP(); }")
        await pg.mouse.move(5,5); await pg.wait_for_timeout(6000+2800)
        await pg.screenshot(path=f'/app/memory/tests/_tv_{tag}_black.jpg', quality=45)
        print(tag,'tv',await pg.evaluate("()=>{ const r=document.querySelector('#np .np9').getBoundingClientRect(), a=document.querySelector('#np .np9-art').getBoundingClientRect(); return [document.documentElement.className.match(/npi-\\w+/g), [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)], Math.round(a.left+a.width/2), Math.round(a.top), Math.round(a.width)]; }"))
        await pg.mouse.move(400,400); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ localStorage.setItem('treesh_np_tv','accent'); }")
        await pg.wait_for_timeout(6000+2800)
        await pg.screenshot(path=f'/app/memory/tests/_tv_{tag}_accent.jpg', quality=45)
        await pg.mouse.move(600,500); await pg.wait_for_timeout(1600)
        print(tag,'woke',await pg.evaluate("()=>[document.documentElement.className.match(/npi-\\w+/g), Math.round(document.querySelector('#np .np9').getBoundingClientRect().left)]"))
    print(tag,'errors',errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,{'width':390,'height':844},'m')
        await run(b,{'width':1440,'height':900},'d')
        await b.close()
asyncio.run(main())
