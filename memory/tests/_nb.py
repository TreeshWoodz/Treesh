import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ zhOpen(); }"); await pg.wait_for_timeout(1000)
        tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=zh-tab-]')].map(e=>e.dataset.testid)"); print(tabs)
        t=[x for x in tabs if 'num' in x]
        if t: await pg.locator(f'[data-testid={t[0]}]').click(); await pg.wait_for_timeout(800)
        ok(await pg.locator('[data-testid=numerology-name-prompt]').count()==1,'asks for birth name first')
        ok(await pg.locator('[data-testid=numerology-name-warning]').count()==1,'accuracy warning shown')
        print(await pg.evaluate("()=>{ const out=[]; let e=document.querySelector('[data-testid=numerology-name-prompt]'); while(e&&e!==document.body){ const c=getComputedStyle(e); out.push((e.id||e.className.toString().slice(0,30))+' h='+e.clientHeight+'/'+e.scrollHeight+' ov='+c.overflowY+' mh='+c.maxHeight+' d='+c.display); e=e.parentElement; } return out; }"))
        await pg.screenshot(path='/tmp/nb1.png')
        await pg.locator('[data-testid=numerology-name-save]').click(); await pg.wait_for_timeout(300)
        ok(await pg.locator('#nb-msg.on').count()==1,'needs first + last')
        await pg.locator('[data-testid=numerology-name-first]').fill('Jasmine'); await pg.locator('[data-testid=numerology-name-middle]').fill('Marie'); await pg.locator('[data-testid=numerology-name-last]').fill('Carter')
        await pg.locator('[data-testid=numerology-name-save]').click(); await pg.wait_for_timeout(800)
        ok(await pg.locator('[data-testid=numerology-full-name]').inner_text()=='Jasmine Marie Carter','reading uses full birth name')
        ok(await pg.locator('[data-testid=zh-num-soul], [data-testid*=soul]').count()>=1,'soul urge number')
        await pg.screenshot(path='/tmp/nb2.png')
        await pg.locator('[data-testid=numerology-name-edit]').click(); await pg.wait_for_timeout(500)
        ok(await pg.locator('[data-testid=numerology-name-first]').input_value()=='Jasmine','edit keeps name')
        await pg.evaluate("()=>{ localStorage.removeItem('treesh_birth_name'); state._nbEdit=false; zhRender(); }"); await pg.wait_for_timeout(500)
        await pg.locator('[data-testid=numerology-use-profile-name]').click(); await pg.wait_for_timeout(600)
        ok(await pg.locator('[data-testid=numerology-add-birth-name]').count()==1,'profile-name reading with option to add birth name')
        ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
