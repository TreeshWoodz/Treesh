import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ const b=document.querySelector('[data-act=image-studio-open]'); if(b) b.click(); else { $('#modal2').innerHTML=modal2Wrap('<h3>Test sheet</h3>'+'<p>row</p>'.repeat(80),'test-modal'); } }"); await pg.wait_for_timeout(1200)
        if not await pg.locator('.pm-panel.msh').count():
          await pg.evaluate("()=>{ $('#modal2').innerHTML=modal2Wrap('<h3>Test sheet</h3>'+'<p>row</p>'.repeat(80),'test-modal'); }"); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>{ const p=document.querySelector('.pm-panel.msh'); const r=p.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.height),innerHeight,p.scrollHeight>p.clientHeight,(document.querySelector('[data-testid=popup-title]')||{}).textContent]; }")
        print('panel',r); await pg.screenshot(path='/tmp/msh1.png')
        box=await pg.locator('.pm-panel.msh').bounding_box()
        cdp=await ctx.new_cdp_session(pg)
        for typ,x in [('touchStart',60),('touchMove',120),('touchMove',220),('touchMove',300),('touchEnd',300)]:
          await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[] if typ=='touchEnd' else [{'x':x,'y':400}]}); await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(700)
        print('closed by swipe', await pg.locator('.pm-panel.msh').count()==0, errs[:2])
        await b.close()
asyncio.run(main())
