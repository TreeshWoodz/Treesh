import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        async def geo(tag,sel):
            print(tag,await pg.evaluate("""(sel)=>{ const R=e=>e&&e.getClientRects().length?(r=>[Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right)])(e.getBoundingClientRect()):null; const el=document.querySelector(sel); return {fx:[getComputedStyle(document.documentElement).getPropertyValue('--fx-t'),getComputedStyle(document.documentElement).getPropertyValue('--fx-b')], top:el&&getComputedStyle(el).top, el:R(el), z:el&&getComputedStyle(el).zIndex, pos:el&&getComputedStyle(el).position, hdr:R(document.querySelector('#app .gl-main > header')), nav:R(document.getElementById('mobile-nav')), navZ:getComputedStyle(document.getElementById('mobile-nav')).zIndex, cls:el&&el.className.slice(0,120)}; }""",sel))
        await pg.evaluate("()=>{ state.settingsEditProfile=true; state._pfDraft=null; openProfile(); }"); await pg.wait_for_timeout(1500)
        await geo('pfe','#pfe'); await pg.screenshot(path='shots/fx_pfe.jpg',quality=35,type='jpeg')
        await pg.evaluate("()=>{ state.settingsEditProfile=false; try{closeProfile()}catch(e){} }"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1300)
        await pg.locator('[data-testid=profile-status-add] >> visible=true').first.click(); await pg.wait_for_timeout(1300)
        await geo('sped','#sp-ed'); await pg.screenshot(path='shots/fx_sped.jpg',quality=35,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); await pg.evaluate("()=>{ try{closeProfile()}catch(e){} }"); await pg.wait_for_timeout(500)
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.click(); await pg.wait_for_timeout(1200)
        await geo('ntc','[data-testid=notifications-center-drawer]'); await pg.screenshot(path='shots/fx_ntc.jpg',quality=35,type='jpeg')
        print('ERRS',errs[:6])
asyncio.run(main())
