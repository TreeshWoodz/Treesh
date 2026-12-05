import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
LOG="""(ms)=>new Promise(res=>{ const out=[]; const t0=performance.now(); function f(n){ const r=document.querySelector('#np .np9'), a=r&&r.querySelector('.np9-art'), sc=document.getElementById('npm-scrim'), bg=r&&r.querySelector('.np9-bg');
  if(r){ const rr=r.getBoundingClientRect(), ar=a?a.getBoundingClientRect():null; out.push([Math.round(n-t0), [Math.round(rr.left),Math.round(rr.top),Math.round(rr.width)], ar?[Math.round(ar.left),Math.round(ar.top),Math.round(ar.width)]:null, bg?getComputedStyle(bg).opacity.slice(0,4):'-', sc?getComputedStyle(sc).opacity.slice(0,4):'-']); } else out.push([Math.round(n-t0),'gone', sc?getComputedStyle(sc).visibility:'-']);
  if(n-t0<ms) requestAnimationFrame(f); else res(out); } requestAnimationFrame(f); })"""
MINI="()=>{ const m=document.querySelector('#mini [data-act=\"mini-open\"] > div:first-child'); const c=document.querySelector('#mini [data-mini-root] .gl-mini')||document.querySelector('#mini [data-mini-root]'); const f=x=>[Math.round(x.left),Math.round(x.top),Math.round(x.width)]; return {cov:m?f(m.getBoundingClientRect()):null, card:c?f(c.getBoundingClientRect()):null}; }"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in ('warning','error') and 'npm' in m.text else None)
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        print('MINI', await pg.evaluate(MINI))
        pr=pg.evaluate(LOG,900); await pg.tap('[data-testid=mini-player-expand-button]')
        print('OPEN', await pr)
        await pg.wait_for_timeout(900)
        print('open settled', await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'); return [r.className.match(/np\\S*/g), r.getAttribute('style').replace(/--np-[a-e]:[^;]*;\\s*/g,''), document.documentElement.className.match(/np-cover|cv-hide/g), getComputedStyle(document.getElementById('npm-scrim')).visibility]; }"))
        pr=pg.evaluate(LOG,900); await pg.tap('[data-testid=now-playing-close-button]')
        print('CLOSE', await pr)
        await pg.wait_for_timeout(700)
        print('closed', await pg.evaluate("()=>[!!document.querySelector('#np .np9'), document.body.style.position, document.documentElement.className.match(/np-cover|cv-hide/g), getComputedStyle(document.getElementById('npm-scrim')).visibility]"), 'MINI', await pg.evaluate(MINI))
        # swipe close
        await pg.tap('[data-testid=mini-player-expand-button]'); await pg.wait_for_timeout(1600)
        cdp=await ctx.new_cdp_session(pg)
        async def touch(t,y): await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':195,'y':y}]})
        await touch('touchStart',300)
        for i in range(1,9): await touch('touchMove',300+i*22); await pg.wait_for_timeout(16)
        print('drag', await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'); return [r.style.transform, getComputedStyle(document.getElementById('npm-scrim')).opacity, document.documentElement.className.match(/np-cover|cv-hide/g)]; }"))
        pr=pg.evaluate(LOG,800); await touch('touchEnd',0)
        print('SWIPE', await pr)
        await pg.wait_for_timeout(600)
        print('swiped', await pg.evaluate("()=>[!!document.querySelector('#np .np9'), state.npOpen, document.body.style.position, getComputedStyle(document.getElementById('npm-scrim')).visibility]"))
        # drag a little and let go: snaps back
        await pg.tap('[data-testid=mini-player-expand-button]'); await pg.wait_for_timeout(1600)
        await touch('touchStart',300)
        for i in range(1,4): await touch('touchMove',300+i*18); await pg.wait_for_timeout(30)
        await touch('touchEnd',0); await pg.wait_for_timeout(900)
        print('snapback', await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'); return [state.npOpen, r&&r.style.transform, getComputedStyle(document.getElementById('npm-scrim')).visibility, document.documentElement.className.match(/np-cover|cv-hide/g)]; }"))
        # reopen while closing
        await pg.tap('[data-testid=now-playing-close-button]'); await pg.wait_for_timeout(150)
        await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1000)
        print('reopen', await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'); return [state.npOpen, document.querySelectorAll('#np [data-np-root]').length, r&&r.className.includes('npm'), r&&r.getAttribute('style').replace(/--np-[a-e]:[^;]*;\\s*/g,'')]; }"))
        await pg.wait_for_timeout(800)
        print('still open', await pg.evaluate("()=>[state.npOpen, !!document.querySelector('#np .np9')]"), errs)
        await b.close()
asyncio.run(main())
