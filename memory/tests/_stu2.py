import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for nav in ['studios','home']:
          await pg.evaluate("(v)=>navigate(v)",nav); await pg.wait_for_timeout(1500)
          await pg.evaluate("""()=>{ window.__fr=[]; const t0=performance.now(); const f=()=>{ const v=document.getElementById('view'), p=document.querySelector('.pm-panel'); window.__fr.push([Math.round(performance.now()-t0), getComputedStyle(v).transform.replace('matrix','').slice(0,30), p?getComputedStyle(p).transform.slice(0,40):'-', getComputedStyle(document.documentElement).getPropertyValue('--msh-p')]); if(performance.now()-t0<900) requestAnimationFrame(f); }; requestAnimationFrame(f); }""")
          if nav=='studios': await pg.evaluate("()=>document.querySelector('[data-testid=studios-open-image]').click()")
          else: await pg.evaluate("()=>openSongMenu(SONGS[0].id)")
          await pg.wait_for_timeout(1100)
          fr=await pg.evaluate("()=>window.__fr"); print(nav,[f for i,f in enumerate(fr) if i%4==0])
          await pg.evaluate("()=>{ try{closeModal()}catch(e){} }"); await pg.wait_for_timeout(900)
asyncio.run(main())
