# T1 iteration 44: regression - PhotoCap + Instrum load on demand via Studios on phone and desktop
import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in [True,False]:
            ctx,pg,errs=await open_ctx(p,b,mob); S='m' if mob else 'd'
            print(S,'LZ at boot',await pg.evaluate("()=>[__LZ.done,__LZ.busy||null]"))
            await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
            await pg.locator('[data-testid=studios-open-image]').first.click(); await pg.wait_for_timeout(1300)
            btns=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=is-launch-modal] button')].filter(b=>b.getClientRects().length).map(b=>[b.dataset.testid,b.textContent.trim().slice(0,30)])")
            print(S,'image launch btns',btns[:10])
            ph=[t for t,x in btns if t and ('photo' in (t or '').lower() or 'Photo' in x)]
            if ph:
                await pg.locator(f'[data-testid="{ph[0]}"]').first.click(); await pg.wait_for_timeout(3500)
                print(S,'photocap',ph[0],await pg.evaluate("()=>[__LZ.done,state.view,[...document.querySelectorAll('[data-testid]')].filter(e=>e.getClientRects().length&&/^(pc|photocap|isa|ism)/i.test(e.dataset.testid)).slice(0,5).map(e=>e.dataset.testid)]"))
                await pg.screenshot(path=f'/tmp/t44_pc_{S}.jpg',quality=40,type='jpeg')
            await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
            await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
            await pg.locator('[data-testid=studios-open-instrum]').first.click(); await pg.wait_for_timeout(1300)
            l=pg.locator('[data-testid=ix-launch-new]:visible')
            if await l.count():
                await l.first.click(); await pg.wait_for_timeout(800)
                c=pg.locator('[data-testid=ix-launch-new-confirm]:visible')
                if await c.count(): await c.first.click()
                await pg.wait_for_timeout(3500)
                print(S,'instrum',await pg.evaluate("()=>[__LZ.done,state.view,!!document.querySelector('[data-testid^=ix-]'),[...document.querySelectorAll('[data-testid^=ix-]')].filter(e=>e.getClientRects().length).slice(0,5).map(e=>e.dataset.testid)]"))
                await pg.screenshot(path=f'/tmp/t44_ix_{S}.jpg',quality=40,type='jpeg')
            else: print(S,'no ix-launch-new')
            print(S,'ERRS',errs[:8]); await ctx.close()
asyncio.run(main())
