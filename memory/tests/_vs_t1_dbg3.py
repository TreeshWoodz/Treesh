# T1 debug 3: export first-frame content + copy/paste + caps S
import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
_src=open('/app/memory/tests/_vs.py').read(); exec(_src[_src.index('MK='):_src.index('async def main')])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(800)
        await pg.click('[data-testid=is-mode-video]'); await pg.click('[data-testid=vs-new-project]'); await pg.wait_for_timeout(900)
        u1=await pg.evaluate(MK,2)
        await pg.evaluate("async([a])=>{ const f=async(u,n,t)=>new File([await (await fetch(u)).blob()],n,{type:t}); await vsFiles([await f(a,'A.webm','video/webm')]); }",[u1]); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>document.activeElement.blur()")
        await pg.keyboard.press('Control+c'); await pg.evaluate("()=>vsSeek(1.95)"); await pg.keyboard.press('Control+v'); await pg.wait_for_timeout(200)
        print('copy/paste', await pg.evaluate("()=>_vs.p.clips.map(c=>[c.track,+c.start.toFixed(2)])"))
        h=await pg.evaluate("()=>_vs.hist.length"); await pg.evaluate("()=>vsSeek(.7)"); await pg.keyboard.press('Shift+S'); print('Shift+S splits:', await pg.evaluate(f"()=>_vs.hist.length>{h}"))
        await pg.evaluate("()=>{ _vs.eq=720; vsExpOpen(); }"); await pg.click('[data-testid=vs-export-start]'); await pg.wait_for_selector('[data-testid=vs-export-download]',timeout=40000)
        r=await pg.evaluate("""async()=>{ const v=document.createElement('video'); v.muted=true; v.src=URL.createObjectURL(_vs.eBlob); await new Promise(r=>v.onloadeddata=r); const c=document.createElement('canvas'); c.width=64;c.height=36; const x=c.getContext('2d'); const out=[]; for(const t of [0,.05,.2,.5,1.5,3.5]){ v.currentTime=t; await new Promise(r=>v.onseeked=r); x.drawImage(v,0,0,64,36); const d=x.getImageData(32,18,1,1).data; out.push([t,d[0]+d[1]+d[2]]); } return [v.duration,out]; }""")
        print('export frames (t, rgb-sum at center)', r)
        print('errors',errs); await b.close()
asyncio.run(main())
