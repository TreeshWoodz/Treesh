import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch(); ctx=await b.new_context(**p.devices['iPhone 13'],reduced_motion='reduce'); pg=await ctx.new_page(); L=[]
        pg.on('pageerror',lambda e:L.append(str(e)[:200]))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        for card,btn in [('studios-open-lyric','ls-new-blank'),('studios-open-image','is-new-blank'),('studios-open-instrum','ix-launch-new')]:
            await pg.evaluate("()=>{ if(state.view!=='studios') navigate('studios'); }"); await pg.wait_for_timeout(1500)
            await pg.evaluate("(c)=>document.querySelector(`#view [data-testid=${c}]`).click()",card); await pg.wait_for_timeout(4000)
            r=await pg.evaluate("(t)=>{ const b=document.querySelector(`[data-testid=${t}]`); if(!b) return 'nobtn'; b.scrollIntoView({block:'center'}); const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return [!!(e&&(e===b||b.contains(e))), e&&(e.className||'').toString().slice(0,40), getComputedStyle(document.querySelector('.pm-bd')).zIndex]; }",btn)
            print(card,r, await pg.evaluate("(t)=>{ const b=document.querySelector(`[data-testid=${t}]`).getBoundingClientRect(); const p=document.querySelector('.pm-panel'); return [Math.round(b.x),Math.round(b.y),Math.round(b.width), getComputedStyle(p).transform, getComputedStyle(p).opacity, p.getAnimations().map(a=>a.animationName+':'+a.playState+':'+Math.round(a.currentTime||0)), p.className.slice(0,60), document.documentElement.classList.contains('msh-on')]; }",btn))
            await pg.mouse.click(*(await pg.evaluate("(t)=>{ const r=document.querySelector(`[data-testid=${t}]`).getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]; }",btn))); await pg.wait_for_timeout(3000)
            print('  after', await pg.evaluate("()=>[state.view, !!document.querySelector('.pm-bd'), !!document.querySelector('#modal2 > *'), !!(state.ls&&state.ls.open)]"))
            await pg.evaluate("()=>{ try{closeModal2()}catch(e){} try{closeModal()}catch(e){} try{ if(state.ls&&state.ls.open) lsClose(); }catch(e){} }"); await pg.wait_for_timeout(1500)
        print(L[:4]); await b.close()
asyncio.run(main())
