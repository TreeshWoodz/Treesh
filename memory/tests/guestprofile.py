import asyncio, json, time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
now=int(time.time()*1000); iso=lambda ms:time.strftime('%Y-%m-%dT%H:%M:%S.000Z',time.gmtime(ms/1000))
DB={"users":{"a@test.com":{"id":"ua1","email":"a@test.com","password":"secret123","confirmed":True}},
    "profiles":{"ua1":{"id":"ua1","username":"alice","display_name":"Alice A","created_at":iso(now-2*864e5),"public_data":{"nickname":"Alice A"}}},"files":{},"mod":{},"news":[]}
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
OB="()=>!!document.querySelector('#modal [data-ob-shell]')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        for mob in (False, True):
            ctx = await (b.new_context(**p.devices['iPhone 13']) if mob else b.new_context(viewport={'width':1400,'height':850}))
            await ctx.add_init_script("if(!sessionStorage.getItem('__s')){ sessionStorage.setItem('__s','1'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('__mock_sb_db',JSON.stringify(%s)); }" % json.dumps(DB))
            pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:3000/_sbtest.html?u=alice'); await pg.wait_for_timeout(5500)
            chk('profile link: no welcome on arrival', not await pg.evaluate(OB))
            chk('profile sheet opens', await pg.evaluate("()=>!!document.getElementById('sx-root')&&!!(_sxV&&_sxV.d)"))
            chk('tab title is the person', await pg.title()=='Alice A (@alice) | Treesh', await pg.title())
            await pg.evaluate("()=>sxClose()"); await pg.wait_for_timeout(400)
            chk('closing their profile brings the welcome', await pg.evaluate(OB) and await pg.evaluate("()=>!!_sxV"))
            await pg.locator('[data-testid=onboarding-skip]').click(); await pg.wait_for_timeout(1000)
            chk('Skip: then the sheet closes', not await pg.evaluate(OB) and await pg.evaluate("()=>!_sxV"))
            chk('title back to Treesh', await pg.title()=='Treesh', await pg.title())
            chk('no page errors', not errs, errs[:3])
            await ctx.close()
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
