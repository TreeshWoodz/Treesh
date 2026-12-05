# iteration_37: (B) desktop auto-hide TV mode + backdrop picker (style sheet + settings) + phone unaffected
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT, ck, R
TV="""()=>{ const r=document.querySelector('#np .np9'), bg=document.getElementById('npi-tvbg'), a=document.querySelector('#np .np9-art'), t=document.querySelector('#np .np9-meta .min-w-0'); const rc=e=>e?(x=>[Math.round(x.left),Math.round(x.top),Math.round(x.width),Math.round(x.height)])(e.getBoundingClientRect()):null;
 const as=document.querySelector('#app > aside'), hd=document.querySelector('#app .gl-main > header');
 return {cls:(document.documentElement.className.match(/npi-[\\w-]+/g)||[]), card:rc(r), art:rc(a), title:rc(t), bgO:bg?getComputedStyle(bg).opacity:null, bgBg:bg?getComputedStyle(bg).backgroundImage.slice(0,40)+'|'+getComputedStyle(bg).backgroundColor:null, aside:as?getComputedStyle(as).opacity:null, header:hd?getComputedStyle(hd).opacity:null, shadow:r?getComputedStyle(r).boxShadow.slice(0,50):null}; }"""
async def desk(b):
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.click('[data-testid="np-style-btn"]'); await pg.wait_for_timeout(700)
    ck('tv backdrop row hidden when idle off', await pg.locator('[data-testid="np-style-tv-backdrop"]').count()==0)
    await pg.click('[data-testid="np-style-idle-toggle"]'); await pg.wait_for_timeout(700)
    ck('tv backdrop row appears when idle on', await pg.locator('[data-testid="np-style-tv-backdrop"]').is_visible())
    ck('black+accent buttons', await pg.locator('[data-testid="np-style-tv-black"]').is_visible() and await pg.locator('[data-testid="np-style-tv-accent"]').is_visible())
    await pg.screenshot(path='/app/memory/tests/_t11_tv_sheet.jpg',quality=40)
    await pg.click('[data-testid="np-style-tv-accent"]'); await pg.wait_for_timeout(400)
    ls=await pg.evaluate("()=>localStorage.getItem('treesh_np_tv')"); ck('accent stored',ls and 'accent' in ls,ls)
    ck('accent pressed', await pg.locator('[data-testid="np-style-tv-accent"]').get_attribute('aria-pressed')=='true')
    await pg.click('[data-testid="np-style-tv-black"]'); await pg.wait_for_timeout(400)
    ls=await pg.evaluate("()=>localStorage.getItem('treesh_np_tv')"); ck('black stored',ls and 'black' in ls,ls)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(700)
    sheet_open=await pg.evaluate("()=>state.npsOpen"); 
    if sheet_open: await pg.evaluate("()=>{ state.npsOpen=false; renderNP(); }"); await pg.wait_for_timeout(500)
    docked=await pg.evaluate(TV); print('docked',docked)
    await pg.mouse.move(700,500); await pg.wait_for_timeout(6500)
    mid=await pg.evaluate(TV); print('6.5s',mid)
    await pg.wait_for_timeout(2500)
    g=await pg.evaluate(TV); print('tv',json.dumps(g))
    await pg.screenshot(path='/app/memory/tests/_t11_tv_black.jpg',quality=40)
    ck('tv classes npi-on+npi-tv','npi-on' in g['cls'] and 'npi-tv' in g['cls'],g['cls'])
    c=g['card']; ck('tv card centred ~189,42 1061x796',c and abs(c[0]-189)<=12 and abs(c[1]-42)<=12 and abs(c[2]-1061)<=15 and abs(c[3]-796)<=15,c)
    ck('tv card horizontally centred',abs(c[0]+c[2]/2-720)<=4,c)
    ck('tv backdrop black opaque',g['bgO']=='1' and 'rgb(0, 0, 0)' in g['bgBg'],g['bgBg'])
    ck('tv sidebar + header faded',g['aside']=='0' and g['header']=='0',(g['aside'],g['header']))
    a=g['art']; ck('tv art centred in card',a and abs(a[0]+a[2]/2-(c[0]+c[2]/2))<=8 and a[1]>c[1],(a,c))
    t=g['title']; ck('tv title below art',t and t[1]>=a[1]+a[3]-5,(t,a))
    # wake by mouse move
    await pg.mouse.move(300,300); await pg.wait_for_timeout(1800)
    w=await pg.evaluate(TV); print('woke',w)
    ck('wake: classes removed','npi-on' not in w['cls'] and 'npi-tv' not in w['cls'],w['cls'])
    ck('wake: card docked left ~268',abs(w['card'][0]-268)<=6,w['card'])
    ck('wake: backdrop faded + chrome back',w['bgO'] in ('0',None) and w['aside']=='1' and w['header']=='1',(w['bgO'],w['aside'],w['header']))
    # accent + click wake swallowed
    await pg.evaluate("()=>localStorage.setItem('treesh_np_tv',JSON.stringify('accent'))")
    raw=await pg.evaluate("()=>LS.get('treesh_np_tv','black')"); print('LS get',raw)
    await pg.wait_for_timeout(9000)
    g=await pg.evaluate(TV); print('accent',g)
    await pg.screenshot(path='/app/memory/tests/_t11_tv_accent.jpg',quality=40)
    ck('accent class + gradient','npi-tv-accent' in g['cls'] and 'radial-gradient' in g['bgBg'],(g['cls'],g['bgBg']))
    # first click swallowed: click on next button position (docked pos unknown during tv) -> click centre of card
    sid=await pg.evaluate("()=>curSong().id")
    await pg.mouse.click(720,450); await pg.wait_for_timeout(1600)
    w=await pg.evaluate(TV); sid2=await pg.evaluate("()=>[curSong().id,state.npOpen]")
    ck('click wakes',('npi-on' not in w['cls']) and abs(w['card'][0]-268)<=6,w)
    ck('first click swallowed (no song change/NP still open)',sid2[0]==sid and sid2[1],sid2)
    # settings page buttons
    await pg.evaluate("()=>{ closeNP(); navigate('settings'); }"); await pg.wait_for_timeout(1200)
    has=await pg.evaluate("()=>{ const t=document.querySelector('[data-testid=settings-np-idle]'); if(!t) { const tabs=[...document.querySelectorAll('[data-testid^=settings-tab]')].map(e=>e.dataset.testid); return {tabs}; } t.scrollIntoView({block:'center'}); return {ok:true, black:!!document.querySelector('[data-testid=settings-tv-black]'), accent:!!document.querySelector('[data-testid=settings-tv-accent]')}; }")
    print('settings',has)
    if not has.get('ok'):
        tab=[x for x in has['tabs'] if 'appear' in x.lower()]
        if tab: await pg.click(f'[data-testid="{tab[0]}"]'); await pg.wait_for_timeout(900)
        has=await pg.evaluate("()=>{ const t=document.querySelector('[data-testid=settings-np-idle]'); if(!t) return {}; t.scrollIntoView({block:'center'}); return {ok:true, black:!!document.querySelector('[data-testid=settings-tv-black]'), accent:!!document.querySelector('[data-testid=settings-tv-accent]')}; }")
        print('settings2',has)
    ck('settings tv buttons present',has.get('black') and has.get('accent'),has)
    if has.get('black'):
        await pg.click('[data-testid="settings-tv-black"]'); await pg.wait_for_timeout(500)
        ck('settings black stored + pressed','black' in (await pg.evaluate("()=>localStorage.getItem('treesh_np_tv')") or '') and await pg.locator('[data-testid="settings-tv-black"]').get_attribute('aria-pressed')=='true')
        await pg.screenshot(path='/app/memory/tests/_t11_tv_settings.jpg',quality=40)
    ck('desk tv no page errors',not errs,errs)
    await ctx.close()
