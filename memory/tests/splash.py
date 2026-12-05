import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
A=sys.argv[1:]; MOB='m' in A; LIGHT='l' in A; RM='rm' in A; T=('m' if MOB else 'd')+('l' if LIGHT else '')+('r' if RM else '')
ACC=[x for x in A if x.startswith('#')]
TIMES=[int(x) for x in A if x.isdigit()] or [120,350,700,1400,2600]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx = await b.new_context(**(p.devices['iPhone 13'] if MOB else {'viewport':{'width':1400,'height':850}}), reduced_motion='reduce' if RM else 'no-preference')
        await ctx.add_init_script("try{ window.__hold=1; localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_seen','1'); localStorage.setItem('treesh_profile', JSON.stringify({nickname:'Tester',birthday:'2000-01-01'})); %s %s }catch(e){}" % ("localStorage.setItem('treesh_theme','\"light\"');" if LIGHT else "", ("localStorage.setItem('treesh_accent','\"%s\"');" % ACC[0]) if ACC else ""))
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', e))
        async def hold(route):
            r = await route.fetch(); body = await r.text()
            body = body.replace('function hideSplash(){', 'function hideSplash(){ if(window.__hold){ window.__hideSplash=()=>{ window.__hold=0; hideSplash(); }; return; }', 1)
            await route.fulfill(response=r, body=body)
        await pg.route('http://localhost:3000/', hold)
        await pg.goto('http://localhost:3000/', wait_until='commit')
        if 'seek' in A:
            await pg.wait_for_timeout(1200)
            for ms in (0,90,180,300,480,800):
                await pg.evaluate("(ms)=>{ document.getAnimations().forEach(a=>{ if(a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('#app-splash')){ a.pause(); a.currentTime=ms; } }); }", ms)
                await pg.wait_for_timeout(60)
                await pg.screenshot(path=f'/tmp/splash_{T}_seek{ms}.png')
            await b.close(); return
        t=0
        for ms in TIMES:
            await pg.wait_for_timeout(ms-t); t=ms
            await pg.screenshot(path=f'/tmp/splash_{T}_{ms}.png')
        info = await pg.evaluate("()=>{ const w=document.querySelector('[data-testid=splash-word]'); const r=w.getBoundingClientRect(); return {w:r.width, x:r.left, vw:innerWidth, font:document.fonts.check('1em \"Special Gothic Expanded One\"'), go:document.getElementById('app-splash').classList.contains('sp-go')}; }")
        print('info', info)
        # exit
        await pg.evaluate("()=>window.__hideSplash&&window.__hideSplash()")
        last=0
        for ms in (120,300,520):
            await pg.wait_for_timeout(ms-last); last=ms
            await pg.screenshot(path=f'/tmp/splash_{T}_out{ms}.png')
        await pg.wait_for_timeout(900)
        print('removed', await pg.evaluate("()=>!document.getElementById('app-splash')"))
        await b.close()
asyncio.run(main())
