import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        for nm,op,sc,cl in [('own',"openProfile()",'profile-scroll',"closeProfile()"),('them',"sxOpenProfile('alice')",'sx-scroll',"sxClose()")]:
          await pg.evaluate("()=>"+op); await pg.wait_for_timeout(2000)
          await pg.evaluate(f"()=>{{const s=document.getElementById('{sc}'); s.scrollTop=900;}}"); await pg.wait_for_timeout(900)
          print(nm, await pg.evaluate("""()=>{ const t=[...document.querySelectorAll('.pfp-tabs, .pf-tabs-sticky, .sx-tabs')].find(x=>x.offsetHeight); const h=document.querySelector('#app header'); return t&&[Math.round(t.getBoundingClientRect().top), Math.round(h.getBoundingClientRect().bottom), t.className.slice(0,80)]; }"""))
          await pg.screenshot(path=f'/tmp/pfs_{nm}.png')
          mx=await pg.locator('.pfx-max').first.count()
          if mx:
            await pg.evaluate("()=>document.querySelector('.pfx-max').click()"); await pg.wait_for_timeout(1200)
            print(nm,'max scrollTop', await pg.evaluate(f"()=>document.getElementById('{sc}').scrollTop"))
            await pg.screenshot(path=f'/tmp/pfs_{nm}_max.png')
            await pg.evaluate("()=>document.querySelector('.pfx-max').click()"); await pg.wait_for_timeout(800)
          await pg.evaluate("()=>"+cl); await pg.wait_for_timeout(800)
        print(errs[:2]); await b.close()
asyncio.run(main())
