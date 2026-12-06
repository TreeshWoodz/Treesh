import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
AV="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01","avatar":AV})); await ctx.add_init_script("localStorage.setItem('treesh_theme',JSON.stringify('light'))"); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        nav=pg.locator('#mobile-nav')
        await nav.screenshot(path='/tmp/navL0.png')
        await pg.locator('[data-testid=nav-mobile-profile]').click(); await pg.wait_for_timeout(1500)
        await nav.screenshot(path='/tmp/navL1.png')
        print(await pg.evaluate("""()=>{ const out=[]; [document.getElementById('mobile-nav'),...document.querySelectorAll('#mobile-nav *')].forEach(e=>['::before','::after'].forEach(ps=>{ const c=getComputedStyle(e,ps); if(c.content!=='none'&&c.content!=='normal'&&(c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.backgroundImage!=='none'||c.backdropFilter!=='none')) out.push((e.id||e.className.toString().slice(0,30))+ps+' bg='+c.backgroundColor+' bi='+c.backgroundImage.slice(0,50)+' bf='+c.backdropFilter+' o='+c.opacity+' z='+c.zIndex+' inset='+c.inset); })); return out; }"""))
        await pg.evaluate("()=>closeProfile()"); await pg.wait_for_timeout(800); await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        await nav.screenshot(path='/tmp/navL2.png')
        await b.close()
asyncio.run(main())
