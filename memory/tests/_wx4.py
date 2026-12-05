import datetime as _dt
import json
import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
exec(open('_wx2.py').read().split('R=[0,0]')[0].split('from t11_queue import EXE, URL, INIT')[1], globals())
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**',wx_route)
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("""()=>{ localStorage.removeItem('treesh_wx_show'); const w=wxS(); w.loc={name:'Atlanta',lat:33.75,lon:-84.39,auto:false}; w.data=null; w.err=''; delete w.show; const P=mkPage('library'); if(!P.widgets.some(x=>x.type==='weather')) P.widgets.push({id:'wtest',type:'weather'}); mkSave(); navigate('library'); }"""); await pg.wait_for_timeout(3500)
    print('defaults off', await pg.evaluate("()=>['wear','best','rainline','golden','feels','snow','pollut'].map(k=>wxiOn(k))"), await pg.locator('[data-testid=wx-extras]').count())
    print('scroll', await pg.evaluate("()=>{ const w=document.querySelector('[data-testid=mk-widget-weather]'); w.style.height='260px'; const a=w.scrollHeight>w.clientHeight; w.scrollTop=200; return [a, w.scrollTop, getComputedStyle(w).overflowY]; }"))
    await b.close()
asyncio.run(main())
