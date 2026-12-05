import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
    ck('no edit for non-admin',await pg.locator('[data-testid=settings-profile-joined-edit]').count()==0)
    await pg.evaluate("()=>{ window.__calls=[]; stRole=()=>'admin'; sxRpc=async(n,a)=>{ __calls.push([n,a]); return {ok:true}; }; state.sbUser={id:'00000000-0000-0000-0000-000000000001'}; jdxPaintBtns(); }"); await pg.wait_for_timeout(800)
    e=pg.locator('[data-testid=settings-profile-joined-edit]'); ck('admin sees edit',await e.count()==1, await pg.locator('[data-testid=settings-profile-joined]').count())
    if await e.count():
      await e.click(); await pg.wait_for_timeout(500); await pg.locator('[data-testid=jdx-date]').fill('2021-03-14'); await pg.locator('[data-testid=jdx-save]').click(); await pg.wait_for_timeout(1000)
      ck('saved own join date',await pg.evaluate("()=>new Date(state.profile.joined).toISOString().slice(0,10)")=='2021-03-14')
      ck('rpc called with ms',await pg.evaluate("()=>__calls.some(c=>c[0]==='staff_set_joined'&&c[1].joined_ms>0)"))
      ck('profile shows new date',await pg.evaluate("()=>/2021/.test(document.querySelector('[data-testid=settings-profile-joined]').textContent)"), await pg.evaluate("()=>document.querySelector('[data-testid=settings-profile-joined]').textContent"))
      await pg.screenshot(path='/app/memory/tests/_jdx.jpg',quality=40)
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
