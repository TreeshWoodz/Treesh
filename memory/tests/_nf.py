import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ state.profile.nickname='PrettyBoyQuenTheGreatest'; LS.set('treesh_profile',state.profile); openProfile(); }"); await pg.wait_for_timeout(2000)
        print(await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=settings-profile-name]'); return e&&[e.textContent, getComputedStyle(e).fontSize, e.getBoundingClientRect().height, e.scrollWidth, e.clientWidth]; }"))
        print(await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=settings-profile-name]'); const had=!!e._nf; e._nf=null; nfit(e); return [had, getComputedStyle(e).fontSize]; }")); print(await pg.evaluate("()=>[...document.querySelectorAll('body *')].filter(e=>e.textContent.indexOf('PrettyBoyQuenThe')===0&&e.textContent.length<40&&e.getBoundingClientRect().height>20).map(e=>[e.tagName,e.className.toString().slice(0,80),e.dataset.testid,getComputedStyle(e).fontSize,e.getBoundingClientRect().width])")); await pg.screenshot(path='shots/nf1.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{ closeProfile(true); const s=SONGS.find(s=>s.title.length>22)||SONGS[0]; s.title=s.title+' (Remix) feat. Everybody In The Woodz'; playSong(s,SONGS); state.npOpen=false; renderNP&&renderNP(); renderMini(); }"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#mini p.clamp-1')].map(p=>[p.dataset.testid,p.classList.contains('mmq'),p.textContent.slice(0,40)])"))
        await pg.screenshot(path='shots/nf2.jpg',quality=40,type='jpeg')
        print(errs[:3]); await b.close()
asyncio.run(main())
