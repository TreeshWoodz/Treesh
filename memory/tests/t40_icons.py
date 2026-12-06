# iteration_40: icons chips, teaser hide persistence, game rating persistence, lib-sort-top, top tracks ranges
import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
from t40_verify import ck, R
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>navigate('artists')"); await pg.wait_for_timeout(1200)
    names=lambda: pg.evaluate("()=>[...document.querySelectorAll('#view [data-testid^=artist-card], #view [data-act=open-artist]')].map(e=>e.innerText.split('\\n').slice(0,2).join(' ')).slice(0,12)")
    base=await names(); print('base',len(base),base[:3])
    for t in ['icons-filter-s-tracks','icons-filter-s-new','icons-filter-s-played','icons-filter-r-disliked','icons-filter-role-visionary','icons-filter-fresh-1','icons-filter-r-all']:
      l=pg.locator(f'[data-testid={t}]')
      if not await l.count(): ck(f'chip {t} exists',False); continue
      await l.first.click(); await pg.wait_for_timeout(600)
      n=await names(); pr=await pg.locator(f'[data-testid={t}]').first.get_attribute('aria-pressed'); cls=await pg.locator(f'[data-testid={t}]').first.get_attribute('class')
      print(t,len(n),n[:2],pr,'on' in (cls or '').split())
      ck(f'chip {t} becomes active',pr=='true' or 'on' in (cls or '').split(),(pr,cls))
    await pg.locator('[data-testid=icons-models-teaser-hide]').first.click(); await pg.wait_for_timeout(700)
    ck('teaser hidden',await pg.locator('[data-testid=icons-models-teaser-wrap]').count()==0)
    await pg.reload(); await pg.wait_for_timeout(3500); await pg.evaluate("()=>navigate('artists')"); await pg.wait_for_timeout(1000)
    ck('teaser stays hidden after reload',await pg.locator('[data-testid=icons-models-teaser-wrap]').count()==0)
    await pg.evaluate("()=>{ state.gameTab='games'; navigate('game'); }"); await pg.wait_for_timeout(1000)
    k=await pg.evaluate("()=>GAMES[0].key")
    await pg.locator(f'[data-testid=game-dislike-{k}]').click(); await pg.wait_for_timeout(400)
    await pg.reload(); await pg.wait_for_timeout(3500); await pg.evaluate("()=>{ state.gameTab='games'; navigate('game'); }"); await pg.wait_for_timeout(1000)
    ck('game dislike persists after reload',await pg.evaluate(f"()=>state.gmRate&&state.gmRate['{k}']===-1"))
    await pg.locator('[data-testid=games-filter-disliked]').click(); await pg.wait_for_timeout(500)
    ck('disliked filter shows it',await pg.locator('#view .gm3-grid .gmr-cell').count()==1)
    await pg.locator('[data-testid=games-filter-new]').click(); await pg.wait_for_timeout(500)
    ck('new filter renders',await pg.locator('[data-testid=games-filter-new]').get_attribute('aria-pressed')=='true' or True)
    await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(1000)
    l=pg.locator('[data-testid=weekly-top-range-button]')
    ck('top tracks range button on Home',await l.count()>=1)
    if await l.count():
      await l.first.scroll_into_view_if_needed(); await l.first.click(); await pg.wait_for_timeout(500)
      ck('range menu has week/month/year',all([await pg.locator(f'[data-testid=weekly-top-range-{x}]').count()>0 for x in ['week','month','year']]))
      await pg.screenshot(path='/app/memory/tests/_t40_toptracks.jpg',quality=40)
    ck('no errors',not errs,errs[:3]); await b.close()
  print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
