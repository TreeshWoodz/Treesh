# T1 iteration 43: backdrops swipe, find lyrics mobile, notif more menu, lyrics tags, sliders
import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        # backdrops swipe-down without scrolling
        await pg.evaluate("()=>openBackdrops()"); await pg.wait_for_timeout(1000); m=await measure(pg)
        await touch_swipe(pg,195,m['panel'][0]+30,195,m['panel'][0]+430); print('backdrops swipe-down(header, top) closes:',not await is_open(pg))
        if await is_open(pg):
            await touch_swipe(pg,195,m['panel'][0]+150,195,m['panel'][0]+500); print('  swipe-down(body) closes:',not await is_open(pg))
            print('  backdrops touch targets', await pg.evaluate("()=>{const e=document.elementFromPoint(195,108); return e&&e.outerHTML.slice(0,160)}"))
        await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(500)
        # find lyrics mobile
        await pg.evaluate("()=>openFindLyrics(SONGS[0].id)"); await pg.wait_for_timeout(1000); m=await measure(pg); print('findlyrics',json.dumps(m)[:500])
        await pg.screenshot(path='/tmp/t43h_findlyrics.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(500)
        # notifications drawer more menu
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.click(); await pg.wait_for_timeout(1200)
        btns=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=notifications-center-drawer] button')].filter(b=>b.getClientRects().length).map(b=>(b.dataset.testid||'')+'|'+(b.getAttribute('aria-label')||b.textContent.trim().slice(0,15)))")
        print('notif buttons',btns[:12])
        mb=[x.split('|')[0] for x in btns if 'more' in x.lower() or 'option' in x.lower()]
        if mb and mb[0]:
            await pg.locator(f'[data-testid="{mb[0]}"]').first.click(); await pg.wait_for_timeout(1000)
            print('notif more',json.dumps(await measure(pg))[:600]); await pg.screenshot(path='/tmp/t43h_notifmore.jpg',quality=40,type='jpeg')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        # sliders
        await pg.evaluate("()=>{ document.querySelectorAll('[data-testid=notifications-backdrop]').forEach(e=>e.click()); navigate('settings'); }"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("()=>[...document.querySelectorAll('input[type=range]')].filter(e=>e.getClientRects().length).map(e=>({t:e.dataset.testid||e.id, rx:e.classList.contains('rx'), fill:e.style.getPropertyValue('--fill')||getComputedStyle(e).getPropertyValue('--fill'), v:e.value}))")
        print('sliders',r[:8])
        sl=pg.locator('[data-testid=accent-hue-slider]').first
        if await sl.count():
            await sl.scroll_into_view_if_needed(); bb=await sl.bounding_box(); v0=await sl.input_value()
            await pg.mouse.move(bb['x']+bb['width']*.2,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.mouse.move(bb['x']+bb['width']*.8,bb['y']+bb['height']/2,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
            print('hue drag',v0,'->',await sl.input_value(),'fill',await sl.evaluate("e=>e.style.getPropertyValue('--fill')"))
            await pg.screenshot(path='/tmp/t43h_sliders.jpg',quality=40,type='jpeg')
        # lyrics tags mobile
        sid=await pg.evaluate("()=>{ const s=SONGS.find(s=>typeof lysmParts==='function'&&lysmParts(s).length); return s&&s.id; }"); print('tagged song',sid)
        if sid:
            await pg.evaluate("(id)=>{ const s=SONGS.find(x=>x.id===id); playSong(s,SONGS); state.npOpen=true; renderNP(); }",sid); await pg.wait_for_timeout(2000)
            await pg.evaluate("()=>{ try{ state.npTab='lyrics'; state.npLyrics=true; renderNP(); }catch(e){} }"); await pg.wait_for_timeout(800)
            b1=pg.locator('[data-testid=lyrics-tools-menu-button] >> visible=true')
            print('lyrics menu btn visible',await b1.count())
            if await b1.count():
                await b1.first.click(); await pg.wait_for_timeout(900)
                o=pg.locator('[data-testid=lyrictool-lysm-open] >> visible=true'); print('lysm option',await o.count())
                if await o.count(): await o.first.click(); await pg.wait_for_timeout(1200); print('lyt open',await pg.evaluate("()=>!!document.querySelector('#lyt')&&document.querySelector('#lyt').getClientRects().length>0"))
            await pg.screenshot(path='/tmp/t43h_lyt_m.jpg',quality=40,type='jpeg')
        print('ERRS',errs[:8])
asyncio.run(main())
