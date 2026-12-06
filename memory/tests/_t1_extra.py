import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: extra popups (pkOpen, wnOpen), profile panel slide, stacked modal2 over modal, tablet 768 unchanged
M = r"""()=>{ const bd=[...document.querySelectorAll('.pm-bd')].pop(); if(!bd) return {none:true}; const p=bd.querySelector(':scope > .pm-panel'); const pr=p.getBoundingClientRect();
 const vis=e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
 const body=p.querySelector(':scope > .msh-scroll'); const hs=body?[...body.querySelectorAll('h1,h2,h3')].filter(vis).slice(0,2).map(h=>h.textContent.trim().slice(0,40)):[];
 const pp=document.getElementById('profile-panel');
 return {tid:bd.dataset.testid||p.dataset.testid, n:document.querySelectorAll('.pm-bd').length, tops:document.querySelectorAll('[data-testid=popup-top-bar]').length, title:[...document.querySelectorAll('[data-testid=popup-title]')].map(t=>t.textContent), ptop:Math.round(pr.top), pbot:Math.round(pr.bottom), w:Math.round(pr.width), hs, msh:document.documentElement.classList.contains('msh-on'), pp:pp&&[getComputedStyle(pp).opacity, getComputedStyle(pp).transform.slice(0,30)]}; }"""
async def run(b,p,dev,label):
    ctx=await b.new_context(**dev); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(300)
    async def shot(n,js):
        try:
            await pg.evaluate(js); await pg.wait_for_timeout(1000); r=await pg.evaluate(M); print(label,n,json.dumps(r)); await pg.screenshot(path=f'/tmp/t1x_{label}_{n}.jpg', quality=40); return r
        except Exception as e: print(label,n,'ERR',str(e)[:150])
    await shot('pk',"()=>{ const pl=(state.playlists||[])[0]||null; if(pl) pkOpen(pl.id); else { try{ createPlaylist&&createPlaylist('TEST_pl'); }catch(e){} const q=(state.playlists||[])[0]; if(q) pkOpen(q.id); } }")
    await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(500)
    await shot('wn',"()=>wnOpen(Object.keys(WHATS_NEW)[0])")
    await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(500)
    # stacked: song menu (modal) then auth (modal2)
    await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(800)
    r=await shot('stack',"()=>sxFriendsOpen()")
    if label=='m':
        await pg.locator('#modal2 [data-testid=popup-close]').click(); await pg.wait_for_timeout(900)
        print(label,'after closing top of stack', json.dumps(await pg.evaluate(M)))
    await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(600)
    # profile panel
    await pg.evaluate("()=>{ try{ openProfilePanel&&openProfilePanel(); }catch(e){} }"); await pg.wait_for_timeout(300)
    if not await pg.evaluate("()=>!!document.querySelector('#profile-panel [data-testid=settings-profile]')"):
        av=pg.locator('[data-testid=nav-mobile-profile]').first
        if await av.count() and await av.is_visible(): await av.click(); await pg.wait_for_timeout(1500)
    print(label,'profile open', await pg.evaluate("()=>!!document.querySelector('#profile-panel [data-testid=settings-profile]')"))
    await shot('profile_tc',"()=>tcOpen()")
    print(label,'errs',errs[:3]); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,p,p.devices['iPhone 13'],'m')
        await run(b,p,{'viewport':{'width':768,'height':1024},'has_touch':True},'t')
        await b.close()
asyncio.run(main())
