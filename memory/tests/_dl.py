import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
PROF={"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}
Q="()=>[location.search+location.hash, state.view, state.param, !!state.npOpen, (curSong()||{}).id, _sxV&&!!_sxV, !!state.profileOpen, document.title, (document.querySelector('#modal')||{}).innerText?document.querySelector('#modal').innerText.slice(0,80):'', (document.querySelector('.splash-sub')||{}).textContent||'']"
async def main():
    signed=sys.argv[1]=='1' if len(sys.argv)>1 else True
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ids=None
        for mob in ((True,) if len(sys.argv)>2 else (True,False)):
            vp=p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}}
            ctx=await b.new_context(**vp)
            if signed: await ctx.add_init_script(init(db(),'ua1','a@test.com',PROF))
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
            if not ids:
                await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4000)
                ids=await pg.evaluate("()=>[SONGS[3].id, (ARTISTS[1]||{}).id, shareUrl('page',SONGS[3].id), shareUrl('artist',(ARTISTS[1]||{}).id), shareUrl('u','bob')]")
                print('ids',ids)
            for q in ['?song='+ids[0], '?song='+ids[0]+'&view=details', '?artist='+str(ids[1]), '?u=chelly']:
                await pg.goto('http://localhost:3000/_sbtest.html'+q); await pg.wait_for_timeout(6000)
                print('mob' if mob else 'desk', q, await pg.evaluate(Q))
            print('errs',errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main())
