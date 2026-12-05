import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    sid=await pg.evaluate("()=>{ const s=SONGS.find(x=>(x.lyrics||[]).filter(l=>l.sec).length>3)||SONGS[0]; playSong(s); state.npOpen=true; state.npFull=false; state.showLyrics=false; renderNP(); return s.id+' '+[...new Set((s.lyrics||[]).map(l=>l.sec).filter(Boolean))].join('|'); }"); print(sid)
    await pg.wait_for_timeout(2500)
    await pg.screenshot(path='/app/memory/tests/_lyfs0.jpg',quality=45)
    await pg.locator('[data-testid=dnp-lyrics-full]').first.click(); await pg.wait_for_timeout(2000)
    await pg.screenshot(path='/app/memory/tests/_lyfs.jpg',quality=45)
    print(await pg.evaluate("""()=>{ const r=document.querySelector('.lyh-cast').closest('[class*=np]')||document.body; const q=s=>{ const e=r.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return [e.className.slice(0,80),Math.round(b.left),Math.round(b.width)]; }; return {root:q(':scope'), perf:q('.perf-swap'), lyh:q('[class*=lyh]'), lyhs:[...r.querySelectorAll('[class*=lyh-]')].slice(0,8).map(e=>{const b=e.getBoundingClientRect(); return [e.className.slice(0,60),Math.round(b.left),Math.round(b.width)];})}; }"""))
    print(errs); await b.close()
asyncio.run(main())
