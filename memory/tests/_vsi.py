import asyncio, sys, base64
from modpow import db, init, EXE
from playwright.async_api import async_playwright
from _vs import MK
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        mob='mob' in sys.argv; vp=p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}}
        ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append('C:'+m.text[:150]) if m.type=='error' else None)
        url=sys.argv[1] if len(sys.argv)>1 and sys.argv[1].startswith('http') else 'http://localhost:3000/_sbtest.html'
        await pg.goto(url); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        u=await pg.evaluate(MK,2); data=await pg.evaluate("async(u)=>{ const b=await (await fetch(u)).blob(); return await new Promise(r=>{ const f=new FileReader(); f.onload=()=>r(f.result.split(',')[1]); f.readAsDataURL(b); }); }",u)
        open('/tmp/clip.webm','wb').write(base64.b64decode(data))
        await pg.evaluate("()=>openImageStudioFree()"); await pg.wait_for_timeout(900); await pg.locator('[data-testid=is-mode-video]').click(); await pg.wait_for_timeout(800)
        async with pg.expect_file_chooser() as fc: await pg.locator('[data-testid=vs-new-import]').click()
        f=await fc.value; await f.set_files('/tmp/clip.webm'); await pg.wait_for_timeout(5000)
        print(await pg.evaluate("()=>[!!document.getElementById('vs-root'), _vs&&_vs.p.media.length, _vs&&_vs.p.clips.length, document.querySelectorAll('#vs-root .vs-clip, #vs-root [data-clip]').length, (document.getElementById('vs-busy')||{}).hidden]"))
        await pg.screenshot(path='shots/vsi.jpg',quality=40,type='jpeg'); print(errs[:5]); await b.close()
asyncio.run(main())
