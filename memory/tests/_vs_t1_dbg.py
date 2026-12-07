# T1 debug: duplicate overwrite, text input focus/click-swallow, close target
import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
_src=open('/app/memory/tests/_vs.py').read(); exec(_src[_src.index('MK='):_src.index('async def main')])
V1="()=>_vs.p.clips.filter(c=>c.track==='v1').sort((a,b)=>a.start-b.start).map(c=>[c.media.slice(0,3),+c.start.toFixed(2),+vsEnd(c).toFixed(2)])"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/t1_before.jpg',quality=40,type='jpeg')
        await pg.click('[data-testid=is-mode-video]'); await pg.click('[data-testid=vs-new-project]'); await pg.wait_for_timeout(900)
        u1=await pg.evaluate(MK,2); u2=await pg.evaluate(MK,2)
        await pg.evaluate("async([a,b])=>{ const f=async(u,n,t)=>new File([await (await fetch(u)).blob()],n,{type:t}); await vsFiles([await f(a,'A.webm','video/webm'),await f(b,'B.webm','video/webm')]); }",[u1,u2]); await pg.wait_for_timeout(800)
        await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(0).click(); print('before dup',await pg.evaluate(V1))
        await pg.click('[data-testid=vs-dup]'); print('after dup',await pg.evaluate(V1))
        await pg.click('[data-testid=vs-undo]')
        await pg.click('[data-testid=vs-tab-text]'); await pg.click('[data-testid=vs-text-title]'); await pg.wait_for_timeout(200)
        ta=pg.locator('[data-testid=vs-text-input]'); await ta.click(); await pg.keyboard.type('Hi there'); await pg.wait_for_timeout(200)
        print('after typing', await pg.evaluate("()=>[vsSel().text.str, document.activeElement.tagName]"))
        await pg.click('[data-testid=vs-anim-pop]'); await pg.wait_for_timeout(200)
        print('after 1st anim click', await pg.evaluate("()=>vsSel().text.anim"))
        await pg.click('[data-testid=vs-anim-pop]'); await pg.wait_for_timeout(200)
        print('after 2nd anim click', await pg.evaluate("()=>vsSel().text.anim"))
        await ta.click(); await pg.keyboard.press('Backspace'); await pg.wait_for_timeout(100); print('after backspace', await pg.evaluate("()=>[!!vsSel(), vsSel()&&vsSel().text.str, document.activeElement.tagName]"))
        await pg.keyboard.type('X'); print('type after first char', await pg.evaluate("()=>[vsSel().text.str, document.activeElement.tagName]"))
        await pg.click('[data-testid=vs-close]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/t1_afterclose.jpg',quality=40,type='jpeg')
        print('after close', await pg.evaluate("()=>[location.hash, !!document.querySelector('.isa'), document.querySelector('#modal, .modal')?.className||'']"))
        print('errors',errs); await b.close()
asyncio.run(main())
