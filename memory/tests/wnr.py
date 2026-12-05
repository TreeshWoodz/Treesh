import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ rpAvail=()=>true; navigate('library'); }"); await pg.wait_for_timeout(1500)
    ck(f'{tag} replay is a Whats New slide',await pg.locator('[data-testid=whats-new-replay]').count()==1)
    ck(f'{tag} old banner gone',await pg.locator('[data-testid=replay-open-home]').count()==0)
    await pg.evaluate("()=>{ const d=document.querySelector('[data-testid=whats-new-dot-0]'); d&&d.click(); }"); await pg.wait_for_timeout(1800)
    await pg.screenshot(path=f'/app/memory/tests/_wnr_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=whats-new-replay-open]').click(); await pg.wait_for_timeout(1500)
    ck(f'{tag} tapping it opens THE REPLAY',await pg.evaluate("()=>RP.open===true"))
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
