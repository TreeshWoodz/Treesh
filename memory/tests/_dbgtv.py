import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in ('warning','error') else None)
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ localStorage.setItem('treesh_np_idle','true'); state.npIdle=true; renderNP(); }")
        for t in [6500,7300,8000,9000]:
            await pg.wait_for_timeout(t-(6500 if t==6500 else [6500,7300,8000,9000][[6500,7300,8000,9000].index(t)-1]))
            print(t, await pg.evaluate("()=>{ const r=document.querySelector('#np .np9'), st=r.querySelector('.np9-stage'), a=st.querySelector('.np9-art'), ar=a.getBoundingClientRect(), rr=r.getBoundingClientRect(); return [r.className.match(/np\\S*|dnp\\S*/g).join(' '), document.documentElement.className.match(/npi\\S*/g), st.getAttribute('style'), [Math.round(ar.left+ar.width/2), Math.round(rr.left+rr.width/2)], NPI.on]; }"))
        print(await pg.evaluate("()=>{ const r=npiRoot(), b=r&&r.querySelector('.np9-body'); return {can:npiCan(), idle:state.npIdle, open:state.npOpen, ly:state.showLyrics, nps:state.npsOpen, q:state.queueOpen, hid:document.hidden, art:!!(r&&r.querySelector('.np9-stage > .np9-art')), dnp:r&&r.classList.contains('dnp'), st:b&&b.scrollTop, act:document.activeElement&&document.activeElement.outerHTML.slice(0,120), dlg:[...document.querySelectorAll('[role=dialog],[aria-modal=true]')].filter(el=>!el.closest('#np')&&el.getClientRects().length).map(e=>e.outerHTML.slice(0,160))}; }"))
        print(errs[:5])
        await b.close()
asyncio.run(main())
