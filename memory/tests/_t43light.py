# T1 iteration 43: light theme - mobile sheets + sliders readability
import asyncio, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1200)
        await pg.locator('[data-testid=theme-light-button] >> visible=true').first.click(); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ const s=document.querySelector('input[type=range].rx'); s&&s.scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/t43l_sliders.jpg',quality=40,type='jpeg')
        print('rx style',await pg.evaluate("()=>[...document.querySelectorAll('input[type=range].rx')].slice(0,3).map(e=>{const c=getComputedStyle(e); return [e.dataset.testid||e.closest('[data-testid]')?.dataset.testid, c.backgroundImage.slice(0,120), c.height]})"))
        for js,n in [("()=>openSongMenu(SONGS[0].id)",'songmenu'),("()=>openBackdrops()",'backdrops'),("()=>openImageStudioFree()",'photocap')]:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(500); await pg.evaluate(js); await pg.wait_for_timeout(1100)
            r=await pg.evaluate("""()=>{ const p=[...document.querySelectorAll('.pm-panel.msh')].pop(); if(!p) return null; const lum=c=>{const m=c.match(/[\\d.]+/g); if(!m) return null; return (0.2126*m[0]+0.7152*m[1]+0.0722*m[2])/255;};
               const t=p.querySelector('.msh-t'); const items=[...p.querySelectorAll('.msh-scroll *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&e.getClientRects().length).slice(0,12).map(e=>[e.textContent.trim().slice(0,18),getComputedStyle(e).color]);
               return {title:t&&getComputedStyle(t).color, items}; }""")
            print(n,json.dumps(r)[:700]); await pg.screenshot(path=f'/tmp/t43l_{n}.jpg',quality=40,type='jpeg')
        print(errs[:4])
asyncio.run(main())
