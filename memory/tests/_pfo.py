import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
Q="""()=>{ const b=document.querySelector('#mobile-nav [data-testid=nav-mobile-profile]'); const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); const out=[]; let x=b.querySelector('img,.nav-pf-av')||b; while(x&&x!==document.body){ const c=getComputedStyle(x); if(c.opacity!=='1'||c.filter!=='none') out.push((x.id||x.className.toString().slice(0,40))+' o='+c.opacity+' f='+c.filter); x=x.parentElement; } return {top:e&&(e.id||e.className.toString().slice(0,50)), inNav:!!(e&&e.closest('#mobile-nav')), chain:out, cls:b.className.slice(0,80), html:document.documentElement.className.match(/pf[a-z-]*/g)}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        print('closed',await pg.evaluate(Q))
        await pg.locator('[data-testid=nav-mobile-profile]').click(); await pg.wait_for_timeout(1500)
        print('own',await pg.evaluate(Q)); await pg.screenshot(path='/tmp/pfo1.png')
        await pg.evaluate("()=>closeProfile()"); await pg.wait_for_timeout(800); await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        print('them', await pg.evaluate("()=>{const a=document.querySelector('.pfn-them .sx-av'); const c=getComputedStyle(a); return [c.color,c.background.slice(0,80),a.innerHTML.slice(0,120)]}"))
        await pg.evaluate("()=>document.querySelector('.pfx-max').click()"); await pg.wait_for_timeout(1300); print('max top', await pg.evaluate("()=>document.getElementById('sx-scroll').scrollTop"))
        await b.close()
asyncio.run(main())
