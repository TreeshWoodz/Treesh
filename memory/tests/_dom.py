import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        for r in ['studios','instrum']:
            await pg.evaluate(f"()=>navigate('{r}')"); await pg.wait_for_timeout(1500)
            print(r, await pg.evaluate("""()=>{ const vis=e=>{ const b=e.getBoundingClientRect(); return b.width>0&&b.height>0&&getComputedStyle(e).display!=='none'; }; return [...document.body.children].filter(vis).map(e=>(e.id||e.tagName)+':'+getComputedStyle(e).position+':z'+getComputedStyle(e).zIndex+':'+Math.round(e.getBoundingClientRect().height)); }"""))
            print('  app', await pg.evaluate("()=>{ const a=document.getElementById('app'); const f=e=>[...e.children].map(c=>(c.id||c.tagName+'.'+String(c.className).slice(0,30))+':'+getComputedStyle(c).position+':'+Math.round(c.getBoundingClientRect().height)); return [f(a), f(a.querySelector('.gl-main')||a)]; }"))
        await pg.evaluate("()=>window.scrollTo(0,0)"); 
        sc=await pg.evaluate("()=>{ const m=document.getElementById('view'); return [m.scrollHeight,m.clientHeight, getComputedStyle(m).overflowY]; }"); print('view scroll',sc)
        await pg.evaluate("()=>{ const m=document.getElementById('view'); m.scrollTop=600; window.scrollTo(0,600); }"); await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/ins.png')
        print(await pg.evaluate("""()=>{ const h=document.querySelector('#app header'); const r=h.getBoundingClientRect(); const out=[]; for(const y of [5,30,60]){ const x=document.elementFromPoint(20,y); out.push(y+':'+(x.id||x.className.toString().slice(0,50))+':'+getComputedStyle(x).backgroundColor); } return [Math.round(r.bottom), getComputedStyle(h).backgroundColor, document.documentElement.className.split(' ').filter(c=>/scr|top|hdr|stick|solid/.test(c)).join(','), out]; }"""))
        print(errs[:2]); await b.close()
asyncio.run(main())
