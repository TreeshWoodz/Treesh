import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[]

import datetime as _dt
def wx_fixture():
    now=_dt.datetime.now().replace(minute=0,second=0,microsecond=0)
    hrs=[(now+_dt.timedelta(hours=i)).strftime('%Y-%m-%dT%H:00') for i in range(-2,170)]
    days=[(now+_dt.timedelta(days=i)).strftime('%Y-%m-%d') for i in range(7)]
    d0=now.strftime('%Y-%m-%d')
    return {"timezone":"America/New_York","current":{"time":now.strftime('%Y-%m-%dT%H:00'),"temperature_2m":68,"apparent_temperature":66,"relative_humidity_2m":55,"dew_point_2m":51,"weather_code":2,"is_day":1,"wind_speed_10m":9,"wind_gusts_10m":21,"wind_direction_10m":225,"pressure_msl":1015,"cloud_cover":40,"visibility":24000,"precipitation":0,"uv_index":5.2},
      "hourly":{"time":hrs,"temperature_2m":[60+(i%12) for i in range(len(hrs))],"weather_code":[[0,2,3,61][i%4] for i in range(len(hrs))],"precipitation_probability":[(i*7)%90 for i in range(len(hrs))],"is_day":[1 if 6<=((now.hour+i-2)%24)<=18 else 0 for i in range(len(hrs))]},
      "daily":{"time":days,"weather_code":[0,2,3,61,63,95,1],"temperature_2m_max":[72,70,66,63,61,75,78],"temperature_2m_min":[55,52,50,49,47,58,60],"sunrise":[d+'T07:30' for d in days],"sunset":[d+'T17:40' for d in days],"uv_index_max":[6,5,3,2,2,7,8],"precipitation_probability_max":[10,20,60,80,90,40,5],"precipitation_sum":[0,0.02,0.3,0.6,0.9,0.2,0],"wind_speed_10m_max":[12,10,15,18,20,14,9],"daylight_duration":[36600]*7}}
async def wx_route(route):
    await route.fulfill(status=200,content_type='application/json',body=json.dumps(wx_fixture()))
