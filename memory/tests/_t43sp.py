# T1 iteration 43: Style-my-space sheet overlap + backdrops square backing element
import asyncio, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1300)
        await pg.locator('[data-testid=profile-status-add] >> visible=true').first.click(); await pg.wait_for_timeout(1300)
        print(await pg.evaluate("""()=>{ const R=e=>e?(r=>[Math.round(r.top),Math.round(r.bottom)])(e.getBoundingClientRect()):null; const ed=document.querySelector('#sp-ed');
          const inp=ed&&[...ed.querySelectorAll('input,textarea')].find(e=>e.getClientRects().length); const save=[...document.querySelectorAll('button')].find(b=>/Save my space/.test(b.textContent)&&b.getClientRects().length);
          const dock=save&&save.parentElement; const closes=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&/close|cancel|exit/i.test((b.getAttribute('aria-label')||'')+(b.dataset.testid||''))).map(b=>b.dataset.testid||b.getAttribute('aria-label'));
          return {sheet:R(ed), input:R(inp), inputTid:inp&&(inp.dataset.testid||inp.id), dock:R(dock), closes, nav:R(document.getElementById('mobile-nav')), vh:innerHeight}; }"""))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{ try{closeProfile()}catch(e){} openBackdrops(); }"); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("""()=>{ const e=document.elementFromPoint(40,175); const out=[]; for(let n=e;n&&!n.classList.contains('pm-panel');n=n.parentElement){ const cs=getComputedStyle(n); if(cs.backgroundColor!=='rgba(0, 0, 0, 0)'||cs.backgroundImage!=='none') out.push([(n.dataset.testid||n.className.toString()).slice(0,70), cs.backgroundColor, cs.borderRadius]); } return out.slice(0,4); }"""))
asyncio.run(main())
