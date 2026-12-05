import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ const s=SONGS.find(x=>(x.lyrics||[]).filter(l=>l.sec).length>3)||SONGS[0]; playSong(s); state.npOpen=true; state.npFull=false; state.showLyrics=false; renderNP(); }"); await pg.wait_for_timeout(2000)
    await pg.locator('[data-testid=dnp-lyrics-full]').first.click(); await pg.wait_for_timeout(9000)
    await pg.screenshot(path='/app/memory/tests/_lyfs.jpg',quality=45)
    print(await pg.evaluate("""()=>{ const out=[]; const walk=(e,d)=>{ if(d>9) return; if(e.id==='np-lyrics') { out.push('LYRICS'); return; } const b=e.getBoundingClientRect(); if(b.width>0&&b.height>0) out.push('  '.repeat(d)+e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+'.'+String(e.className).replace(/\\s+/g,'.').slice(0,90)+' ['+[b.left,b.top,b.width,b.height].map(Math.round)+']'+(e.dataset.testid?' tid='+e.dataset.testid:'')); [...e.children].forEach(c=>walk(c,d+1)); }; const r=document.querySelector('.np9-body'); walk(r,0); out.push(getComputedStyle(document.querySelector('.np9-lyr-foot')).position); return out.slice(0,90).join('\\n'); }"""))
    await b.close()
asyncio.run(main())
