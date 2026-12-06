import asyncio,sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
JS="""()=>{ const n=document.getElementById('mobile-nav'); const r=n.getBoundingClientRect(); const out={nav:[Math.round(r.top),Math.round(r.bottom),getComputedStyle(n).zIndex,getComputedStyle(n).display,getComputedStyle(n).transform], ih:innerHeight, apph:getComputedStyle(document.documentElement).getPropertyValue('--app-h'), cls:document.documentElement.className.split(' ').filter(c=>/pf|pwa|vp|sx/.test(c)).join(' ')};
 const hit=document.elementFromPoint(innerWidth/2, r.top+ (r.height/2)); out.hit=hit? (hit.id||'')+'.'+String(hit.className).slice(0,60)+' in '+(hit.closest('[id]')||{}).id :null;
 const chain=[]; let e=hit; while(e&&e!==document.body){ const cs=getComputedStyle(e); if(cs.position!=='static'&&cs.position!=='relative') chain.push((e.id||e.tagName)+':'+cs.position+':z'+cs.zIndex+':b'+Math.round(e.getBoundingClientRect().bottom)); e=e.parentElement; } out.chain=chain;
 ['profile-panel','sx-root'].forEach(id=>{ const x=document.getElementById(id); if(x){ const b=x.getBoundingClientRect(); out[id]=[Math.round(b.top),Math.round(b.bottom),getComputedStyle(x).zIndex]; } }); return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13'])
        await ctx.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true});")
        await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(500); print("before",await pg.evaluate(JS))
        await pg.locator('[data-testid="nav-mobile-profile"]').first.click(); await pg.wait_for_timeout(1800)
        print('own',await pg.evaluate(JS)); await pg.screenshot(path='/tmp/pwa1.png')
        await b.close()
asyncio.run(main())
