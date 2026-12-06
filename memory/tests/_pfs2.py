import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
M="""()=>{ const t=[...document.querySelectorAll('.pfp-tabs')].find(x=>x.offsetHeight); const h=document.getElementById('pfb')||document.querySelector('#app header .topbar-surface'); const st=t&&getComputedStyle(t), bf=t&&getComputedStyle(t,'::before'); return t&&{tab:Math.round(t.getBoundingClientRect().top), seg:Math.round(t.firstElementChild.getBoundingClientRect().top), bar:Math.round(h.getBoundingClientRect().bottom), top:st.top, cls:t.className, bg:st.backgroundImage.slice(0,60), before:bf.content+' '+bf.height}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        for nm,op,sc,cl in [('own',"openProfile()",'profile-scroll',"closeProfile()"),('them',"sxOpenProfile('alice')",'sx-scroll',"sxClose()")]:
          await pg.evaluate("()=>"+op); await pg.wait_for_timeout(2000)
          for mx in (0,1):
            if mx: await pg.evaluate("()=>document.querySelector('.pfx-max').click()"); await pg.wait_for_timeout(1200); print(nm,'max scrollTop',await pg.evaluate(f"()=>document.getElementById('{sc}').scrollTop"))
            await pg.evaluate(f"()=>{{const s=document.getElementById('{sc}'); const x=document.createElement('div'); x.style.height='2400px'; s.appendChild(x); s.scrollTop=700;}}"); await pg.wait_for_timeout(900)
            print(nm,mx, await pg.evaluate(M), await pg.evaluate(f"()=>{{const s=document.getElementById('{sc}'); const c=getComputedStyle(s); return [Math.round(s.getBoundingClientRect().top), c.paddingTop, c.overflowY, s.scrollTop, s.scrollHeight, s.clientHeight]}}")); await pg.screenshot(path=f'/tmp/pfs_{nm}{mx}.png')
          await pg.evaluate("()=>document.querySelector('.pfx-max').click()"); await pg.wait_for_timeout(600)
          await pg.evaluate("()=>"+cl); await pg.wait_for_timeout(800)
        await b.close()
asyncio.run(main())
