import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
INIT="localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));"
REC="""()=>{ window.__aeLog=[]; const o=Element.prototype.animate; Element.prototype.animate=function(k,opt){ try{ window.__aeLog.push([this.id||this.tagName, (this.className&&this.className.baseVal===undefined?String(this.className):'').slice(0,40), JSON.stringify(k[0]), opt&&opt.delay]); }catch(e){} return o.apply(this,arguments); }; }"""
async def run(b, name, url, mobile, frames=False):
    ctx = await (b.new_context(**b._pw.devices['iPhone 13']) if mobile else b.new_context(viewport={'width':1400,'height':850}))
    await ctx.add_init_script(INIT)
    await ctx.add_init_script('('+REC+')()')
    pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(url)
    if frames:
        for i in range(9):
            await pg.wait_for_timeout(260)
            await pg.screenshot(path=f'/app/memory/tests/_ae_{name}_{i}.jpg', quality=35)
    await pg.wait_for_timeout(6000)
    log = await pg.evaluate("()=>window.__aeLog")
    ids = [l[0] for l in log]
    print(name, 'animated:', [(l[0], l[1][:18], l[3]) for l in log][:24])
    chk(name+': splash gone', await pg.locator('#app-splash').count()==0)
    chk(name+': no page errors', not errs, errs[:3])
    await ctx.close()
    return ids, log
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE); b._pw=p
        c0=await b.new_context(); g=await c0.new_page(); await g.goto('http://localhost:3000/'); await g.wait_for_timeout(4000); SID=await g.evaluate('()=>SONGS[0].id'); await c0.close(); print('SID',SID)
        ids,log = await run(b,'home-m','http://localhost:3000/',True,frames=True)
        chk('home-m: header, view blocks, bottom nav animate in', 'HEADER' in ids and 'mobile-nav' in ids and sum(1 for l in log if 'mk-block' in l[1])>=2, ids)
        ids,log = await run(b,'home-d','http://localhost:3000/',False)
        chk('home-d: sidebar + header + blocks animate in', 'ASIDE' in ids and 'HEADER' in ids and sum(1 for l in log if 'mk-block' in l[1])>=2, ids)
        ids,log = await run(b,'settings-m','http://localhost:3000/#/settings',True)
        chk('settings page items animate in', 'HEADER' in ids and len(ids)>=4, ids)
        ids,log = await run(b,'song-m','http://localhost:3000/?song='+SID,True,frames=True)
        chk('deep-linked player glides in', 'np' in ids or any(l[1].startswith('np') for l in log) or len(ids)>=4, ids)
        await b.close()
    print('RESULT', ok, 'pass', bad, 'fail')
asyncio.run(main())
