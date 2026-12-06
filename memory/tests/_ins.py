import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>navigate('instrum')"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(600)
        await pg.mouse.wheel(0,500); await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/ins2.png')
        print(await pg.evaluate("""()=>[...document.querySelectorAll('body *')].filter(e=>{ const r=e.getBoundingClientRect(); return r.top<=5&&r.bottom>=50&&r.width>=300&&(getComputedStyle(e).backdropFilter!=='none'||getComputedStyle(e,'::before').backdropFilter!=='none'||getComputedStyle(e,'::after').backdropFilter!=='none'); }).map(e=>(e.id||e.tagName+'.'+String(e.className).slice(0,70))+' bf='+getComputedStyle(e).backdropFilter+' b:'+getComputedStyle(e,'::before').backdropFilter+' a:'+getComputedStyle(e,'::after').backdropFilter+' '+Math.round(e.getBoundingClientRect().top)+'-'+Math.round(e.getBoundingClientRect().bottom))"""))
        await b.close()
asyncio.run(main())
