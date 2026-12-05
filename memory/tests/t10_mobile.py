import asyncio, json, time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
URL="http://localhost:3000/"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n,x)
    else: bad+=1; print('FAIL',n,x)
def seed(resume_ms=None):
    now=int(time.time()*1000)
    res=f"localStorage.setItem('treesh_resume',JSON.stringify({{id:'perfektenz-rippin-and-runnin',t:42.5,q:[],b:null,at:{now-resume_ms}}}));" if resume_ms else ""
    return f"""if(!sessionStorage.getItem('seeded')){{ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({{nickname:'Tess',birthday:'1990-01-01'}})); {res} }}"""
GEO="""()=>{const m=document.querySelector('#mini [data-mini-root]'), n=document.getElementById('mobile-nav'); const mr=m?m.getBoundingClientRect():null, nr=n?n.getBoundingClientRect():null;
 const items=n?[...n.querySelectorAll('.gl-bnav-item')].map(e=>e.getBoundingClientRect().top):[];
 return {mdk:document.documentElement.classList.contains('mdk'), mini:mr&&{t:Math.round(mr.top),b:Math.round(mr.bottom),h:Math.round(mr.height)}, nav:nr&&{t:Math.round(nr.top),b:Math.round(nr.bottom),h:Math.round(nr.height)}, itemTop:items.length?Math.round(Math.min(...items)):null, vh:innerHeight, cur:curSong()&&curSong().id};}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        # case A: resume record
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        await ctx.add_init_script(seed(60000))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL); 
        for t in (1500,3000,5000):
            await pg.wait_for_timeout(t-(0 if t==1500 else (1500 if t==3000 else 3000)))
            g=await pg.evaluate(GEO); print('t',t,g)
        mi,nv=g['mini'],g['nav']
        chk('A mini on screen', mi and mi['t']>=0 and mi['b']<=g['vh'], g)
        chk('A mini top inside nav, above tabs', mi and nv and nv['t']-2<=mi['t'] and mi['b']<=(g['itemTop'] or 0)+2, g)
        await pg.screenshot(path='/app/memory/tests/_t10_mdk.jpg',quality=40)
        # profile button removed
        await pg.evaluate("navigate('settings')"); await pg.wait_for_timeout(1200)
        n=await pg.locator('[data-testid="settings-open-profile"]').count()
        h=await pg.evaluate("()=>[...document.querySelectorAll('h1,h2')].map(e=>e.textContent.trim()).filter(t=>/^Settings/.test(t)).length")
        chk('settings-open-profile absent', n==0, n); chk('Settings title present', h>0, h)
        # float toggle
        tg=pg.locator('[data-testid="settings-toggle-mini-float"]')
        cnt=await tg.count(); print('float toggle count',cnt)
        if cnt==0:
            tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=settings-tab]')].map(e=>e.dataset.testid)"); print(tabs)
            for t in tabs:
                await pg.locator(f'[data-testid="{t}"]').first.click(); await pg.wait_for_timeout(400)
                if await tg.count(): print('found in',t); break
        await tg.first.scroll_into_view_if_needed(); await tg.first.click(); await pg.wait_for_timeout(1200)
        g2=await pg.evaluate(GEO); print('float',g2)
        chk('Float: mdk class removed', not g2['mdk'], g2)
        chk('Float: nav normal height', g2['nav'] and g2['nav']['h']<=75, g2)
        chk('Float: mini above nav', g2['mini'] and g2['mini']['b']<=g2['nav']['t']+2, g2)
        await pg.screenshot(path='/app/memory/tests/_t10_float.jpg',quality=40)
        await tg.first.click(); await pg.wait_for_timeout(1200)
        g3=await pg.evaluate(GEO); chk('Unfloat: docked again', g3['mdk'], g3)
        chk('A no page errors', not errs, errs[:3])
        await ctx.close()
        # case B: no resume
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        await ctx.add_init_script(seed(None))
        pg=await ctx.new_page(); await pg.goto(URL); await pg.wait_for_timeout(4500)
        g=await pg.evaluate(GEO); print('B',g)
        chk('B no mdk', not g['mdk'], g); chk('B nav ~67px', g['nav'] and 55<=g['nav']['h']<=75, g)
        await pg.screenshot(path='/app/memory/tests/_t10_nores.jpg',quality=40)
        await ctx.close(); await b.close()
    print('RESULT',ok,'pass',bad,'fail')
if __name__=="__main__": asyncio.run(main())
