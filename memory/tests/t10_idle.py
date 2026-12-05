import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
SEED="""if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"""
ST="""()=>{const r=document.querySelector('#np .np9'); if(!r) return null; const q=s=>r.querySelector(s); const vis=s=>{const e=q(s); if(!e) return 'none'; const c=getComputedStyle(e); return c.opacity+'/'+c.visibility+'/'+c.pointerEvents;};
 const R=r.getBoundingClientRect(), a=q('.np9-art')?.getBoundingClientRect(), t=q('.np9-title')?.getBoundingClientRect(), ar=q('.np9-artist')?.getBoundingClientRect();
 const like=q('[data-testid*=like]');
 return {idle:r.classList.contains('np-idle'), npi:document.documentElement.classList.contains('npi-on'), shield:!!q('[data-testid=np-idle-shield]'), top:vis('.np9-top'), dock:vis('.np9-dock'), acts:vis('.np9-acts'), like:like?(getComputedStyle(like).opacity+'/'+getComputedStyle(like).visibility):'none',
  artCx:a?Math.round(a.left+a.width/2-(R.left+R.width/2)):null, groupCy:(a&&ar)?Math.round((a.top+Math.max(ar.bottom,t.bottom))/2-(R.top+R.height/2)):null, art:a&&[Math.round(a.left),Math.round(a.top),Math.round(a.width)], title:t&&[Math.round(t.left),Math.round(t.top)],
  playing:!!state.isPlaying, aside:(()=>{const e=document.querySelector('#app > aside'); return e?getComputedStyle(e).opacity:'none'})(), header:(()=>{const e=document.querySelector('#app header'); return e?getComputedStyle(e).opacity:'none'})()};}"""
async def setup(b,vp,touch):
    ctx=await b.new_context(viewport=vp,has_touch=touch,is_mobile=touch)
    await ctx.add_init_script(SEED); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate("playSong(SONGS[3],SONGS); state.npOpen=true; renderNP();"); await pg.wait_for_timeout(1500)
    return ctx,pg,errs
