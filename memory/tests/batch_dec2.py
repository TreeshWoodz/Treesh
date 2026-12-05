import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    # metadata
    sid=await pg.evaluate("()=>{ const s=SONGS.find(x=>(x.lyrics||[]).length>8)||SONGS[0]; playSong(s); return s.id; }"); await pg.wait_for_timeout(1200)
    await pg.evaluate(f"()=>openMetadata('{sid}')"); await pg.wait_for_timeout(1500)
    ck(f'{tag} details show rich song page content',await pg.locator('[data-testid=metadata-rich]').count()==1 and await pg.locator('[data-testid=meta-song-credits-container]').count()==1 and await pg.locator('[data-testid=meta-song-page-user-stats]').count()==1)
    ck(f'{tag} lyrics + facts + rows',await pg.locator('[data-testid=meta-song-page-lyrics-preview]').count()==1 and await pg.locator('[data-testid=meta-more-from-artist-row], [data-testid=meta-similar-songs-row]').count()>=1)
    t=pg.locator('.pm-meta-scroll [data-act=sgp-ly-more]')
    if await t.count():
      n0=await pg.locator('.pm-meta-scroll .sgp-line').count(); await t.first.click(); await pg.wait_for_timeout(500)
      ck(f'{tag} show all lyrics expands in place',await pg.locator('.pm-meta-scroll .sgp-line').count()>n0 and await pg.locator('[data-testid=metadata-rich]').count()==1)
    await pg.screenshot(path=f'/app/memory/tests/_meta_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=open-song-page]').first.click(); await pg.wait_for_timeout(1500)
    ck(f'{tag} open song page works',await pg.locator('#view [data-testid=song-page-root]').count()==1)
    # weather
    await pg.evaluate("()=>{ navigate('library'); }"); await pg.wait_for_timeout(1000)
    await pg.evaluate("()=>{ const w=wxS(); w.show=WXO.map(o=>o[0]); w.loc=w.loc||{lat:40.71,lon:-74.0,name:'New York'}; w.mode=''; w.err=''; wxFetch(true); }"); await pg.wait_for_timeout(5000)
    has=await pg.locator('[data-testid=mk-widget-weather]').count()
    if has:
      await pg.evaluate("()=>mkRefreshW('weather')"); await pg.wait_for_timeout(600)
      ok=await pg.evaluate("()=>!!(wxS().data&&wxS().data.v2)")
      if ok:
        ck(f'{tag} weather extras render',all([await pg.locator(f'[data-testid={k}]').count()>=1 for k in ['wx-wear','wx-best','wx-rainline','wx-golden','wx-feels','wx-snow']]))
        await pg.locator('[data-testid=wx-extras]').first.scroll_into_view_if_needed(); await pg.screenshot(path=f'/app/memory/tests/_wx_{tag}.jpg',quality=40)
      else: print('SKIP weather data unavailable', await pg.evaluate("()=>wxS().err"))
      await pg.evaluate("()=>{ wxS().mode='opts'; mkRefreshW('weather'); }"); await pg.wait_for_timeout(400)
      ck(f'{tag} new weather toggles listed',await pg.locator('[data-testid=wx-tog-wear], [data-testid=wx-tog-pollut], [data-testid=wx-tog-golden]').count()==3)
      await pg.evaluate("()=>{ wxS().mode=''; mkRefreshW('weather'); }")
    else: print('SKIP no weather widget on home')
    # recent stickers
    await pg.evaluate("()=>LS.set('treesh_ps_recent',[])")
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=300; c.height=300; c.getContext('2d').fillRect(0,0,300,300); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500); await pg.evaluate("()=>psTool('text')"); await pg.wait_for_timeout(500)
    ck(f'{tag} no recent row at first',await pg.locator('[data-testid=ps-recent]').count()==0)
    await pg.locator('[data-testid=ps-text-stickers] [data-ps-emoji]').nth(2).click(); await pg.wait_for_timeout(500)
    await pg.locator('[data-testid=ps-text-stickers] .ps-pack [data-ps-pack]').first.click(); await pg.wait_for_timeout(500)
    ck(f'{tag} recent row shows 2 newest first',await pg.locator('[data-testid=ps-recent] .psr-it').count()==2 and await pg.locator('[data-testid=ps-recent-0][data-ps-pack]').count()==1)
    n=await pg.evaluate("()=>_cv.layers.length"); await pg.locator('[data-testid=ps-recent-1]').click(); await pg.wait_for_timeout(500)
    ck(f'{tag} tapping recent adds it',await pg.evaluate("()=>_cv.layers.length")==n+1)
    await pg.evaluate("()=>psTool('adjust')"); await pg.wait_for_timeout(300); await pg.evaluate("()=>psTool('text')"); await pg.wait_for_timeout(400)
    ck(f'{tag} recent row persists',await pg.locator('[data-testid=ps-recent] .psr-it').count()==2)
    await pg.screenshot(path=f'/app/memory/tests/_psr_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=ps-recent-clear]').click(); await pg.wait_for_timeout(300)
    ck(f'{tag} clear empties',await pg.locator('[data-testid=ps-recent]').count()==0)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'m',{'width':390,'height':844},True); await run(b,'d',{'width':1440,'height':900},False)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