def ck(n,c,i=''):
    R.append((n,bool(c))); print(('PASS' if c else 'FAIL'),n,i)
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**',wx_route); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(5000)
    # home merge
    await pg.evaluate("()=>{ navigate('library'); }"); await pg.wait_for_timeout(1500)
    ck(f'{tag} old welcome container gone',await pg.evaluate("()=>![...document.querySelectorAll('#view section')].some(s=>/Welcome to the/.test(s.textContent)&&s.dataset.testid!=='whats-new')"))
    ck(f'{tag} welcome inside whats new',await pg.locator('[data-testid="whats-new"] [data-testid="home-welcome"]').count()==1)
    ck(f'{tag} no shuffle/upload in whats new',await pg.evaluate("()=>!document.querySelector('[data-testid=whats-new] [data-act=shuffle-all], [data-testid=whats-new] [data-act=add-music-open]')"))
    ck(f'{tag} shuffle inline with All Music',await pg.evaluate("()=>{ const b=document.querySelector('[data-testid=all-music-shuffle]'); return !!b&&/All Music/.test(b.parentElement.textContent); }"))
    await pg.screenshot(path=f'/app/memory/tests/_x_{tag}_home.jpg',quality=45)
    if not mob:
        info=await pg.evaluate("()=>{ const s=[...document.querySelectorAll('#wn-track .wn-slide')]; return s.map(x=>{ const d=x.querySelector('.wnj'); return d?[d.querySelector('[data-testid^=wn-cat-]').textContent.trim(), x.querySelectorAll('.wnj-row').length]:null; }); }")
        ck(f'{tag} desktop slides have side tracks',any(i and i[1]>0 for i in info),info)
        ck(f'{tag} artists not new say Established',all(i[0] in ('New Music','New Artist','Established','Rediscover') for i in info if i))
        k=await pg.evaluate("()=>{ const s=[...document.querySelectorAll('#wn-track .wn-slide')]; return s.findIndex(x=>x.querySelector('.wnj-side')&&x.querySelector('[data-testid^=wn-cat-]').textContent.trim()!=='New Music'); }")
        if k>=0:
            await pg.evaluate(f"()=>goWN({k})"); await pg.wait_for_timeout(1200); await pg.screenshot(path=f'/app/memory/tests/_x_{tag}_wnart.jpg',quality=45)
        await pg.evaluate("()=>goWN(0)"); await pg.wait_for_timeout(1200); await pg.screenshot(path=f'/app/memory/tests/_x_{tag}_wnsong.jpg',quality=45)
        ok=await pg.evaluate("()=>{ const r=document.querySelector('#wn-track .wn-slide.wn-active .wnj-row')||document.querySelector('#wn-track .wn-slide .wnj-row'); if(!r) return 'none'; r.click(); return r.dataset.id; }")
        await pg.wait_for_timeout(1200); ck(f'{tag} side track plays',await pg.evaluate("()=>curSong()&&curSong().id")==ok,ok)
        await pg.evaluate("()=>{ try{ closeNP&&state.npOpen&&closeNP(); }catch(e){} }"); await pg.wait_for_timeout(600)
    # profile top bar
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1400)
    n=await pg.evaluate("()=>document.querySelectorAll('#pfb .pfb-b').length")
    ck(f'{tag} profile buttons in top bar',n==4,n)
    ck(f'{tag} floating buttons hidden',await pg.evaluate("()=>[...document.querySelectorAll('#profile .pf-close,#profile [data-testid=hero-edit-profile],#profile [data-testid=hero-preview-profile]')].every(b=>!b.offsetWidth)"))
    print(await pg.evaluate("()=>[...document.querySelectorAll('#pfb .pfb-b')].map(b=>b.dataset.testid)"))
    rep=await pg.evaluate("()=>document.getElementById('pfb').classList.contains('rep')")
    ck(f'{tag} replace on mobile / append on desktop',rep==mob,rep)
    await pg.screenshot(path=f'/app/memory/tests/_x_{tag}_pf.jpg',quality=45)
    await pg.locator('[data-testid="topbar-profile-fullscreen-toggle"]').click(); await pg.wait_for_timeout(900)
    ck(f'{tag} fullscreen via top bar',await pg.evaluate("()=>!!document.querySelector('#profile-panel.is-max, #profile .is-max, html.pfx-full')"))
    await pg.screenshot(path=f'/app/memory/tests/_x_{tag}_pffull.jpg',quality=45)
    print(await pg.evaluate("()=>{ const e=document.getElementById('pfb'); return e?[e.className,[...e.querySelectorAll('.pfb-b')].map(b=>[b.dataset.testid,getComputedStyle(b).opacity]), document.elementFromPoint(40,45).className]:'none' }"))
    await pg.locator('[data-testid="topbar-profile-close-button"]').click(); await pg.wait_for_timeout(900)
    ck(f'{tag} close via top bar',await pg.evaluate("()=>!state.profileOpen&&!document.getElementById('pfb')"))
    # weather
    await pg.evaluate("""()=>{ const w=wxS(); w.loc={name:'Atlanta',lat:33.75,lon:-84.39,auto:false}; w.data=null; w.err=''; const P=mkPage('library'); if(!P.widgets.some(x=>x.type==='weather')) P.widgets.push({id:'wtest',type:'weather'}); mkSave(); navigate('library'); }""")
    await pg.wait_for_timeout(6000)
    st=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=mk-widget-weather]'); return e?[!!e.querySelector('[data-testid=wx-hourly]'),!!e.querySelector('[data-testid=wx-tiles]'),!!e.querySelector('[data-testid=wx-sun]'),!!e.querySelector('[data-testid=wx-forecast]'),(wxS().err||'')]:null; }")
    ck(f'{tag} weather shows rich info',st and all(st[:4]),st)
    el=pg.locator('[data-testid="mk-widget-weather"]').first
    if await el.count():
        await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(500); await el.screenshot(path=f'/app/memory/tests/_x_{tag}_wx.jpg',quality=50)
        await pg.locator('[data-testid="wx-options"]').first.click(); await pg.wait_for_timeout(500)
        ck(f'{tag} weather options open',await pg.locator('[data-testid="wx-tog-hourly"]').count()==1)
        await el.screenshot(path=f'/app/memory/tests/_x_{tag}_wxo.jpg',quality=50)
        await pg.locator('[data-testid="wx-tog-hourly"]').click(); await pg.locator('[data-testid="wx-opts-done"]').click(); await pg.wait_for_timeout(500)
        ck(f'{tag} toggling hides hourly',await pg.evaluate("()=>!document.querySelector('[data-testid=wx-hourly]')&&!!document.querySelector('[data-testid=wx-tiles]')"))
    ck(f'{tag} no errors',not errs,errs[:3])
    await ctx.close()
async def stars(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT+";localStorage.setItem('treesh_stars',JSON.stringify({points:5,lastDaily:'2020-01-01',streak:0,log:[]}));"); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(8000)
    ck('daily not shown before 15s',await pg.evaluate("()=>state.stars.lastDaily==='2020-01-01'"),await pg.evaluate("()=>state.stars.lastDaily"))
    await pg.wait_for_timeout(8500)
    ck('daily shown after 15s',await pg.evaluate("()=>state.stars.lastDaily!=='2020-01-01'"))
    ck('daily is in the bar',await pg.evaluate("()=>!!document.querySelector('.nnr-open [data-testid=nav-notif-card], #nav-notif .nav-notif-card')"))
    await pg.screenshot(path='/app/memory/tests/_x_star.jpg',quality=45)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await stars(b)
        await b.close()
    print('RESULT',sum(1 for r in R if r[1]),'pass',sum(1 for r in R if not r[1]),'fail')
asyncio.run(main())
