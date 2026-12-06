import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){} tcOpen()}"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""()=>{ const p=document.querySelector('.pm-panel.msh'); const cs=getComputedStyle(p); const out={rad:cs.borderTopLeftRadius,bd:cs.borderTopWidth,cls:p.className,parentRad:getComputedStyle(p.parentElement).borderTopLeftRadius,pcls:p.parentElement.className}; const g=[...p.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(); return r.width>30&&r.width<60&&r.height<8&&r.height>2;}).map(e=>e.className); out.grab=g; out.gd=[...document.querySelectorAll('.pm-grab')].map(e=>getComputedStyle(e).display); out.ps=[...document.querySelectorAll('.pm-bd *, .pm-bd')].flatMap(e=>['::before','::after'].map(k=>{const c=getComputedStyle(e,k); return c.content!=='none'&&c.display!=='none'?(e.className.toString().slice(0,40)+k+' '+c.width+'x'+c.height+' '+c.position+' top='+c.top):null;})).filter(Boolean); const x=document.elementFromPoint(195,190); out.at=[x.tagName,x.className.toString().slice(0,80),getComputedStyle(x,'::before').content,getComputedStyle(x,'::before').width, getComputedStyle(x,'::after').content]; const bp=getComputedStyle(p,'::before'); out.before=[bp.content,bp.display]; return out; }"""))
        await b.close()
asyncio.run(main())
