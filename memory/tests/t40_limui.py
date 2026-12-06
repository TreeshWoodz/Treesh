# iteration_40: restricted user using real UI buttons (sidebar Studios, header Search, EQ) + admin edit button visible
import asyncio, json, copy
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
from t40_verify import DB, ck, R
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    db=copy.deepcopy(DB); db['mod']['ua1']={'limits':{'keys':['studios','eq','search'],'until':'2126-01-01T00:00:00Z','reason':'TEST_'}}
    ses={"access_token":"tok_ua1","refresh_token":"ref_ua1","user":{"id":"ua1","email":"a@test.com"}}
    for mob in [False,True]:
      ctx=await (b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if mob else b.new_context(viewport={'width':1440,'height':900}))
      await ctx.add_init_script(INIT); await ctx.add_init_script("if(!sessionStorage.getItem('q')){sessionStorage.setItem('q','1');localStorage.setItem('__mock_sb_db',%s);localStorage.setItem('__mock_sb_session',%s);}"%(json.dumps(json.dumps(db)),json.dumps(json.dumps(ses))))
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(7000)
      s='m' if mob else 'd'
      ck(f'{s} limits loaded',await pg.evaluate("()=>!!limCur()"))
      sel='[data-testid=nav-mobile-studios]' if mob else '#app aside [data-testid=nav-studios]'
      l=pg.locator(sel)
      print(s,'studios nav count',await l.count(), await l.first.get_attribute('class') if await l.count() else None)
      if await l.count():
        await l.first.click(); await pg.wait_for_timeout(700)
        ck(f'{s} studios nav tap -> restricted modal, view unchanged',await pg.locator('[data-testid=restricted-modal]').count()==1 and await pg.evaluate("()=>state.view")!='studios',await pg.evaluate("()=>state.view"))
        await pg.locator('[data-testid=restricted-ok]').click(); await pg.wait_for_timeout(500)
      srch=pg.locator('header [data-testid*=search]').first
      print(s,'search btn',await pg.evaluate("()=>[...document.querySelectorAll('header [data-testid*=search]')].map(x=>x.dataset.testid)"))
      if await srch.count():
        await srch.click(); await pg.wait_for_timeout(700)
        ck(f'{s} header search -> restricted',await pg.locator('[data-testid=restricted-modal]').count()==1 and not await pg.evaluate("()=>state.searchOpen"))
        await pg.evaluate("()=>limClose()"); await pg.wait_for_timeout(400)
      await pg.evaluate("()=>navigate('artists')"); await pg.wait_for_timeout(800)
      ck(f'{s} other page works',await pg.evaluate("()=>state.view")=='artists')
      await pg.screenshot(path=f'/app/memory/tests/_t40_limui_{s}.jpg',quality=40)
      ck(f'{s} no errors',not errs,errs[:3]); await ctx.close()
    # admin edit button visible
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT)
    ses2={"access_token":"tok_us1","refresh_token":"ref_us1","user":{"id":"us1","email":"s@test.com"}}
    await ctx.add_init_script("if(!sessionStorage.getItem('q')){sessionStorage.setItem('q','1');localStorage.setItem('__mock_sb_db',%s);localStorage.setItem('__mock_sb_session',%s);}"%(json.dumps(json.dumps(DB)),json.dumps(json.dumps(ses2))))
    pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(6500)
    await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2500)
    e=pg.locator('[data-testid=user-profile-edit]')
    vis=await e.count() and await e.first.is_visible()
    ck('admin sees user-profile-edit button (visible)',vis)
    if vis:
      await e.first.click(); await pg.wait_for_timeout(1000)
      await pg.locator('[data-testid=mod-quick-action-limits]').click(); await pg.wait_for_timeout(1200)
      ck('limits panel via real clicks',await pg.locator('[data-testid=lim-save]').count()==1)
      await pg.screenshot(path='/app/memory/tests/_t40_limadmin.jpg',quality=40)
    await b.close()
  print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
