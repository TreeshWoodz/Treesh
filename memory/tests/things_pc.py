import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print(('PASS' if c else 'FAIL'),n,i)
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>{ state.gameTab='things'; navigate('game'); }"); await pg.wait_for_timeout(1500)
    c=pg.locator('[data-testid="thing-spotlight-zodiac"]')
    ck(f'{tag} zodiac card in Things',await c.count()==1)
    ck(f'{tag} placed right after Hoop',await pg.evaluate("()=>{ const z=document.querySelector('[data-testid=thing-spotlight-zodiac]'); return !!z&&z.previousElementSibling&&z.previousElementSibling.dataset.testid==='thing-spotlight-hoop'; }"))
    ck(f'{tag} at a glance shows sign',await pg.locator('[data-testid="zodiac-glance"]').count()==1)
    await c.scroll_into_view_if_needed(); await pg.wait_for_timeout(600); await c.screenshot(path=f'/app/memory/tests/_zh_{tag}.jpg',quality=50)
    await pg.locator('[data-testid="game-open-zodiac"]').click(); await pg.wait_for_timeout(1200)
    ck(f'{tag} opens the zodiac modal',await pg.evaluate("()=>!!state.zhOpen&&!!document.getElementById('zh-root')"))
    await pg.evaluate("()=>{ try{ zhClose(); }catch(e){ document.getElementById('zh-root').remove(); state.zhOpen=false; } }"); await pg.wait_for_timeout(500)
    # photocap effects
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=600; c.height=600; const x=c.getContext('2d'); const g=x.createLinearGradient(0,0,600,600); g.addColorStop(0,'#ff2d78'); g.addColorStop(1,'#22d3ee'); x.fillStyle=g; x.fillRect(0,0,600,600); x.fillStyle='#fff'; x.beginPath(); x.arc(300,300,120,0,7); x.fill(); return c.toDataURL('image/png'); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'Test',true,{aspect:1})",src); await pg.wait_for_timeout(1800)
    ck(f'{tag} effects tab present',await pg.locator('#modal2 [data-ps-tool="fx"]').count()==1)
    await pg.locator('#modal2 [data-ps-tool="fx"]').click(); await pg.wait_for_timeout(700)
    ck(f'{tag} looks + effect dials',await pg.locator('[data-testid="ps-fx-looks"] button').count()>=8 and await pg.locator('[data-testid="ps-fx-vignette"]').count()==1)
    ck(f'{tag} adjust tab no longer lists effects',await pg.evaluate("()=>{ psTool('adjust'); return !document.querySelector('[data-testid=ps-adj-vignette]'); }"))
    await pg.evaluate("()=>psTool('fx')"); await pg.wait_for_timeout(400)
    before=await pg.evaluate("()=>{ const c=document.getElementById('cv-canvas'); return c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data.join(',')+'|'+c.getContext('2d').getImageData(4,4,1,1).data.join(','); }")
    await pg.locator('[data-testid="ps-look-disposable"]').click(); await pg.wait_for_timeout(1200)
    after=await pg.evaluate("()=>{ const c=document.getElementById('cv-canvas'); return c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data.join(',')+'|'+c.getContext('2d').getImageData(4,4,1,1).data.join(','); }")
    ck(f'{tag} a look changes the photo',before!=after,[before,after])
    ck(f'{tag} look is marked on',await pg.evaluate("()=>document.querySelector('[data-testid=ps-look-disposable]').classList.contains('on')"))
    await pg.screenshot(path=f'/app/memory/tests/_pc_{tag}.jpg',quality=45)
    await pg.locator('[data-testid="ps-look-clear"]').click(); await pg.wait_for_timeout(500)
    await pg.locator('[data-testid="ps-fx-pixel"]').click(); await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{ psSet('pixel',60); psQueue(); }"); await pg.wait_for_timeout(900)
    ck(f'{tag} pixelate works',await pg.evaluate("()=>{ const c=document.getElementById('cv-canvas'), x=c.getContext('2d'), a=x.getImageData(2,2,1,1).data.join(), b2=x.getImageData(9,9,1,1).data.join(), f=x.getImageData(2,2,1,1).data.join()!==x.getImageData(c.width-3,c.height-3,1,1).data.join(); return a===b2&&f; }"))
    await pg.evaluate("()=>{ psSet('pixel',0); psQueue(); }")
    ck(f'{tag} no errors',not errs,errs[:3])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d')
        await b.close()
    print('RESULT',sum(1 for r in R if r[1]),'pass',sum(1 for r in R if not r[1]),'fail')
asyncio.run(main())
