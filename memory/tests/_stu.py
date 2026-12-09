import asyncio, sys, json
from _t43h import *
M2=r"""()=>{ const v=document.getElementById('view'); const bds=[...document.querySelectorAll('.pm-bd, #modal > *, #modal2 > *')].filter(e=>e.getClientRects().length).map(e=>(e.className||'').toString().slice(0,60)+'#'+(e.dataset.testid||'')); const p=document.querySelector('.pm-panel.msh'); return {mshOn:document.documentElement.classList.contains('msh-on'), viewT:getComputedStyle(v).transform.slice(0,40), viewO:getComputedStyle(v).opacity, bds, msh:!!p, ptid:p&&p.dataset.testid}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
        cards=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-testid]')].filter(e=>e.getClientRects().length&&/studio|card|open/i.test(e.dataset.testid)&&(e.tagName=='BUTTON'||e.tagName=='A'||e.getAttribute('role')=='button'||e.dataset.act)).map(e=>e.dataset.testid)")
        print(cards)
        for c in cards[:12]:
            try:
                await pg.locator(f'[data-testid="{c}"] >> visible=true').first.tap(); await pg.wait_for_timeout(1200)
                print(c, await pg.evaluate(M2))
                await pg.screenshot(path=f'shots/stu_{c}.jpg',quality=30,type='jpeg')
                await pg.evaluate("()=>{ try{closeModal2()}catch(e){} try{closeModal()}catch(e){} if(state.view!=='studios') navigate('studios'); }"); await pg.wait_for_timeout(900)
            except Exception as e: print(c,'ERR',str(e)[:100])
        print('ERRS',errs[:5])
asyncio.run(main())
