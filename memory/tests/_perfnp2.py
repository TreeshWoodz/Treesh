import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
        for i in range(2):
            r=await pg.evaluate("""()=>{ const T={}; const wrap=(n)=>{ const f=window[n]; window[n]=function(){ const t=performance.now(); try{ return f.apply(this,arguments); } finally{ T[n]=(T[n]||0)+performance.now()-t; } }; return f; };
              const keep=['icons','fillSlider','wireNPSwipe','npBeatLoop','mkLyLoop','syncScrollLock','renderMini','dnpMount','npiArm','updateLyricHighlight','npArtHtml','npBgHtml','npPeekHtml','dlApply'].map(n=>[n,typeof window[n]==='function'?wrap(n):null]);
              const t=performance.now(); state.npOpen=true; renderNP(); const tot=performance.now()-t; const t2=performance.now(); document.body.offsetHeight; const lay=performance.now()-t2;
              keep.forEach(([n,f])=>{ if(f) window[n]=f; }); return {tot:Math.round(tot), layout:Math.round(lay), parts:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,Math.round(v)]))}; }""")
            print('open',i,r)
            await pg.wait_for_timeout(1500)
            r=await pg.evaluate("()=>{ const t=performance.now(); closeNP(); return Math.round(performance.now()-t); }")
            print('close',i,r)
            await pg.wait_for_timeout(1500)
        await b.close()
asyncio.run(main())
