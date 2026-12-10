import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>{ state.profile.bio='Hello there'; openProfile(); }"); await pg.wait_for_timeout(1800)
        print(await pg.evaluate("()=>{ const e=document.querySelector('#profile-panel [data-testid=settings-profile-bio]'); const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return [r.x,r.y,r.width, t&&(t.id||t.className).toString().slice(0,60), state.pfMax]; }"))
        await pg.locator('#profile-panel [data-testid=settings-profile-name]').first.dblclick(); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{ state.settingsEditProfile=false; try{ spEdClose&&spEdClose(); }catch(e){} if(!state.profileOpen) openProfile(); else pfRerender(); }"); await pg.wait_for_timeout(4000)
        print(await pg.evaluate("()=>{ const e=document.querySelector('#profile-panel [data-testid=settings-profile-bio]'); const r=e.getBoundingClientRect(); const pp=document.getElementById('profile-panel').getBoundingClientRect(); return [r.x,r.y,r.width, pp.x, pp.width, state.pfMax, document.getElementById('profile-panel').style.cssText, getComputedStyle(document.getElementById('profile-panel')).transform, document.getElementById('profile-panel').getAnimations().map(a=>[a.animationName||a.id||'js',a.playState,a.effect&&a.effect.getTiming().fill, a.effect&&a.effect.target&&a.effect.target.className.toString().slice(0,20)])]; }"))
        await pg.screenshot(path='shots/pe2.jpg',quality=40,type='jpeg'); await b.close()
asyncio.run(main())