async def tap(pg,touch,x,y):
    if touch: await pg.touchscreen.tap(x,y)
    else: await pg.mouse.click(x,y)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        # ---------- phone ----------
        ctx,pg,errs=await setup(b,{'width':390,'height':844},True)
        # default off
        chk('default OFF', await pg.evaluate("localStorage.getItem('treesh_np_idle')") in (None,'false'))
        await pg.wait_for_timeout(7000); s=await pg.evaluate(ST); chk('OFF: no idle after 7s', not s['idle'], s)
        await pg.locator('[data-testid="np-style-btn"]').first.tap(); await pg.wait_for_timeout(800)
        sw=pg.locator('[data-testid="np-style-idle-toggle"]')
        chk('switch role/aria', await sw.get_attribute('role')=='switch' and await sw.get_attribute('aria-checked')=='false')
        await sw.tap(); await pg.wait_for_timeout(500)
        chk('switch on', await sw.get_attribute('aria-checked')=='true' and await pg.evaluate("localStorage.getItem('treesh_np_idle')")=='true')
        await pg.wait_for_timeout(7000); s=await pg.evaluate(ST); chk('no idle while sheet open', not s['idle'], s)
        await pg.locator('[data-testid="np-style-sheet"] button[aria-label*="lose" i], [data-testid="np-style-close"]').first.tap(); await pg.wait_for_timeout(800)
        open_=await pg.evaluate("!!state.npsOpen"); 
        if open_: await pg.evaluate("npsClose(true)"); print('closed sheet via fn')
        base=await pg.evaluate(ST); print('base',base)
        play=await pg.locator('[data-testid="now-playing-play-pause-button"]').bounding_box()
        await pg.wait_for_timeout(5000); s=await pg.evaluate(ST); chk('not idle at 5s', not s['idle'], s)
        await pg.wait_for_timeout(1500); s=await pg.evaluate(ST); chk('idle at ~6.5s', s['idle'] and s['npi'] and s['shield'], s)
        await pg.wait_for_timeout(1800); s=await pg.evaluate(ST); print('idle',s)
        for k in ('top','dock','acts'): chk(f'{k} hidden', s[k].startswith('0/hidden'), s[k])
        chk('like hidden', s['like']=='none' or s['like'].startswith('0/'), s['like'])
        chk('art centred horizontally', abs(s['artCx'])<=4, s['artCx'])
        chk('group centred vertically', abs(s['groupCy'])<=30, s['groupCy'])
        await pg.screenshot(path='/app/memory/tests/_t10_idle_m.jpg',quality=40)
        playing=s['playing']
        await tap(pg,True,play['x']+play['width']/2,play['y']+play['height']/2); await pg.wait_for_timeout(1800)
        s=await pg.evaluate(ST); chk('wake on tap', not s['idle'] and not s['npi'], s)
        chk('first tap swallowed (playback unchanged)', s['playing']==playing, [playing,s['playing']])
        chk('positions restored', s['art']==base['art'] and s['title']==base['title'], [base['art'],s['art'],base['title'],s['title']])
        await tap(pg,True,play['x']+play['width']/2,play['y']+play['height']/2); await pg.wait_for_timeout(600)
        s2=await pg.evaluate(ST); chk('second tap toggles playback', s2['playing']!=playing, s2['playing'])
        await pg.wait_for_timeout(6600); s=await pg.evaluate(ST); chk('re-idles 6s after wake', s['idle'], s)
        await tap(pg,True,200,400); await pg.wait_for_timeout(500)
        # queue open blocks idle
        await pg.evaluate("openQueue? openQueue(): (state.queueOpen=true, renderQueue())") if await pg.evaluate("typeof openQueue==='function'") else await pg.evaluate("state.queueOpen=true; renderQueue()")
        await pg.wait_for_timeout(7000); s=await pg.evaluate(ST); chk('no idle while queue open', not s['idle'], s)
        await pg.evaluate("state.queueOpen=false; typeof closeQueue==='function'?closeQueue():renderQueue()"); await pg.wait_for_timeout(300)
        # off again
        await pg.evaluate("npiToggle()"); await pg.wait_for_timeout(7000); s=await pg.evaluate(ST); chk('toggle OFF -> no idle', not s['idle'], s)
        chk('phone no page errors', not errs, errs[:3])
        await ctx.close()
        # ---------- desktop ----------
        ctx,pg,errs=await setup(b,{'width':1440,'height':900},False)
        await pg.evaluate("localStorage.setItem('treesh_np_idle','true'); state.npIdle=true; renderNP();")
        base=await pg.evaluate(ST); print('dbase',base)
        await pg.wait_for_timeout(7500); s=await pg.evaluate(ST); print('didle',s)
        chk('desk idle', s['idle'], s)
        chk('desk aside/header faded', s['aside'] in ('0','none') and s['header']=='0', [s['aside'],s['header']])
        chk('desk art centred', s['artCx'] is not None and abs(s['artCx'])<=4, s['artCx'])
        await pg.screenshot(path='/app/memory/tests/_t10_idle_d.jpg',quality=40)
        await pg.mouse.move(700,450); await pg.mouse.move(720,460); await pg.wait_for_timeout(1800)
        s=await pg.evaluate(ST); chk('desk wake on mouse move', not s['idle'] and s['header']=='1', s)
        chk('desk positions restored', s['art']==base['art'], [base['art'],s['art']])
        await pg.wait_for_timeout(6800); s=await pg.evaluate(ST); chk('desk re-idle', s['idle'], s)
        await pg.mouse.click(5,5); await pg.wait_for_timeout(1500); s=await pg.evaluate(ST); chk('desk wake on click', not s['idle'], s)
        chk('desk no page errors', not errs, errs[:3])
        await pg.evaluate("localStorage.removeItem('treesh_np_idle')")
        await ctx.close(); await b.close()
    print('RESULT',ok,'pass',bad,'fail')
asyncio.run(main())
