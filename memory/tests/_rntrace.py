import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONG_BY_ID['savionce-talk-about-me'],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("""()=>{ window._rn=[]; const o=renderNP; renderNP=function(){ window._rn.push((new Error()).stack.split('\\n').slice(2,7).map(s=>s.trim().slice(0,90)).join(' | ')); return o.apply(this,arguments); };
          const r=document.querySelector('#np .np9'); window._mo=new MutationObserver(m=>{ m.forEach(x=>{ if(x.removedNodes.length) window._rn.push('removed '+[...x.removedNodes].map(n=>n.className&&String(n.className).slice(0,30)).join(',')+' from '+String(x.target.className||x.target.id).slice(0,30)); }); }); window._mo.observe(document.getElementById('np'),{childList:true}); }""")
        await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(400)
        print('\n'.join(await pg.evaluate("()=>window._rn")))
        await b.close()
asyncio.run(main())
