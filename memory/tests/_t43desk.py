# T1 iteration 43: desktop quick pass of popups (no msh header, opens/closes, errors)
import asyncio, sys, json
from _t43h import *
from _t43sweep import OPEN
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,False)
        for name,js in OPEN:
            if name in('applock',): continue
            e0=len(errs)
            try:
                await pg.evaluate("()=>{try{closeModal();closeModal2&&closeModal2();}catch(e){}}"); await pg.wait_for_timeout(400)
                await pg.evaluate(js); await pg.wait_for_timeout(900); m=await measure(pg)
                if not m.get('open'): print(name,'NOT OPEN'); continue
                vc=await pg.evaluate("()=>{ const p=[...document.querySelectorAll('.pm-bd')].pop().querySelector('.pm-panel'); return [...p.querySelectorAll('[data-act$=close],[aria-label=Close],[data-act=modal-close]')].filter(b=>b.getClientRects().length&&!b.textContent.trim()).length; }")
                print(name,'ntop',m['ntop'],'panel',m['panel'],'iconCloses',vc,'titles',m['titles'][:2],'over',m['over'])
                await pg.screenshot(path=f'/tmp/t43d_{name}.jpg',quality=40,type='jpeg')
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
                print('   esc closes',not await is_open(pg))
            except Exception as ex: print(name,'EXC',str(ex)[:150])
            if errs[e0:]: print('   ERRS',errs[e0:])
        print('ALL',errs[:10])
asyncio.run(main())
