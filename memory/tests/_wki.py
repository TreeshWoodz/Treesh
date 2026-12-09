import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch()
        ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300]))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(8000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>document.querySelector('#view [data-testid=studios-open-image]').click()"); await pg.wait_for_timeout(1800)
        print(await pg.evaluate("""()=>{ const out=[]; let e=document.querySelector('[data-testid=is-new-blank]'); while(e&&e!==document.body){ const c=getComputedStyle(e), r=e.getBoundingClientRect(); out.push([e.tagName+'.'+(e.className||'').toString().slice(0,30), c.opacity, c.visibility, c.display, c.transform.slice(0,40), Math.round(r.top), Math.round(r.height), c.animationName, c.pointerEvents, c.zIndex, c.position]); e=e.parentElement; } return out; }"""))
        print('HTML', await pg.evaluate("()=>[document.documentElement.className, document.querySelector('.pm-panel').getAnimations().map(a=>a.animationName+':'+a.playState+':'+a.currentTime)]"))
        print(await pg.evaluate("()=>{ const b=document.querySelector('[data-testid=is-new-blank]').getBoundingClientRect(); const e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2); return [b.x,b.y,b.width,b.height, e&&e.tagName, e&&(e.className||'').toString().slice(0,50), e&&e.closest('[id]')&&e.closest('[id]').id, innerHeight, visualViewport.height]; }"))
        print(await pg.evaluate("()=>{ const o=[]; let e=document.getElementById('modal'); while(e){ const c=getComputedStyle(e); o.push([e.tagName+'#'+e.id+'.'+(e.className||'').toString().slice(0,25), c.position, c.zIndex, c.transform.slice(0,20), c.filter, c.webkitBackdropFilter||c.backdropFilter, c.isolation, c.willChange, c.contain]); e=e.parentElement; } const g=document.querySelector('.gl-main'), gc=getComputedStyle(g); o.push(['GLMAIN', gc.position, gc.zIndex, gc.transform.slice(0,20), gc.pointerEvents]); return o; }"))
        try:
            await pg.locator('[data-testid=is-new-blank]').tap(timeout=4000); await pg.wait_for_timeout(1200); print('tapped', await pg.evaluate("()=>[!!document.querySelector('.pm-bd'), state.ls&&state.ls.open]"))
        except Exception as e: print('TAPFAIL', str(e)[-400:])
        await pg.screenshot(path='shots/wk_lf.jpg',quality=40,type='jpeg'); print(errs[:4])
asyncio.run(main())
