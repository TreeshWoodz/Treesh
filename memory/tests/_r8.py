import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS.find(s=>(s.lyrics||[]).filter(l=>l.text&&!l.secOnly).length>6),SONGS); state.npOpen=true; state.showLyrics=true; renderNP()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("state.lyricSelect=true; state.lyricSel=[]; refreshLyricsRegion()"); await pg.wait_for_timeout(600)
    ck('bar shown', await pg.locator('[data-testid=lyric-select-bar]').count()>=1)
    ids=await pg.evaluate("[...document.querySelectorAll('[data-act=lyric-toggle-sel]')].slice(0,3).map(b=>b.dataset.i)")
    for i in ids[:2]: await pg.locator(f'[data-testid=lyric-sel-{i}]').click(); await pg.wait_for_timeout(200)
    ck('count 2', (await pg.locator('[data-testid=lyric-sel-count]').first.text_content()).strip()=='2')
    await pg.locator('[data-testid=lyric-select-favorite]').first.click(); await pg.wait_for_timeout(400)
    ck('favorited', await pg.evaluate(f"isFavLyric(curSong().id,{ids[0]})&&isFavLyric(curSong().id,{ids[1]})"))
    await pg.screenshot(path='/tmp/lsb.jpg',type='jpeg',quality=30)
    await pg.locator('[data-testid=lyric-select-favorite]').first.click(); await pg.wait_for_timeout(300)
    ck('unfavorited', await pg.evaluate(f"!isFavLyric(curSong().id,{ids[0]})"))
    await pg.screenshot(path='/tmp/lsb2.jpg',type='jpeg',quality=30); await pg.locator('[data-testid=lyric-select-all]').first.click(timeout=5000); await pg.wait_for_timeout(400)
    ck('select all', await pg.evaluate("state.lyricSel.length>5"))
    await pg.locator('[data-testid=lyrics-select-cancel]').first.click(); await pg.wait_for_timeout(400)
    ck('done exits', await pg.evaluate("!state.lyricSelect"))
    await pg.evaluate("try{lytSet&&lytSet('note')}catch(e){}; LS.set('treesh_lyt',{}); "); 
    ck('no errors %s'%errs[:3], not errs)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
