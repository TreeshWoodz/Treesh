import asyncio
from _t43h import *
M="""()=>{ const out=[]; const vis=e=>e.getClientRects().length; [...document.querySelectorAll('#profile *')].filter(e=>vis(e)&&e.childElementCount===0&&e.textContent.includes('PrettyBoyQuen')).forEach(e=>{ const q=e.getBoundingClientRect(); out.push([e.tagName, e.dataset.testid||'', e.className.toString().slice(0,50), Math.round(q.left), Math.round(q.right), e.scrollWidth, e.clientWidth, getComputedStyle(e).zoom, e.parentElement.dataset.testid||e.parentElement.className.toString().slice(0,40)]); });
 const t=document.querySelector('[data-testid=topbar-profile-name]'); const tq=t&&t.getBoundingClientRect();
 return [out, t&&[t.textContent, getComputedStyle(t).zoom, t.style.zoom, Math.round(tq.width), t.clientWidth, getComputedStyle(t).fontSize, getComputedStyle(t).letterSpacing]]; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.set_viewport_size({'width':390,'height':844})
        await pg.evaluate("()=>{ state.profile.nickname='PrettyBoyQuenTheGreatest'; openProfile(); }")
        for t in (1000,2500,5000):
            await pg.wait_for_timeout(t if t==1000 else t-(1000 if t==2500 else 2500))
            print(t, await pg.evaluate(M))
        print('steps', await pg.evaluate("()=>{ const el=document.querySelector('#profile [data-testid=settings-profile-name]'); const w=el.clientWidth; el.style.removeProperty('zoom'); const c=el.cloneNode(true); c.removeAttribute('data-testid'); c.className=el.className+' nfit-probe'; const cs=getComputedStyle(el); const o={}; ['fontFamily','fontSize','fontWeight','letterSpacing','textTransform','fontStyle','wordSpacing','paddingLeft','paddingRight','boxSizing'].forEach(k=>{c.style[k]=cs[k]; o[k]=cs[k];}); c.style.width=w+'px'; nfitLab().appendChild(c); const r=[w,c.scrollWidth,c.clientWidth,o]; c.remove(); return r; }"))
        print('manual', await pg.evaluate("()=>{ const e=document.querySelector('#profile [data-testid=settings-profile-name]'); nfit(e); const z1=e.style.zoom; const c=e.cloneNode(true); c.className=e.className+' nfit-probe'; c.style.width=e.clientWidth+'px'; nfitLab().appendChild(c); const r=[c.scrollWidth,c.clientWidth,getComputedStyle(c).fontSize,getComputedStyle(c).whiteSpace,getComputedStyle(c).display]; c.remove(); return [z1, e.clientWidth, r, getComputedStyle(e).fontSize] }"))
        await pg.screenshot(path='shots/t1_name2.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>closeProfile(true)"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ state.profile.nickname='Alice A'; openProfile(); }"); await pg.wait_for_timeout(4000)
        print('alice', await pg.evaluate(M))
        await b.close()
asyncio.run(main())
