import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
OBS="""()=>{ window.__loaf=[]; try{ new PerformanceObserver(l=>{ for(const e of l.getEntries()) window.__loaf.push({d:Math.round(e.duration), blocking:Math.round(e.blockingDuration), render:Math.round(e.renderStart?e.startTime+e.duration-e.renderStart:0), style:Math.round(e.styleAndLayoutStart?e.startTime+e.duration-e.styleAndLayoutStart:0), scripts:e.scripts.map(s=>[Math.round(s.duration), (s.sourceFunctionName||s.invoker||'').slice(0,40), Math.round(s.forcedStyleAndLayoutDuration)]).filter(x=>x[0]>3)}); }).observe({type:'long-animation-frame',buffered:false}); }catch(e){ window.__loaf.push(String(e)); } }"""
async def main():
    rate=float(sys.argv[1]) if len(sys.argv)>1 else 1
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        await pg.evaluate(OBS)
        await pg.tap('[data-testid=mini-player-expand-button]'); await pg.wait_for_timeout(1500)
        print('OPEN', json.dumps(await pg.evaluate("()=>window.__loaf.splice(0)")))
        await pg.tap('[data-testid=now-playing-close-button]'); await pg.wait_for_timeout(1500)
        print('CLOSE', json.dumps(await pg.evaluate("()=>window.__loaf.splice(0)")))
        await b.close()
asyncio.run(main())
