import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1280,'height':850}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01","bio":"Hello there"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){} openProfile()}"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>{ const n=document.querySelector('#profile-panel [data-testid=settings-profile-name]'); return [!!n, n&&pfqKind(n), !!document.querySelector('#profile-panel [data-testid=settings-profile]'), document.documentElement.className.includes('mk-on'), state.settingsEditProfile, n&&!!n.closest('#profile-panel #profile-scroll'), state.profile&&state.profile.bio, [...document.querySelectorAll('#profile-panel [data-testid]')].map(e=>e.dataset.testid).filter(x=>/name|bio|banner|avatar/.test(x)).slice(0,12)]; }"))
        await pg.locator('#profile-panel [data-testid=settings-profile-name]').first.dblclick(); await pg.wait_for_timeout(600)
        print(await pg.evaluate("()=>[state.settingsEditProfile, document.activeElement&&(document.activeElement.id||document.activeElement.tagName), !!document.querySelector('#profile-panel #set-nick'), !!document.querySelector('#set-nick')]"))
        await b.close()
asyncio.run(main())
