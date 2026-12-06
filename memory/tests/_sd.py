import asyncio, sys, time
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
MOB = len(sys.argv) > 1 and sys.argv[1] == 'm'
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500); s='m' if MOB else 'd'
    await pg.evaluate("()=>{ state.gameTab='games'; navigate('game'); }"); await pg.wait_for_timeout(1000)
    ok(await pg.locator('[data-testid=games-filters]').count()==1,'games filter bar')
    k=await pg.evaluate("()=>GAMES[1].key")
    await pg.locator(f'[data-testid=game-like-{k}]').click(); await pg.wait_for_timeout(500)
    ok(await pg.evaluate(f"()=>state.gmRate['{k}']===1"),'like a game')
    await pg.locator('[data-testid=games-filter-liked]').click(); await pg.wait_for_timeout(500)
    ok(await pg.locator('#view .gm3-grid .gmr-cell').count()==1,'liked filter shows 1')
    await pg.screenshot(path=f'/tmp/sd_{s}1.png')
    await pg.locator('[data-testid=games-filter-disliked]').click(); await pg.wait_for_timeout(400)
    ok(await pg.locator('[data-testid=game-filter-empty]').count()>=1,'disliked empty state')
    await pg.locator('[data-testid=games-filter-all]').click(); await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{ state.gameTab='things'; renderView(); }"); await pg.wait_for_timeout(700)
    ok(await pg.locator('[data-testid=things-filters]').count()==1,'things filter bar')
    tk=await pg.evaluate("()=>THINGS[0].key")
    await pg.locator(f'[data-testid=game-dislike-{tk}]').click(); await pg.wait_for_timeout(400)
    await pg.locator('[data-testid=things-filter-liked]').click(); await pg.wait_for_timeout(400)
    ok(await pg.locator(f'[data-testid=thing-spotlight-{tk}]').is_hidden(),'disliked thing hidden under Liked')
    await pg.locator('[data-testid=things-filter-all]').click(); await pg.wait_for_timeout(300)
    # library top songs
    await pg.evaluate("()=>{ const ids=SONGS.slice(0,40).map(s=>s.id); const t=Date.now(); state.playLog=(state.playLog||[]).concat([{id:ids[30],ts:t-1000},{id:ids[30],ts:t-2000},{id:ids[30],ts:t-3000},{id:ids[31],ts:t-20*864e5},{id:ids[32],ts:t-100*864e5}]); state.playCounts=Object.assign(state.playCounts||{},{[ids[30]]:50}); state.libSort='default'; state.genre='all'; state.query=''; navigate('library'); }"); await pg.wait_for_timeout(1000)
    ok(await pg.locator('[data-testid=lib-sort-top]').count()==1,'Top songs pill')
    await pg.locator('[data-testid=lib-sort-top]').click(); await pg.wait_for_timeout(800)
    ok(await pg.evaluate("()=>state.contextList[0]&&state.contextList[0].id===SONGS[30].id"),'Top songs ranks the most played first')
    await pg.evaluate("()=>{ state.libSort='default'; renderView(); }"); await pg.wait_for_timeout(500)
    # weekly range
    ok(await pg.locator('[data-testid=weekly-top-range-button]').count()==1,'range dropdown')
    w=await pg.locator('[data-testid^=weekly-top-]:not([data-testid*=range]):not([data-testid=weekly-top-strip]):not([data-testid=weekly-top-section])').count()
    await pg.locator('[data-testid=weekly-top-range-button]').click(); await pg.wait_for_timeout(400)
    ok(await pg.locator('[data-testid=weekly-top-range-menu]').count()==1,'menu opens')
    await pg.screenshot(path=f'/tmp/sd_{s}2.png')
    await pg.locator('[data-testid=weekly-top-range-year]').click(); await pg.wait_for_timeout(500)
    y=await pg.locator('[data-testid=weekly-top-strip] > button').count()
    await pg.evaluate("()=>{ state.wkRange='week'; renderView(); }"); await pg.wait_for_timeout(400)
    wk=await pg.locator('[data-testid=weekly-top-strip] > button').count()
    ok(y>wk,f'year shows more tracks than week ({y} vs {wk})')
    # icons
    await pg.evaluate("()=>{ state.iconsTab='artists'; navigate('artists'); }"); await pg.wait_for_timeout(900)
    ok(await pg.locator('[data-testid=icons-filters-a]').count()==1,'icons filters')
    n0=await pg.locator('[data-testid=icons-artist-grid] > *').count()
    await pg.locator('[data-testid=icons-filter-s-za]').click(); await pg.wait_for_timeout(500)
    first=await pg.evaluate("()=>document.querySelector('[data-testid=icons-artist-grid] > *').dataset.id")
    ok(await pg.evaluate("(f)=>{ const L=ARTISTS.slice().sort((a,b)=>b.name.toLowerCase().localeCompare(a.name.toLowerCase())); return L[0].id===f; }", first),'Z-A sort')
    await pg.evaluate("()=>{ apfSet('a:'+ARTISTS[0].id,1); renderView(); }"); await pg.wait_for_timeout(300)
    await pg.locator('[data-testid=icons-filter-r-liked]').click(); await pg.wait_for_timeout(500)
    ok(await pg.locator('[data-testid=icons-artist-grid] > *').count()==1,'liked artists filter')
    await pg.screenshot(path=f'/tmp/sd_{s}3.png')
    await pg.locator('[data-testid=icons-filter-r-all]').click(); await pg.wait_for_timeout(300)
    ok(await pg.locator('[data-testid=icons-artist-grid] > *').count()==n0,'everyone restores')
    ok(not errs,'no errors '+str(errs[:3]))
    print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
