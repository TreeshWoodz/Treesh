import json, datetime as _dt
import asyncio, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
exec(open('_wx2.py').read().split('R=[0,0]')[0].split('from t11_queue import EXE, URL, INIT')[1], globals())
ALL = len(sys.argv) > 1 and sys.argv[1] == 'all'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**',wx_route)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("""(all)=>{ const w=wxS(); w.loc={name:'Atlanta',lat:33.75,lon:-84.39,auto:false}; w.data=null; w.err=''; if(all) LS.set('treesh_wx_show',WXO.map(o=>o[0])); const P=mkPage('library'); P.widgets=(P.widgets||[]).filter(x=>x.type!=='weather'); P.widgets.unshift({id:'wtest',type:'weather'}); mkSave(); navigate('library'); }""", ALL); await pg.wait_for_timeout(3500)
    info=await pg.evaluate("""()=>{ const w=document.querySelector('[data-testid=mk-widget-weather]'); let blk=w.closest('[data-mk-id]')||w.parentElement.parentElement; return [blk.className, blk.getAttribute('data-mk-id'), w.getBoundingClientRect().width, w.getBoundingClientRect().height]; }""")
    print(info)
    bid=info[1]
    await pg.evaluate("""(id)=>{ const P=mkPage('library'); (P.blocks[id]=P.blocks[id]||{}).w='full'; mkSave(); renderView(); }""", bid); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>document.querySelector('[data-testid=mk-widget-weather]').scrollIntoView({block:'start'})"); await pg.wait_for_timeout(500)
    print(await pg.evaluate("()=>{ const r=document.querySelector('[data-testid=mk-widget-weather]').getBoundingClientRect(); return [r.width,r.height]; }"))
    await pg.screenshot(path='/tmp/wxwide.png'); await pg.evaluate("()=>window.scrollBy(0,700)"); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/wxwide2.png')
    print('errs',errs[:3])
    await b.close()
asyncio.run(main())
