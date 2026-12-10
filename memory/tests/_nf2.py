import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ state.profile.nickname='PrettyBoyQuenTheGreatest'; LS.set('treesh_profile',state.profile); openProfile(); }"); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=settings-profile-name]'); const c=e.cloneNode(true); c.className=e.className+' nfit-probe'; c.style.width=e.clientWidth+'px'; e.parentElement.appendChild(c); const cs=getComputedStyle(c); const r=[c.scrollWidth,c.clientWidth,cs.overflowWrap,cs.wordBreak,cs.whiteSpace,cs.display,cs.position,cs.overflow]; c.remove(); return r; }")); print(await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=settings-profile-name]'); return [e.style.cssText, e.className, e.innerHTML.slice(0,300), e.scrollWidth, e.clientWidth, !!e._nf]; }"))
        print(await pg.evaluate("()=>[400,410,420].map(y=>{ const e=document.elementFromPoint(150,y); return e&&[y,e.tagName,e.className.toString().slice(0,80),e.dataset.testid||'',e.parentElement.className.toString().slice(0,60)]; })")); await pg.evaluate("()=>{ document.querySelector('[data-testid=settings-profile-name]').style.outline='4px solid red'; }"); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/nf3.jpg',quality=40,type='jpeg'); print(errs[:3]); await b.close()
asyncio.run(main())
