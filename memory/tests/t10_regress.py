import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
SEED="""if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"""
VIS="(s)=>{const e=document.querySelector(s); if(!e) return false; const r=e.getBoundingClientRect(); return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}"
async def setup(b,vp,touch):
    ctx=await b.new_context(viewport=vp,has_touch=touch,is_mobile=touch)
    await ctx.add_init_script(SEED); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500); return ctx,pg,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for name,vp,touch in (('phone',{'width':390,'height':844},True),('desk',{'width':1440,'height':900},False)):
            ctx,pg,errs=await setup(b,vp,touch)
            key=await pg.evaluate("Object.keys(GAME_BY_KEY)[0]"); await pg.evaluate(f"openGameFrame('{key}')"); await pg.wait_for_timeout(1200)
            chk(f'{name} gf reload visible', await pg.evaluate(VIS,'[data-testid=game-frame-reload]'))
            nmin=await pg.locator('[data-testid="game-frame-min"]').count(); chk(f'{name} single min btn', nmin==1, nmin)
            fsv=await pg.evaluate(VIS,'[data-testid=game-frame-fs]')
            chk(f'{name} fullscreen btn {"hidden" if name=="phone" else "shown"}', fsv==(name=='desk'), fsv)
            if name=='desk':
                labels=await pg.evaluate("()=>[...document.querySelectorAll('#game-frame .gf-head .dl-l')].map(e=>e.offsetWidth?e.textContent:'('+e.textContent+')')"); print('gf labels',labels)
            await pg.locator('[data-testid="game-frame-reload"]').click(); await pg.wait_for_timeout(500)
            lbl0=await pg.locator('[data-testid="game-frame-min"]').get_attribute('aria-label')
            await pg.locator('[data-testid="game-frame-min"]').click(); await pg.wait_for_timeout(700)
            mn=await pg.evaluate("!!state.gameFrame&&state.gameFrame.min"); lbl1=await pg.locator('[data-testid="game-frame-min"]').get_attribute('aria-label')
            chk(f'{name} min toggles shrink->expand', mn and lbl0=='Shrink' and lbl1=='Expand', [lbl0,lbl1,mn])
            await pg.locator('[data-testid="game-frame-min"]').click(); await pg.wait_for_timeout(700)
            chk(f'{name} expand back', not await pg.evaluate("state.gameFrame.min"))
            await pg.screenshot(path=f'/app/memory/tests/_t10_gf_{name}.jpg',quality=40)
            await pg.locator('[data-testid="game-frame-close"]').click(); await pg.wait_for_timeout(500)
            # blog reload
            await pg.evaluate("navigate('blog')"); await pg.wait_for_timeout(1500)
            chk(f'{name} blog-reload', await pg.evaluate(VIS,'[data-testid=blog-reload]'))
            if name=='desk':
                await pg.evaluate("navigate('home')"); await pg.wait_for_timeout(1000)
                lab=await pg.evaluate("()=>[...document.querySelectorAll('header .topbar-surface .dl-l')].filter(e=>e.offsetWidth>0).map(e=>e.textContent)")
                chk('top bar labels', all(x in lab for x in ['Magic Markup','Search','Voice','Notifications','Settings']), lab)
                await pg.evaluate("playSong(SONGS[3],SONGS); state.npOpen=true; renderNP();"); await pg.wait_for_timeout(1800)
                d=await pg.evaluate("()=>({dnp:document.documentElement.classList.contains('dnp-on'), aside:(()=>{const e=document.querySelector('#app > aside');return e&&e.getBoundingClientRect().width>0})(), header:!!document.querySelector('#app header .topbar-surface')&&document.querySelector('#app header .topbar-surface').getBoundingClientRect().height>0, secs:['lyrics','details','queue','more','similar'].filter(s=>document.querySelector('[data-testid=dnp-sec-'+s+']'))})")
                chk('desk NP docked w/ top bar+sidebar', d['dnp'] and d['aside'] and d['header'], d)
                chk('desk NP sections (no Up Next)', len(d['secs'])>=4 and 'queue' not in d['secs'], d['secs'])
                for btn,sec in (('now-playing-lyrics-tab','lyrics'),('now-playing-info-button','details')):
                    await pg.evaluate("dnpScrollTo(0,true)"); await pg.wait_for_timeout(300)
                    await pg.locator(f'[data-testid="{btn}"]').first.click(); await pg.wait_for_timeout(1600)
                    r=await pg.evaluate(f"()=>{{const b=dnpBody(), s=document.querySelector('[data-testid=dnp-sec-{sec}]'); return {{st:Math.round(b.scrollTop), off:s.offsetTop, lyr:!!state.showLyrics, q:!!state.queueOpen}}}}")
                    chk(f'desk {btn} scrolls to {sec}', abs(r['st']-(r['off']-14))<40 and not r['lyr'] and not r['q'], r)
                await pg.screenshot(path='/app/memory/tests/_t10_dnp.jpg',quality=40)
            else:
                await pg.evaluate("playSong(SONGS[3],SONGS)"); await pg.wait_for_timeout(800)
                await pg.evaluate("typeof openQueue==='function'?openQueue():(state.queueOpen=true,renderQueue())"); await pg.wait_for_timeout(1200)
                chk('phone queue-sec-more', await pg.locator('[data-testid="queue-sec-more"]').count()==1)
                chk('phone queue-sec-similar', await pg.locator('[data-testid="queue-sec-similar"]').count()==1)
            chk(f'{name} no page errors', not errs, errs[:3])
            await ctx.close()
        await b.close()
    print('RESULT',ok,'pass',bad,'fail')
asyncio.run(main())
