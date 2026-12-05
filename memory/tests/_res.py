import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def run(b,tag,vp,mob,mode,dnp):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT+f";localStorage.setItem('treesh_dly',JSON.stringify('{mode}'));"); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate(f"()=>{{ playSong(SONG_BY_ID['marq-c-cherry']); state.npOpen=true; state.showLyrics={'false' if dnp else 'true'}; renderNP(); }}"); await pg.wait_for_timeout(1800)
    sel='.dnp-ly, [data-testid=dnp-lyrics], #dnp-lyrics' if dnp else '#np-lyrics'
    el=pg.locator(sel).first
    if not await el.count(): print(tag,'no lyrics box'); await ctx.close(); return
    bb=await el.bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+min(bb['height']/2,200))
    if mob:
      await pg.evaluate(f"()=>{{ const e=document.querySelector('{sel}'); e.dispatchEvent(new TouchEvent('touchstart',{{bubbles:true}})); e.scrollTop+=300; e.dispatchEvent(new Event('scroll')); }}")
    else: await pg.mouse.wheel(0,500)
    await pg.wait_for_timeout(900)
    print(tag, await pg.evaluate("()=>{ const r=[...document.querySelectorAll('#lyric-resume, [data-act=lyric-resume], [data-act*=resume]')].map(e=>{ const b=e.getBoundingClientRect(), c=getComputedStyle(e); return [e.id||e.dataset.act, e.className.includes('hidden'), c.display, c.opacity, c.visibility, Math.round(b.top), Math.round(b.left)]; }); return [r, _lyricUserScrollUntil>Date.now()]; }"))
    await pg.screenshot(path=f'/app/memory/tests/_res_{tag}.jpg',quality=35); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'split',{'width':1440,'height':900},False,'split',False)
    await run(b,'focus',{'width':1440,'height':900},False,'focus',False)
    await run(b,'dnp',{'width':1440,'height':900},False,'split',True)
    await run(b,'mob',{'width':390,'height':844},True,'split',False)
    await b.close()
asyncio.run(main())
