import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
WRAP="""()=>{ window.__pt={}; const names=['closeNP','syncScrollLock','dtSync','renderMini','stopKaraokeLoop','kfsExitFS','closeLyricPop','npmMini','npmClose','closeQueue','npiWake','wnInlEnd','icons','renderNP','renderView','updateMediaSession','bnLayout'];
  for(const n of names){ try{ const f=eval(n); if(typeof f!=='function') continue; const w=function(){ const t=performance.now(); try{ return f.apply(this,arguments); } finally{ const d=performance.now()-t; const o=window.__pt[n]=window.__pt[n]||[0,0]; o[0]+=d; o[1]++; } }; eval(n+'=w'); }catch(e){} } }"""
async def main():
    rate=float(sys.argv[1]) if len(sys.argv)>1 else 4
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        await pg.tap('[data-testid=mini-player-expand-button]'); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        await pg.evaluate(WRAP)
        await pg.evaluate("()=>{ window.__t0=performance.now(); }")
        await pg.tap('[data-testid=now-playing-close-button]'); await pg.wait_for_timeout(1500)
        print('PT', json.dumps({k:[round(v[0]),v[1]] for k,v in (await pg.evaluate("()=>window.__pt")).items()}))
        await b.close()
asyncio.run(main())
