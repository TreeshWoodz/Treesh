import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await ctx.route('**/hoop*',lambda r: r.fulfill(body='<html><body style="background:#123">game</body></html>',content_type='text/html'))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ const g=GAMES[0]; openGameFrame(g.key||g); }"); await pg.wait_for_timeout(1500)
    if not await pg.locator('[data-testid=game-frame]').count(): print('could not open'); return
    await pg.locator('[data-testid=game-frame-min]').click(); await pg.wait_for_timeout(700)
    vis=await pg.evaluate("()=>[...document.querySelectorAll('#game-frame .gf-head > a, #game-frame .gf-head > button')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.dataset.testid)")
    ck(f'{tag} minimized bar shows only maximize + menu',vis==['game-frame-min','game-frame-menu'],vis)
    print('hit', await pg.evaluate("()=>{ const b=document.querySelector('[data-testid=game-frame-menu]').getBoundingClientRect(); const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2); return [Math.round(b.left),Math.round(b.top),Math.round(b.width),e&&(e.id||String(e.className.baseVal||e.className).slice(0,60)), e&&e.closest('[data-testid]')&&e.closest('[data-testid]').dataset.testid]; }"))
    await pg.locator('[data-testid=game-frame-menu]').click(timeout=5000); await pg.wait_for_timeout(400)
    ck(f'{tag} menu has the other options',await pg.locator('[data-testid=gfw-mi-reload]').count()==1 and await pg.locator('[data-testid=gfw-mi-close]').count()==1)
    await pg.mouse.click(5,5) if not mob else await pg.touchscreen.tap(200,300); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{ const s=document.querySelector('#game-frame .gf-shell'); s.style.left='80px'; s.style.top='200px'; s.style.width='240px'; }"); await pg.wait_for_timeout(400)
    sh=pg.locator('#game-frame .gf-shell'); b0=await sh.bounding_box()
    hd=pg.locator('[data-testid=game-frame-resize-se]'); hb=await hd.bounding_box(); x,y=hb['x']+hb['width']/2,hb['y']+hb['height']/2
    await pg.mouse.move(x,y); await pg.mouse.down(); await pg.mouse.move(x+60,y+50,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
    b1=await sh.bounding_box(); ck(f'{tag} drag edge resizes',b1['width']>b0['width']+40 and b1['height']>b0['height']+30,[b0,b1])
    if not mob:
      t=await pg.locator('#game-frame .gf-head').bounding_box(); await pg.mouse.move(t['x']+60,t['y']+t['height']/2); await pg.mouse.down(); await pg.mouse.move(900,400,steps=5); await pg.mouse.move(1436,400,steps=8); await pg.wait_for_timeout(200)
      ck(f'{tag} snap preview shows',await pg.locator('#gfw-snap.on').count()==1)
      await pg.mouse.up(); await pg.wait_for_timeout(600); b2=await sh.bounding_box()
      ck(f'{tag} snaps to right half',abs(b2['x']+b2['width']-1432)<6 and abs(b2['width']-(1440-24)/2)<8 and b2['height']>800,b2)
      await pg.screenshot(path='/app/memory/tests/_gfw_d.jpg',quality=40)
    else:
      await pg.evaluate("()=>gfwSnapTo('top')"); await pg.wait_for_timeout(500); b2=await sh.bounding_box(); ck(f'{tag} snaps to top half',b2['y']<12 and b2['width']>360,b2); await pg.screenshot(path='/app/memory/tests/_gfw_m.jpg',quality=40)
    await pg.locator('[data-testid=game-frame-min]').click(); await pg.wait_for_timeout(600); b3=await sh.bounding_box()
    ck(f'{tag} maximize fills the screen',b3['width']>=vp['width']-30,b3)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
