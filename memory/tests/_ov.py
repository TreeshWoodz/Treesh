import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        for op in ["openProfile()","closeProfile(),sxOpenProfile('alice')"]:
          await pg.evaluate("()=>{"+op+"}"); await pg.wait_for_timeout(1800)
          print(await pg.evaluate("""()=>{ const r=document.querySelector('#mobile-nav [data-testid=nav-mobile-profile]').getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2; const nz=+getComputedStyle(document.getElementById('mobile-nav')).zIndex; return [nz,[...document.querySelectorAll('body *')].filter(e=>{ const c=getComputedStyle(e); if(c.position!=='fixed'&&c.position!=='absolute') return false; const q=e.getBoundingClientRect(); return q.left<=x&&q.right>=x&&q.top<=y&&q.bottom>=y&&!e.closest('#mobile-nav')&&(c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.backdropFilter!=='none'||c.backgroundImage!=='none')&&c.opacity!=='0'&&c.visibility!=='hidden'; }).map(e=>(e.id||e.className.toString().slice(0,40))+' z='+getComputedStyle(e).zIndex+' bg='+getComputedStyle(e).backgroundColor+' pe='+getComputedStyle(e).pointerEvents).slice(-6)]; }"""))
        await b.close()
asyncio.run(main())
