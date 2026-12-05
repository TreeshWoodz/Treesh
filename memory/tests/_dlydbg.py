import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{ const s=SONGS.find(x=>x.lyrics&&x.lyrics.length>12); playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""()=>{ const q=s=>document.querySelector(s), cs=(e,k)=>e?k.map(x=>getComputedStyle(e)[x]):null;
          const sh=q('#np .np9-shell'); return {shell:cs(sh,['display','gridTemplateAreas','gridTemplateColumns','gridTemplateRows']), kids:[...sh.children].map(c=>[c.className.slice(0,40), getComputedStyle(c).display, getComputedStyle(c).gridArea]), main:cs(q('#np .np9-lyr-main'),['display']), side:cs(q('#np .np-side'),['gridArea','display','containerType','alignSelf','height']), reg:cs(q('#np-lyric-region'),['gridArea','display','containerType']), mainKids:[...(q('#np .np9-lyr-main')||{children:[]}).children].map(c=>[c.id||c.className.slice(0,30), getComputedStyle(c).gridArea])}; }"""))
        await b.close()
asyncio.run(main())
