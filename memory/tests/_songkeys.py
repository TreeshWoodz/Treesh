import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/', wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        r=await pg.evaluate("""()=>{ const keys={}; SONGS.forEach(s=>Object.keys(s).forEach(k=>{ const v=s[k]; if(v==null||v===''||(Array.isArray(v)&&!v.length)) return; keys[k]=(keys[k]||0)+1; }));
          const ex=SONGS.find(s=>s.credits)||SONGS[0]; const pick=o=>{ const c={}; for(const k in o){ if(k==='lyrics') continue; const v=o[k]; c[k]=typeof v==='string'?v.slice(0,80):v; } return c; };
          const gen={}; SONGS.forEach(s=>{ gen[s.genre||'(none)']=(gen[s.genre||'(none)']||0)+1; });
          return {n:SONGS.length, keys, ex:pick(ex), gen, credits:SONGS.filter(s=>s.credits).slice(0,3).map(s=>s.credits), arts:(typeof ARTISTS!=='undefined'?ARTISTS.length:null)}; }""")
        print(json.dumps(r,indent=0)[:5000])
        await b.close()
asyncio.run(main())
