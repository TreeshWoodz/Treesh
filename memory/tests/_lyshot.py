import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
SONG=sys.argv[1] if len(sys.argv)>1 else 'savionce-talk-about-me'
DUMP="""()=>{ const r=document.querySelector('#np .np9'); const out=[]; const vis=e=>{const b=e.getBoundingClientRect(); return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>0.05;};
 r.querySelectorAll('.np9-top, .np9-meta, .np9-meta *, .np9-stage, .np9-art, #np-lyric-region, #np-lyric-region > *, #np-lyrics, .np9-lyr-foot, .np9-lyr-foot > *, [class*="pill"], [class*="chip"], [data-testid*="artist"]').forEach(e=>{ if(!vis(e)) return; const b=e.getBoundingClientRect(); out.push([e.tagName, String(e.className).slice(0,70), e.dataset.testid||'', [b.left|0,b.top|0,b.width|0,b.height|0], (e.innerText||'').slice(0,40).replace(/\\n/g,' / ')]); });
 return out; }"""
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob)
    await ctx.add_init_script(INIT+"localStorage.setItem('treesh_np_idle','true');"); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("(id)=>{ const s=SONG_BY_ID[id]; playSong(s,SONGS); state.npOpen=true; state.showLyrics=true; renderNP(); }",SONG); await pg.wait_for_timeout(2500)
    await pg.screenshot(path=f'/app/memory/tests/_ly_{tag}_a.jpg',quality=45)
    if tag=='m': print('\n'.join(map(str,await pg.evaluate(DUMP))))
    await pg.evaluate("()=>npiSleep()"); await pg.wait_for_timeout(2200)
    await pg.screenshot(path=f'/app/memory/tests/_ly_{tag}_b.jpg',quality=45)
    if tag=='m': print('---idle'); print('\n'.join(map(str,await pg.evaluate(DUMP))))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
