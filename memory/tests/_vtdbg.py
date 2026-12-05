import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in ('warning','error') else None)
        await pg.goto('http://localhost:3000/', wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ const s=SONGS.find(x=>x.lyrics&&x.lyrics.length>12); playSong(s,SONGS); state.npOpen=true; state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""async()=>{ const out=[]; const vt=document.startViewTransition(()=>{ document.querySelector('#np .np9').classList.toggle('dly-focus'); });
          vt.ready.then(()=>out.push('ready '+Math.round(performance.now()))).catch(e=>out.push('ready err '+e));
          vt.finished.then(()=>out.push('finished '+Math.round(performance.now()))).catch(e=>out.push('fin err '+e));
          const t0=performance.now(); await new Promise(r=>setTimeout(r,1500));
          const an=document.getAnimations().filter(a=>a.effect&&a.effect.pseudoElement).map(a=>[a.effect.pseudoElement, a.playState, a.effect.getComputedTiming().duration, a.effect.getComputedTiming().iterations]);
          return {t0:Math.round(t0), out, an}; }""")
        print(json.dumps(r)[:1500]); print(errs[:4])
        await b.close()
asyncio.run(main())
