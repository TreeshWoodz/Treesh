import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
MOBILE = len(sys.argv)<2 or sys.argv[1]=='m'; LIGHT = len(sys.argv)>2 and sys.argv[2]=='l'; T=('m' if MOBILE else 'd')+('l' if LIGHT else '')
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx = await (b.new_context(**p.devices['iPhone 13']) if MOBILE else b.new_context(viewport={'width':1400,'height':850}))
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_notif_nav','true'); localStorage.setItem('treesh_theme',JSON.stringify('%s')); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));" % ('light' if LIGHT else 'dark'))
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(9000)
        await pg.evaluate("()=>{ document.querySelectorAll('#toast > *').forEach(e=>e.remove()); clearNavNotify(); }"); await pg.wait_for_timeout(800)
        print('at h0', await pg.evaluate("()=>[(document.querySelector('.nnr')||{}).className, (document.querySelector('.nnr-body')||{}).textContent, document.querySelector('#nav-notif').textContent, document.querySelector('header .topbar-surface').innerText.slice(0,200)]"))
        h0 = await pg.evaluate("()=>document.querySelector('header .topbar-surface').getBoundingClientRect().height")
        await pg.screenshot(path='/app/memory/tests/_nnr_h0.jpg', quality=50, clip={'x':0,'y':0,'width':390,'height':200})
        v0 = await pg.evaluate("()=>document.getElementById('view').getBoundingClientRect().top")
        await pg.evaluate("()=>toast('Saved to Liked','Talk About Me \u00b7 Marq C')"); await pg.wait_for_timeout(700)
        if MOBILE:
            card = pg.locator('[data-testid=nav-notif-card]')
            chk('notification shows in the bar on phones', await card.is_visible())
            hb = await pg.evaluate("()=>document.querySelector('header .topbar-surface').getBoundingClientRect()")
            cb = await card.bounding_box()
            chk('bar grew downward', hb['height']>h0+30, [h0, hb['height']])
            chk('card is full width of the bar, under the buttons', cb['width']>hb['width']-40 and cb['y']>hb['top']+40, [cb, hb])
            chk('no page toast instead', await pg.locator('#toast [data-testid=toast]').count()==0)
            v1 = await pg.evaluate("()=>document.getElementById('view').getBoundingClientRect().top")
            chk('page content does not jump down', abs(v1-v0)<2, v1-v0)
            await pg.screenshot(path=f'/app/memory/tests/_nnr_{T}.jpg', quality=50, clip={'x':0,'y':0,'width':390 if MOBILE else 1400,'height':240})
            await pg.locator('[data-testid=nav-notif-close]').click(); await pg.wait_for_timeout(700)
            h2 = await pg.evaluate("()=>document.querySelector('header .topbar-surface').getBoundingClientRect().height")
            chk('dismiss shrinks it back', abs(h2-h0)<2, [h0,h2])
            await pg.evaluate("()=>toast('One','first')"); await pg.wait_for_timeout(300); await pg.evaluate("()=>toast('Two','second')"); await pg.wait_for_timeout(500)
            chk('a new alert replaces the old one', (await pg.text_content('[data-testid=nav-notif-card]')).startswith('Two'))
            await pg.evaluate("()=>renderShell()"); await pg.wait_for_timeout(300)
            chk('survives a top bar re-render', await pg.locator('[data-testid=nav-notif-card]').is_visible())
            await pg.wait_for_timeout(4600)
            h3 = await pg.evaluate("()=>document.querySelector('header .topbar-surface').getBoundingClientRect().height")
            await pg.screenshot(path='/app/memory/tests/_nnr_h3.jpg', quality=50, clip={'x':0,'y':0,'width':390,'height':200})
            chk('closes by itself', abs(h3-h0)<2, [h0,h3])
        else:
            chk('desktop keeps the inline spot', await pg.evaluate("()=>!!document.querySelector('#nav-notif .nav-notif-card')"))
            await pg.screenshot(path=f'/app/memory/tests/_nnr_{T}.jpg', quality=50, clip={'x':0,'y':0,'width':1400,'height':140})
        chk('no page errors', not errs, errs[:3])
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
