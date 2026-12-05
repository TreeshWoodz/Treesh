import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R="()=>{ const f=s=>{ const e=[...document.querySelectorAll('#np '+s)].filter(x=>x.getClientRects().length&&!x.closest('.npl-ghost'))[0]; if(!e) return null; const r=e.getBoundingClientRect(); return [r.left|0,r.top|0,r.width|0,r.height|0]; }; return {dock:f('[data-testid=\"np-dock\"]'), acts:f('[data-testid=\"np-actions\"]')}; }"
async def run(b,w,h,mob):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['savionce-talk-about-me'],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    print(w,'normal',await pg.evaluate(R))
    await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    print(w,'lyrics',await pg.evaluate(R))
    if mob: print(await pg.evaluate("()=>document.getElementById('np-lyric-tools').innerHTML.slice(0,1500)"))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True); await run(b,1440,900,False); await b.close()
asyncio.run(main())
