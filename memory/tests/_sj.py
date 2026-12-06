import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
MOB=len(sys.argv)>1
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**(p.devices['iPhone 13'] if MOB else {'viewport':{'width':1400,'height':900}})); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ state.view='settings'; state.settingsTab='appearance'; renderView(); }"); await pg.wait_for_timeout(1200)
        tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=settings-tabs] [data-testid^=settings-tab-]')].map(b=>b.dataset.testid.replace('settings-tab-',''))")
        ok(tabs==['appearance','audio','layout','voice','account','access','system'],'7 clear groups '+str(tabs))
        allk=[]
        for t in tabs:
          await pg.locator(f'[data-testid=settings-tab-{t}]').click(); await pg.wait_for_timeout(700)
          secs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=settings-panel-] > [data-testid]')].filter(e=>e.offsetHeight&&e.dataset.testid!=='settings-group-intro').map(e=>e.dataset.testid+':'+((e.querySelector('h2,h3')||{}).textContent||'').trim().slice(0,22))")
          print('  ',t,secs); allk+=secs
          ok(len(secs)>0,f'{t} has sections')
        ok(len(allk)==len(set(allk)),'no section shows twice')
        need=['settings-glass','settings-player-look','settings-audio','settings-layout','settings-notifications','settings-voice','settings-storage','settings-accessibility','settings-about','settings-danger','settings-privacy','sb-account-card','settings-sleep','settings-navigation']
        ok(all(any(k.startswith(n+':') for k in allk) for n in need),'every old section still reachable '+str([n for n in need if not any(k.startswith(n+':') for k in allk)]))
        await pg.locator('[data-testid=settings-tab-appearance]').click(); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/sj1.png')
        await pg.locator('[data-testid=settings-search-input]').fill('crossfade'); await pg.wait_for_timeout(900)
        ok(await pg.locator('[data-testid=settings-panel-search] [data-testid=settings-audio]').count()==1,'search finds crossfade in Sound')
        ok(await pg.evaluate("()=>document.activeElement&&document.activeElement.id==='setj-q'"),'search keeps focus')
        await pg.screenshot(path='/tmp/sj2.png')
        await pg.locator('[data-testid=settings-search-go-settings-audio]').click(); await pg.wait_for_timeout(700)
        ok(await pg.evaluate("()=>state.settingsTab==='audio'&&!state.setQ"),'jump to group from result')
        await pg.locator('[data-testid=settings-tab-account]').click(); await pg.wait_for_timeout(700)
        ok(await pg.locator('[data-testid=sb-account-card]').count()==1,'account card in account')
        await pg.locator('[data-testid=settings-tab-appearance]').click(); await pg.wait_for_timeout(700)
        c0=await pg.evaluate("()=>state.accent")
        btn=pg.locator('[data-testid=settings-appearance] button[data-act]').nth(2); await btn.click(); await pg.wait_for_timeout(500)
        ok(await pg.evaluate("()=>state.accent")!=c0,'controls still work (accent changed)')
        ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
