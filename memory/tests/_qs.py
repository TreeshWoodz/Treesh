import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    await ctx.add_init_script(INIT); await ctx.add_init_script("localStorage.removeItem('__mock_sb_session')"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ LS.set('treesh_quick_accts',[{email:'jay@treesh.app',name:'Jay',user:'jay',av:''},{email:'mo@x.com',name:'Mo',user:'mo',av:''},{email:'a@b.c',name:'A',user:'aa',av:''},{email:'z@z.z',name:'Z',user:'zz',av:''}]); sbAuthOpen('signin'); }"); await pg.wait_for_timeout(900)
    ok(await pg.locator('[data-testid=quick-signin]').count()==1,'quick sign in shown')
    ok(not await pg.locator('#sb-email').is_visible() and not await pg.locator('[data-testid=sb-auth-tab-signin]').is_visible(),'picker covers the popup')
    ok(await pg.evaluate("()=>{const r=document.querySelector('.qsx-row'); return r.scrollWidth>r.clientWidth}"),'scrolls sideways')
    ok(await pg.locator('[data-testid^=quick-signin-][data-qs=pick]').count()==3,'max 3 accounts')
    await pg.screenshot(path='/tmp/qs1.png')
    await pg.locator('[data-testid=quick-signin-jay]').click(); await pg.wait_for_timeout(500)
    ok(await pg.evaluate("()=>document.getElementById('sb-email').value")=='jay@treesh.app','email filled')
    ok(await pg.evaluate("()=>!document.getElementById('sb-email').offsetParent"),'email field hidden')
    ok(await pg.locator('[data-testid=quick-signin-selected]').is_visible(),'selected account hero')
    ok(await pg.locator('#sb-pw').count()==1,'password field present')
    await pg.screenshot(path='/tmp/qs2.png')
    await pg.locator('[data-testid=quick-signin-not-you]').click(); await pg.wait_for_timeout(400)
    ok(await pg.locator('[data-testid=quick-signin]').count()==1,'not you goes back')
    await pg.locator('[data-testid=quick-signin-other]').click(); await pg.wait_for_timeout(400)
    ok(await pg.evaluate("()=>!!document.getElementById('sb-email').offsetParent && document.getElementById('sb-email').value===''"),'use another account')
    await pg.locator('[data-testid=quick-signin-saved]').click(); await pg.wait_for_timeout(400)
    await pg.locator('[data-testid=quick-signin-forget-mo]').click(); await pg.wait_for_timeout(400)
    ok(await pg.locator('[data-testid=quick-signin-mo]').count()==0,'forget account')
    ok(await pg.evaluate("()=>SB_KEEP.includes('treesh_quick_accts')"),'survives sign out')
    await pg.evaluate("()=>afxShow('in')"); await pg.wait_for_timeout(900)
    ok(await pg.locator('[data-testid=auth-transition-logo]').count()==1,'logo in curtain')
    ok(await pg.locator('[data-testid=auth-transition] [data-lucide=sparkles], [data-testid=auth-transition] svg.lucide-sparkles').count()==0,'no star icon')
    await pg.screenshot(path='/tmp/qs0.png')
    ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