async def phone(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    await ctx.add_init_script(INIT+" if(!sessionStorage.getItem('s2')){sessionStorage.setItem('s2','1'); localStorage.setItem('treesh_np_idle','true');}"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(9000)
    g=await pg.evaluate(TV); print('phone idle',g)
    await pg.screenshot(path='/app/memory/tests/_t11_tv_phone.jpg',quality=40)
    ck('phone idle on, no tv','npi-on' in g['cls'] and 'npi-tv' not in g['cls'],g['cls'])
    a=g['art']; ck('phone art centred',a and abs(a[0]+a[2]/2-195)<=6,a)
    sid=await pg.evaluate("()=>curSong().id"); await pg.touchscreen.tap(195,420); await pg.wait_for_timeout(1200)
    w=await pg.evaluate(TV); ck('phone tap wakes & swallowed','npi-on' not in w['cls'] and await pg.evaluate("()=>curSong().id")==sid and await pg.evaluate("()=>state.npOpen"),w['cls'])
    ck('phone no errors',not errs,errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for f in (desk,phone):
            try: await f(b)
            except Exception as e: ck(f'{f.__name__} crashed',False,str(e)[:300])
        await b.close()
    print('TOTAL',sum(1 for _,x in R if x),'/',len(R))
asyncio.run(main())
