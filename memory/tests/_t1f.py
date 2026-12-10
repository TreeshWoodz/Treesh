import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).some(l=>l.sec)&&s.lyrics.length>8)||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
        print('lyrics tab', await lt.count())
        if await lt.count(): await lt.click(); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("()=>[...document.querySelectorAll('[data-act=lyrics-edit],[data-testid*=lyrics-edit],[data-testid*=fix]')].map(e=>[e.dataset.testid,e.dataset.act,e.getClientRects().length,e.textContent.trim().slice(0,20)])"))
        print(await pg.evaluate("()=>[...document.querySelectorAll('#np button, #dnp button')].filter(e=>e.getClientRects().length).map(e=>e.dataset.testid||e.dataset.act||e.getAttribute('aria-label')).slice(0,60)"))
        await pg.locator('[data-testid=dnp-lyrics-full]').click(); await pg.wait_for_timeout(1200)
        print('after full', await pg.evaluate("()=>[...document.querySelectorAll('[data-act=lyrics-edit],[data-act=pop-fix]')].filter(e=>e.getClientRects().length).map(e=>[e.dataset.testid,e.textContent.trim().slice(0,20)])"))
        await pg.screenshot(path='shots/t1_dnp_full.jpg',quality=40,type='jpeg')
        print('par', await pg.evaluate("()=>{const e=document.querySelector('[data-testid=lyrics-edit-button-d]'); let p=e.parentElement, o=[]; for(let i=0;i<3&&p;i++,p=p.parentElement){ const a=p.getBoundingClientRect(); o.push([p.className.toString().slice(0,80), Math.round(a.width), getComputedStyle(p).opacity]); } return [e.outerHTML.slice(0,100),o, [...e.parentElement.children].map(c=>c.dataset.testid+':'+Math.round(c.getBoundingClientRect().width))]}"))
        await pg.evaluate("()=>document.querySelector('[data-testid=lyrics-edit-button-d]').click()"); await pg.wait_for_timeout(1500)
        print('lf', await pg.evaluate("()=>{const b=document.querySelector('[data-testid=ls-close]'); return [!!state.lsOpen, b&&b.getAttribute('aria-label')]}"))
        await pg.screenshot(path='shots/t1_lf_d2.jpg',quality=40,type='jpeg')
        await pg.locator('[data-testid=ls-close] >> visible=true').first.click(); await pg.wait_for_timeout(1500)
        print('after close', await pg.evaluate("()=>[!!state.lsOpen, !!state.npOpen]"), errs[:3])
        await pg.screenshot(path='shots/t1_dnp.jpg',quality=40,type='jpeg')
        await b.close()
asyncio.run(main())
