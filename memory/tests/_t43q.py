# T1 iteration 43: quick-edit pic/bio + which step loads photocap
import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        L="()=>JSON.stringify(__LZ.done)"
        await pg.evaluate("()=>{ state.settingsEditProfile=true; state._pfDraft=null; openProfile(); }"); await pg.wait_for_timeout(1500)
        print('edit open LZ',await pg.evaluate(L), 'avatar input', await pg.evaluate("()=>{const i=document.querySelector('#set-avatar-input'); return i?[i.tagName,i.type,!!i.closest('.-mt-12')]:null}"))
        await pg.fill('[data-testid=settings-bio-input]','TEST bio'); await pg.locator('[data-testid=settings-save-profile-button] >> visible=true').first.click(); await pg.wait_for_timeout(1500)
        print('saved LZ',await pg.evaluate(L))
        for k,sel in [('bio','[data-testid=settings-profile-bio]'),('pic','[data-testid="settings-profile"] .-mt-12 > :first-child'),('banner','[data-testid=profile-banner]')]:
            await pg.evaluate("()=>{ state.settingsEditProfile=false; pfRerender&&pfRerender(); }"); await pg.wait_for_timeout(900)
            loc=pg.locator('#profile-panel '+sel).first
            if not await loc.count(): print(k,'missing'); continue
            await loc.scroll_into_view_if_needed(); bb=await loc.bounding_box(); x=bb['x']+bb['width']/2; y=bb['y']+bb['height']/2
            await pg.touchscreen.tap(x,y); await pg.wait_for_timeout(100); await pg.touchscreen.tap(x,y); await pg.wait_for_timeout(500)
            print(k, await pg.evaluate("()=>({edit:state.settingsEditProfile, act:document.activeElement&&(document.activeElement.id||document.activeElement.dataset.testid), pulse:[...document.querySelectorAll('.pfq-pulse')].map(e=>e.id||e.dataset.testid||e.className.slice(0,30))})"), 'LZ',await pg.evaluate(L))
        print(errs[:5])
asyncio.run(main())
