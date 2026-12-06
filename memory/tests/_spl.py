import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13'])
        await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html')
        seen=[]
        for i in range(40):
            r=await pg.evaluate("()=>{ const s=document.getElementById('app-splash'); if(!s) return 'gone'; const sub=s.querySelector('.splash-sub'); return s.className+' | sub op='+getComputedStyle(sub).opacity+' greet='+sub.classList.contains('is-greet'); }")
            seen.append(r)
            if r=='gone': break
            await pg.wait_for_timeout(150)
        [print(i,x) for i,x in enumerate(seen)]
        print('errors',errs[:3])
        await b.close()
asyncio.run(main())
