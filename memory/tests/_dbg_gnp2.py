import asyncio, json
from playwright.async_api import async_playwright
exec(open('t_gnp_pill.py').read().split('R=[]')[0])
REC="""()=>{ window._rec=[]; const t0=performance.now(); const f=()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); window._rec.push([Math.round(performance.now()-t0), p?Math.round(p.getBoundingClientRect().top):null]); if(performance.now()-t0<700) requestAnimationFrame(f); }; requestAnimationFrame(f); document.addEventListener('click',()=>{window._rec.push(['click',Math.round(performance.now()-t0)]);},{capture:true,once:true}); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(4000)
        for t in ['nav-game','nav-library','nav-studios','nav-artists','nav-studios','nav-library']:
            await pg.evaluate(REC); await pg.click(f'[data-testid="{t}"]'); await pg.wait_for_timeout(900)
            r=await pg.evaluate("()=>window._rec"); print(t,len(r),r)
        # artist detail
        await pg.wait_for_timeout(500)
        el=pg.locator('[data-act="artist-open"], [data-act="artist"]').first
        print('artist els',await pg.locator('[data-act="artist-open"], [data-act="artist"]').count())
        if await el.count():
            await el.click(force=True); await pg.wait_for_timeout(1200)
            print(await pg.evaluate("()=>{const a=document.querySelector('aside .gl-nav-item.is-active'); const p=document.querySelector('[data-testid=sidebar-active-pill]'); return {view:state.view, act:a&&a.dataset.testid, at:a&&a.getBoundingClientRect().top, pt:p&&p.getBoundingClientRect().top}}"))
            await pg.evaluate(REC); await pg.click('[data-testid="nav-game"]'); await pg.wait_for_timeout(900); print('artist->game',await pg.evaluate("()=>window._rec"))
        print('errs',errs)
        await b.close()
asyncio.run(main())
