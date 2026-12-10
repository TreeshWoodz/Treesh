import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
res=[]
def ck(n,c): res.append(c); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1280,'height':850}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01","bio":"Hello there"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>{ state.profile.bio='Hello there'; }")
        async def reopen():
            await pg.evaluate("()=>{ state.settingsEditProfile=false; try{ spEdClose&&spEdClose(); }catch(e){} if(!state.profileOpen) openProfile(); else pfRerender(); }"); await pg.wait_for_timeout(1200)
        for k,sel,chk in [('name','[data-testid=settings-profile-name]',"document.activeElement&&document.activeElement.id==='set-nick'"),
                          ('bio','[data-testid=settings-profile-bio]',"document.activeElement&&document.activeElement.dataset.testid==='settings-bio-input'"),
                          ('banner','[data-testid=profile-banner]',"!!document.querySelector('[data-testid=profile-banner-edit].pfq-pulse')"),
                          ('pic','[data-testid=settings-profile] .-mt-12 > :first-child',"!!document.querySelector('.pfq-pulse #set-avatar-input')")]:
            await reopen()
            loc=pg.locator('#profile-panel '+sel).first
            if not await loc.count(): ck(k+' element present',False); continue
            await loc.dblclick(position={'x':520,'y':150} if k=='banner' else None); await pg.wait_for_timeout(500)
            ck(k+' dblclick opens edit + target', await pg.evaluate("()=>state.settingsEditProfile && ("+chk+")"))
        await reopen()
        st=pg.locator('#profile-panel [data-testid=profile-status-badge], #profile-panel [data-testid=profile-status-add]').first
        print('status count', await st.count())
        if await st.count():
            await st.dblclick(); await pg.wait_for_timeout(800); r=await pg.evaluate("()=>[!!document.querySelector('#sp-ed'), document.querySelector('#sp-ed')&&document.querySelector('#sp-ed').className, _spEd&&_spEd.tab, state.profileOpen]"); print('  st',r); ck('status opens editor status tab', r[0] and r[2]=='status')
        ck('no errors', not errs); print(errs[:3]); await ctx.close()
        ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01","bio":"Hello there"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){} openProfile()}"); await pg.wait_for_timeout(1500)
        loc=pg.locator('#profile-panel [data-testid=settings-profile-name]').first; bb=await loc.bounding_box()
        await pg.touchscreen.tap(bb['x']+20,bb['y']+10); await pg.wait_for_timeout(120); await pg.touchscreen.tap(bb['x']+22,bb['y']+11); await pg.wait_for_timeout(600)
        ck('mobile double-tap name', await pg.evaluate("()=>state.settingsEditProfile && document.activeElement && document.activeElement.id==='set-nick'"))
        await pg.screenshot(path='/tmp/pfq.png')
        await b.close()
    print('RESULT %d pass %d fail'%(res.count(True),res.count(False)))
asyncio.run(main())
