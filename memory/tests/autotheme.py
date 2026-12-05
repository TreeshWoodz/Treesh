import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
MOBILE = len(sys.argv)>1 and sys.argv[1]=='m'
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
        kw = dict(p.devices['iPhone 13']) if MOBILE else {'viewport':{'width':1400,'height':850}}
        ctx = await b.new_context(color_scheme='light', **kw)
        await ctx.add_init_script("if(!localStorage.getItem('__s')){ localStorage.setItem('__s','1'); localStorage.setItem('treesh_theme',JSON.stringify('auto')); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }")
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4500)
        st = await pg.evaluate("()=>[state.theme, document.documentElement.classList.contains('theme-light')]")
        chk('auto + device light -> light at start', st==['light',True], st)
        await pg.emulate_media(color_scheme='dark'); await pg.wait_for_timeout(700)
        st = await pg.evaluate("()=>[state.theme, document.documentElement.classList.contains('theme-light')]")
        chk('device switches to dark -> app follows live', st==['dark',False], st)
        await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1200)
        chk('three choices', await pg.locator('[data-testid=theme-toggle] button').count()==3)
        chk('Auto is selected', await pg.get_attribute('[data-testid=theme-auto-button]','aria-pressed')=='true' and await pg.get_attribute('[data-testid=theme-dark-button]','aria-pressed')=='false')
        await pg.locator('[data-testid=theme-light-button]').click(); await pg.wait_for_timeout(700)
        st = await pg.evaluate("()=>[state.theme, LS.get('treesh_theme')]")
        chk('Light picks light and stops following', st==['light','light'], st)
        await pg.emulate_media(color_scheme='light'); await pg.wait_for_timeout(300); await pg.emulate_media(color_scheme='dark'); await pg.wait_for_timeout(600)
        chk('fixed choice ignores device', await pg.evaluate("()=>state.theme")=='light')
        await pg.locator('[data-testid=theme-auto-button]').click(); await pg.wait_for_timeout(800)
        st = await pg.evaluate("()=>[state.theme, LS.get('treesh_theme'), document.documentElement.classList.contains('theme-light')]")
        chk('Auto again follows the (dark) device', st==['dark','auto',False], st)
        chk('Auto pressed after re-render', await pg.get_attribute('[data-testid=theme-auto-button]','aria-pressed')=='true')
        await pg.reload(); await pg.wait_for_timeout(4500)
        chk('auto survives reload', await pg.evaluate("()=>[state.theme, LS.get('treesh_theme')]")==['dark','auto'])
        # swipe-away memory
        await pg.evaluate("()=>{ const s=SONGS[0]; playSong(s,SONGS); }"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ audio.muted=true; audio.currentTime=42; }"); await pg.wait_for_timeout(1200)
        t0 = await pg.evaluate("()=>audio.currentTime")
        await pg.evaluate("()=>dismissMini()"); await pg.wait_for_timeout(600)
        pk = await pg.evaluate("()=>LS.get('treesh_park',null)")
        chk('swipe away keeps the spot', pk and pk['id']==await pg.evaluate("()=>SONGS[0].id") and abs(pk['t']-t0)<1.5, [pk, t0])
        chk('mini player gone', await pg.evaluate("()=>!curSong()"))
        await pg.reload(); await pg.wait_for_timeout(4500)
        chk('stays closed after reload', await pg.evaluate("()=>!curSong()"))
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); audio.muted=true; }"); await pg.wait_for_timeout(2500)
        t1 = await pg.evaluate("()=>audio.currentTime")
        chk('playing it again picks up there', abs(t1-pk['t'])<4, [t1, pk['t']])
        chk('memory used once', await pg.evaluate("()=>LS.get('treesh_park',null)") is None)
        await pg.evaluate("()=>{ audio.currentTime=30; }"); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>dismissMini()"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{ playSong(SONGS[1],SONGS); audio.muted=true; }"); await pg.wait_for_timeout(2000)
        chk('another song starts from the top', await pg.evaluate("()=>audio.currentTime")<5 and await pg.evaluate("()=>LS.get('treesh_park',null)") is None)
        chk('no page errors', not errs, errs[:3])
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
