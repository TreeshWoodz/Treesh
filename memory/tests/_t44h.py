# T1 iteration 44: Style my space via + Status (single tap, double tap) on phone + desktop
import asyncio, sys, json
from _t43h import *
MOB='desk' not in sys.argv
ST="""()=>{const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';const R=e=>{if(!vis(e))return null;const q=e.getBoundingClientRect();return [q.top,q.bottom,q.left,q.right].map(Math.round)};
 const ed=document.getElementById('sp-ed');const dock=document.getElementById('spk-dock');
 const tab=ed&&[...ed.querySelectorAll('[aria-selected=true],[aria-pressed=true],.is-on,.on,.active')].filter(vis).map(e=>e.textContent.trim().slice(0,15)).slice(0,4);
 const titles=ed?[...ed.querySelectorAll('h1,h2,h3,.sp-ed-t,.msh-t')].filter(vis).map(e=>e.textContent.trim().slice(0,30)):[];
 const inp=ed&&[...ed.querySelectorAll('input[type=text],input:not([type]),textarea')].filter(vis)[0];
 const xs=[...document.querySelectorAll('#spk-dock .spk-x, #sp-ed [aria-label=Close], #sp-ed [data-act*=close]')].filter(vis).map(e=>e.dataset.testid||e.dataset.act||e.className.slice(0,20));
 return {ed:!!ed,edCls:ed&&ed.className.slice(0,60),edR:R(ed),prof:!!document.getElementById('profile-panel'),tab,titles,inp:inp?[inp.dataset.testid||inp.placeholder,R(inp)]:null,dock:R(dock),xs}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,MOB)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1800)
        loc=pg.locator('[data-testid=profile-status-add]:visible')
        print('status-add visible',await loc.count())
        bb=await loc.first.bounding_box(); cx,cy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
        if MOB and 'tap' in sys.argv:
            await pg.touchscreen.tap(cx,cy); await pg.wait_for_timeout(120); await pg.touchscreen.tap(cx,cy)
        else: await loc.first.dblclick()
        await pg.wait_for_timeout(300)
        print('under pointer now:',await pg.evaluate(f"()=>{{const e=document.elementFromPoint({cx},{cy});return e?(e.dataset.testid||e.className||e.tagName).toString().slice(0,60)+' / '+((e.closest('[data-testid]')||{{}}).dataset||{{}}).testid:null}}"))
        await pg.wait_for_timeout(1200)
        print('pfe open:',await pg.evaluate("()=>[state.settingsEditProfile,!!document.querySelector('#pfe.is-in')]"))
        print('DBL',json.dumps(await pg.evaluate(ST)))
        await pg.screenshot(path=f'/tmp/t44_status_dbl_{MOB}{len(sys.argv)}.jpg',quality=40,type='jpeg')
        # focus the status input and check dock doesn't cover it
        s=await pg.evaluate(ST)
        if s['inp'] and s['dock']:
            print('dock covers input:', s['dock'][0] < s['inp'][1][1] and s['dock'][1] > s['inp'][1][0])
        # close and re-open with single tap
        await pg.evaluate("()=>{try{spEdClose(true)}catch(e){}; state.settingsEditProfile=false; try{pfeSync()}catch(e){}}"); await pg.wait_for_timeout(1200)
        print('after close',await pg.evaluate("()=>[!!document.getElementById('sp-ed'),!!document.getElementById('profile-panel')]"))
        if await loc.count():
            await loc.first.click(); await pg.wait_for_timeout(1500)
            print('SINGLE',json.dumps(await pg.evaluate(ST)))
            await pg.screenshot(path=f'/tmp/t44_status_one_{MOB}.jpg',quality=40,type='jpeg')
            # type into status
            inp=pg.locator('#sp-ed input[type=text]:visible, #sp-ed textarea:visible').first
            if await inp.count():
                await inp.click(); await inp.fill('TEST_status hi'); await pg.wait_for_timeout(400)
                print('typed',await inp.input_value())
        print('ERRS',errs)
asyncio.run(main())
