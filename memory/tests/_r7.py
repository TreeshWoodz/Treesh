import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def run(p,b,mob):
    ctx,pg,errs=await open_ctx(p,b,mob); tag='mob' if mob else 'desk'
    if not mob: await pg.set_viewport_size({'width':1440,'height':900})
    key=await pg.evaluate("albAll()[0].key"); await pg.evaluate(f"albOpen({key!r})"); await pg.wait_for_timeout(1500)
    w=await pg.evaluate("document.querySelector('.albv [data-testid=album-artist] span.clamp-1').getBoundingClientRect().width"); ck(tag+' artist name width %d'%w, w>60)
    await pg.locator('.albv [data-testid=album-track-0]').click(); await pg.wait_for_timeout(1200)
    ck(tag+' eq over cover', await pg.evaluate("(()=>{const e=document.querySelector('.albv .albr.is-now .albr-eq'), c=document.querySelector('.albv .albr.is-now .albr-c'); if(!e||!c) return false; const a=e.getBoundingClientRect(), b=c.getBoundingClientRect(); return a.left>=b.left-2&&a.right<=b.right+2})()"))
    await pg.locator('[data-testid=album-filter]').fill('zzzz'); await pg.wait_for_timeout(300)
    ck(tag+' filter empty', await pg.locator('[data-testid=album-filter-empty]').count()==1)
    await pg.locator('[data-testid=album-filter]').fill(''); await pg.locator('[data-testid=album-sort-az]').click(); await pg.wait_for_timeout(300)
    ck(tag+' details', await pg.locator('[data-testid=album-details]').count()==1)
    await pg.screenshot(path=f'/tmp/r7alb_{tag}.jpg',type='jpeg',quality=30,full_page=False)
    gk=await pg.evaluate("Object.values(GAME_BY_KEY).find(g=>g&&!g.soon).key"); await pg.evaluate(f"openGameInfo('{gk}')"); await pg.wait_for_timeout(1500)
    ck(tag+' game page in shell', await pg.evaluate("state.view==='gamepage'&&!!document.querySelector('#view [data-testid=game-page] [data-testid=game-banner]')"))
    await pg.screenshot(path=f'/tmp/r7gm_{tag}.jpg',type='jpeg',quality=30)
    await pg.locator('[data-testid=game-page-back]').click(); await pg.wait_for_timeout(800)
    ck(tag+' game back', await pg.evaluate("state.view!=='gamepage'"))
    ck(tag+' no errors %s'%errs[:3], not errs); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); await run(p,b,False); await run(p,b,True)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
