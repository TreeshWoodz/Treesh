import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        btn=await pg.evaluate("()=>[...document.querySelectorAll('#mobile-nav button, #mobile-nav a')].map(b=>[b.dataset.testid,b.dataset.act,b.dataset.view||b.dataset.val||''])"); print(btn)
        await pg.evaluate("()=>{ const n=navigate; window.__nv=[]; navigate=function(v){ window.__nv.push(v+'|'+String(new Error().stack).split('\\n')[2]); return n.apply(this,arguments); }; document.addEventListener('click',e=>window.__nv.push('click:'+(e.target.closest('[data-act]')||{}).dataset?.act),true); }")
        print(await pg.evaluate("()=>{ const b=document.querySelector('#mobile-nav [data-testid=nav-mobile-studios]').getBoundingClientRect(); const e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2); return [b.toJSON(), e.id, e.className.toString().slice(0,60), e.closest('[id]')&&e.closest('[id]').id]; }"))
        await pg.locator('#mobile-nav [data-testid*=studios]').first.click(); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("()=>[state.view, !!_sxV, location.hash, window.__nv]"))
asyncio.run(main())
