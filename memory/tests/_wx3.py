import asyncio, json
import datetime as _dt
import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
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
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**',wx_route); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("""()=>{ const w=wxS(); w.loc={name:'Atlanta',lat:33.75,lon:-84.39,auto:false}; w.data=null; w.err=''; w.show=WXO.map(o=>o[0]); const P=mkPage('library'); if(!P.widgets.some(x=>x.type==='weather')) P.widgets.push({id:'wtest',type:'weather'}); mkSave(); navigate('library'); }""")
    await pg.wait_for_timeout(3500)
    print(await pg.evaluate("()=>{ const w=document.querySelector('[data-testid=mk-widget-weather]'); const o=[]; let e=w.querySelector('[data-testid=wx-extras]'); while(e&&e!==w.parentElement){ const c=getComputedStyle(e); o.push([e.className.slice(0,40),e.dataset.testid||'',e.clientHeight,e.scrollHeight,c.overflowY,c.maxHeight,c.height]); e=e.parentElement; } return o; }"))
    ck(f'{tag} weather extras render',all([await pg.locator(f'[data-testid={k}]').count()>=1 for k in ['wx-wear','wx-best','wx-rainline','wx-golden','wx-feels','wx-snow']]), await pg.evaluate("()=>[wxS().err, !!(wxS().data&&wxS().data.v2)]"))
    e=pg.locator('[data-testid=wx-extras]')
    if await e.count(): await e.first.scroll_into_view_if_needed(); await pg.wait_for_timeout(400); await pg.screenshot(path=f'/app/memory/tests/_wx_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=wx-options]').first.click(); await pg.wait_for_timeout(400)
    ck(f'{tag} new toggles listed',await pg.locator('[data-testid=wx-tog-wear], [data-testid=wx-tog-pollut], [data-testid=wx-tog-golden], [data-testid=wx-tog-best]').count()==4)
    await pg.locator('[data-testid=wx-tog-wear]').click(); await pg.locator('[data-testid=wx-opts-done]').click(); await pg.wait_for_timeout(400)
    ck(f'{tag} toggling hides what to wear',await pg.locator('[data-testid=wx-wear]').count()==0)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'m',{'width':390,'height':844},True); await run(b,'d',{'width':1440,'height':900},False)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
