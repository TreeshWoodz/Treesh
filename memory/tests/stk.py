import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ const P=mkPage('library'); if(!P.widgets.some(x=>x.type==='note')) P.widgets.push({id:'wnote1',type:'note',text:'Board note',color:'pink'}); mkSave(); navigate('library'); }"); await pg.wait_for_timeout(1200)
    w=pg.locator('[data-testid=mk-widget-note]').first; ck(f'{tag} note widget present',await w.count()==1)
    await w.scroll_into_view_if_needed()
    if mob:
      bb=await w.bounding_box(); x,y=bb['x']+bb['width']/2,bb['y']+bb['height']/2; await pg.touchscreen.tap(x,y); await pg.wait_for_timeout(100); await pg.touchscreen.tap(x,y)
    else: await w.dblclick()
    await pg.wait_for_timeout(700)
    ck(f'{tag} double click/tap opens board',await pg.locator('[data-testid=sticky-board]').count()==1)
    ck(f'{tag} widget note listed + selected',await pg.locator('.stkm-tile.is-on').count()==1 and (await pg.locator('#stkm-text').input_value())=='Board note')
    await pg.locator('[data-testid=sticky-new]').click(); await pg.wait_for_timeout(300); await pg.locator('#stkm-text').fill('First'); 
    await pg.locator('[data-testid=sticky-new]').click(); await pg.wait_for_timeout(300); await pg.locator('#stkm-text').fill('Second'); await pg.locator('[data-testid=sticky-color-blue]').click(); await pg.wait_for_timeout(200)
    ck(f'{tag} multiple notes',await pg.evaluate("()=>STK.list.length")==2)
    await pg.locator('[data-testid=sticky-board-close]').click(); await pg.wait_for_timeout(500)
    ck(f'{tag} both stuck on screen',await pg.locator('#stk-layer .stk').count()==2)
    n=pg.locator('#stk-layer .stk').nth(1); b0=await n.bounding_box(); await pg.mouse.move(b0['x']+b0['width']/2,b0['y']+b0['height']/2); await pg.mouse.down(); await pg.mouse.move(b0['x']+b0['width']/2-80,b0['y']+b0['height']/2+120,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
    b1=await n.bounding_box(); ck(f'{tag} drag moves note anywhere',abs(b1['y']-b0['y']-120)<14 and abs(b1['x']-b0['x']+80)<14,[b0,b1])
    rs=pg.locator('#stk-layer .stk').nth(1).locator('.stk-rs'); rb=await rs.bounding_box(); await pg.mouse.move(rb['x']+rb['width']/2,rb['y']+rb['height']/2); await pg.mouse.down(); await pg.mouse.move(rb['x']+60,rb['y']+40,steps=5); await pg.mouse.up(); await pg.wait_for_timeout(300)
    b2=await n.bounding_box(); ck(f'{tag} resize',b2['width']>b1['width']+30,[b1,b2])
    await pg.reload(); await pg.wait_for_timeout(4000)
    ck(f'{tag} notes persist after reload',await pg.locator('#stk-layer .stk').count()==2)
    await pg.evaluate("()=>navigate('artists')"); await pg.wait_for_timeout(900)
    ck(f'{tag} page-only notes hide on other pages',await pg.locator('#stk-layer .stk').count()==0)
    await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(900)
    print('dbg', await pg.evaluate("()=>{ const e=document.querySelector('#stk-layer .stk'); if(!e) return 'none'; const r=e.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),h&&(h.id||String(h.className.baseVal??h.className).slice(0,50)), getComputedStyle(document.getElementById('stk-layer')).display, document.documentElement.className.slice(0,120)]; }"))
    print('mut', await pg.evaluate("()=>new Promise(r=>{ let n=0; const mo=new MutationObserver(m=>n+=m.length); mo.observe(document.getElementById('stk-layer'),{childList:true,subtree:true,attributes:true}); setTimeout(()=>{ mo.disconnect(); r(n); },1500); })"))
    s=pg.locator('#stk-layer .stk').first; await s.dblclick(timeout=5000); await pg.wait_for_timeout(600)
    ck(f'{tag} double click floating note opens board on it',await pg.locator('[data-testid=sticky-board]').count()==1)
    await pg.screenshot(path=f'/app/memory/tests/_stk_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=sticky-delete]').click(); await pg.wait_for_timeout(300)
    ck(f'{tag} delete',await pg.evaluate("()=>STK.list.length")==1)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
