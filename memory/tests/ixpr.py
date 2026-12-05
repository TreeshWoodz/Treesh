import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>navigate('instrum')"); await pg.wait_for_timeout(2000); await pg.get_by_text('New project').first.click(); await pg.wait_for_timeout(1500)
    ck(f'{tag} presets hidden by default',(await pg.locator('[data-testid=ix-presets-tray]').bounding_box())['height']<3,(await pg.locator('[data-testid=ix-presets-tray]').bounding_box()))
    ck(f'{tag} presets live in toolbar',await pg.locator('[data-testid=ix-transport] [data-testid=instrum-presets]').count()==1)
    await pg.locator('[data-testid=ix-presets-toggle]').click(); await pg.wait_for_timeout(600)
    ck(f'{tag} button shows presets',(await pg.locator('[data-testid=instrum-presets]').bounding_box())['height']>20)
    await pg.screenshot(path=f'/app/memory/tests/_ixpr_{tag}.jpg',quality=40)
    first=pg.locator('[data-testid=instrum-presets] [data-act=i-preset]').first; pid=await first.get_attribute('data-id'); await first.click(); await pg.wait_for_timeout(800)
    ck(f'{tag} preset applies, tray stays open',await pg.evaluate("()=>state.instrum.activePreset")==pid and await pg.locator('[data-testid=ix-transport].ixpr-open').count()==1)
    await pg.locator('[data-testid=ix-presets-toggle]').click(); await pg.wait_for_timeout(600)
    ck(f'{tag} button hides presets',await pg.locator('[data-testid=ix-transport].ixpr-open').count()==0)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'m',{'width':390,'height':844},True); await run(b,'d',{'width':1440,'height':900},False)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
