# iteration_40: misc visuals - profile max + mobile nav, things tab, profile modal overlap, restricted modal, people search, auth curtain
import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
from t40_verify import SEED, ck, R
SB='http://localhost:3000/_sbtest.html'
NAV="()=>{ const n=document.getElementById('mobile-nav'); const r=n.getBoundingClientRect(), cs=getComputedStyle(n); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {top:Math.round(r.top),op:cs.opacity,hit:!!(h&&n.contains(h))}; }"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); await ctx.add_init_script(SEED)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(SB); await pg.wait_for_timeout(6500)
    await pg.evaluate("()=>sxOpenProfile('bobby')"); await pg.wait_for_timeout(2500)
    acts=await pg.evaluate("()=>[...document.querySelectorAll('#sx-root [data-act]')].map(x=>x.dataset.act+'|'+(x.dataset.testid||'')).filter(x=>/max|full|expand|size/i.test(x))")
    print('sx acts',acts, await pg.evaluate("()=>{ const s=document.querySelector('#sx-root .sx-panel'); return s&&s.className; }"))
    if acts:
      a=acts[0].split('|')
      sel=f'[data-testid="{a[1]}"]' if a[1] else f'#sx-root [data-act="{a[0]}"]'
      await pg.evaluate('(s)=>document.querySelector(s).click()',sel); await pg.wait_for_timeout(1200)
      cls=await pg.evaluate("()=>document.querySelector('#sx-root .sx-panel').className")
      v=await pg.evaluate(NAV); print('after max',cls,v)
      if 'is-max' in cls: ck('other person profile maximized hides mobile nav',float(v['op'])<0.1 or v['top']>=844 or not v['hit'],v)
    await pg.evaluate("()=>{ const c=document.querySelector('#sx-root [data-testid=sx-close], #sx-root [data-act=sx-close]'); if(c) c.click(); }"); await pg.wait_for_timeout(800)
    # own profile
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(2000)
    v=await pg.evaluate(NAV); ck('own profile (not max) mobile nav visible',v['hit'] and float(v['op'])>0.5,v)
    acts=await pg.evaluate("()=>[...document.querySelectorAll('#profile-panel [data-act]')].map(x=>x.dataset.act+'|'+(x.dataset.testid||'')).filter(x=>/max|full|expand|size/i.test(x))")
    print('pf acts',acts, await pg.evaluate("()=>document.getElementById('profile-panel').className"))
    if acts:
      a=acts[0].split('|'); sel=f'[data-testid="{a[1]}"]' if a[1] else f'#profile-panel [data-act="{a[0]}"]'
      await pg.evaluate('(s)=>document.querySelector(s).click()',sel); await pg.wait_for_timeout(1200)
      cls=await pg.evaluate("()=>document.getElementById('profile-panel').className"); v=await pg.evaluate(NAV); print('pf after',cls,v)
      if 'is-max' in cls: ck('own profile maximized hides mobile nav',not v['hit'],v)
    await pg.screenshot(path='/app/memory/tests/_t40_pfmax_m.jpg',quality=40)
    # Things tab
    await pg.evaluate("()=>{ closeProfile(); state.gameTab='things'; navigate('game'); }"); await pg.wait_for_timeout(1500)
    t=await pg.evaluate("()=>document.getElementById('view').innerText")
    ck('Things tab shows Stars by Treesh card, no Treesh Mystic','Stars' in t and 'Mystic' not in t,t[:300])
    # auth curtain
    await pg.evaluate("()=>afxShow('out')"); await pg.wait_for_timeout(500)
    ck('auth-transition curtain visible',await pg.locator('[data-testid=auth-transition]').is_visible())
    await pg.screenshot(path='/app/memory/tests/_t40_afx_m.jpg',quality=40)
    await pg.evaluate("()=>{ const a=document.getElementById('afx'); a&&a.remove(); document.documentElement.classList.remove('afx-on'); }")
    # people search
    await pg.evaluate("()=>openSearch()"); await pg.wait_for_timeout(1000)
    tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid]')].map(x=>x.dataset.testid).filter(t=>/search.*(tab|users)|users-tab/i.test(t)).slice(0,8)"); print('search tabs',tabs)
    ut=[x for x in tabs if 'user' in x or 'people' in x]
    if ut: await pg.locator(f'[data-testid="{ut[0]}"]').first.click(force=True); await pg.wait_for_timeout(800)
    ck('users-search-tips on empty',await pg.locator('[data-testid=users-search-tips]').count()==1)
    await pg.screenshot(path='/app/memory/tests/_t40_search_m.jpg',quality=40)
    ck('no page errors',not errs,errs[:3]); await b.close()
  print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
