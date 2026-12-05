import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
Q="""(lyr)=>{ const b=document.querySelector('#np .np9-body'); const S=lyr?{cover:'.np-side button[data-act="toggle-lyrics"] > div:first-child',title:'.np-side button[data-act="toggle-lyrics"] .min-w-0 > p:nth-child(1)',artist:'.np-side button[data-act="toggle-lyrics"] .min-w-0 > p:nth-child(2)'}:{cover:'.np9-stage > .np9-art',title:'[data-testid="np-title"]',artist:'[data-testid="np-artist"]'};
 const o={}; for(const k in S){ const e=[...b.querySelectorAll(S[k])].filter(x=>x.getClientRects().length)[0]; o[k]=e?[e.tagName,e.className.slice(0,40),Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().top),Math.round(e.getBoundingClientRect().width),getComputedStyle(e).fontSize]:null; } return o; }"""
async def run(b,w,h,mob):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['savionce-talk-about-me'],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    print(w,'normal',await pg.evaluate(Q,False))
    await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    print(w,'lyrics',await pg.evaluate(Q,True))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True); await run(b,1440,900,False); await b.close()
asyncio.run(main())
