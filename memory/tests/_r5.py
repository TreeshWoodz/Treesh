import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def run(p,b,mob):
    ctx,pg,errs=await open_ctx(p,b,mob); tag='mob' if mob else 'desk'
    if not mob: await pg.set_viewport_size({'width':1440,'height':900})
    key=await pg.evaluate("albAll()[0].key"); await pg.evaluate(f"albOpen({key!r})"); await pg.wait_for_timeout(1500)
    ck(tag+' album in app view', await pg.evaluate("state.view==='album'&&!!document.querySelector('#view [data-testid=album-page]')"))
    ck(tag+' nav visible', await pg.evaluate("(()=>{const e=document.querySelector(innerWidth<1024?'#mobile-nav':'#app > aside'); return !!e&&e.offsetWidth>0&&getComputedStyle(e).visibility!=='hidden'})()"))
    await pg.screenshot(path=f'/tmp/r5alb_{tag}.jpg',type='jpeg',quality=30)
    await pg.locator('[data-testid=album-track-0]').click(); await pg.wait_for_timeout(1000)
    ck(tag+' album track plays', await pg.evaluate("curSong().id===albAll()[0].songs[0].id"))
    await pg.locator('[data-testid=album-close]').click(); await pg.wait_for_timeout(1000)
    ck(tag+' back leaves album', await pg.evaluate("state.view!=='album'"))
    sid=await pg.evaluate("SONGS[3].id")
    await pg.evaluate(f"puOpen('https://treesh.app/?song={sid}')"); await pg.wait_for_timeout(1500)
    ck(tag+' notif song link plays', await pg.evaluate(f"curSong().id==='{sid}'&&state.npOpen"))
    await pg.evaluate("closeNP()"); await pg.wait_for_timeout(500)
    aid=await pg.evaluate("Object.keys(ARTIST_BY_ID)[0]")
    await pg.evaluate(f"puOpen('/#/artist/{aid}')"); await pg.wait_for_timeout(1000)
    ck(tag+' notif artist link', await pg.evaluate(f"state.view==='artist'&&state.param==='{aid}'"))
    await pg.evaluate("state.settingsTab='audio'; navigate('settings')"); await pg.wait_for_timeout(1500)
    ck(tag+' perf in player & sound', await pg.evaluate("!!document.querySelector('[data-testid=settings-panel-audio] [data-testid=settings-perf]')"))
    ck(tag+' clean in player & sound', await pg.evaluate("!!document.querySelector('[data-testid=settings-panel-audio] [data-testid=settings-clean-lyrics]')"))
    ck(tag+' colour controls', await pg.locator('[data-testid=settings-pps-colors]').count()==1)
    await pg.evaluate("document.querySelector('[data-testid=settings-pps-ovText-facc15]').click()"); await pg.wait_for_timeout(400)
    ck(tag+' text override applied', await pg.evaluate("document.documentElement.classList.contains('pps-ovtext')&&perfOpts().ovText==='#facc15'"))
    await pg.evaluate("document.querySelector('[data-testid=settings-pps-ovText-auto]').click()"); await pg.wait_for_timeout(300)
    ck(tag+' text auto', await pg.evaluate("!document.documentElement.classList.contains('pps-ovtext')"))
    ck(tag+' no errors %s'%errs[:3], not errs); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); await run(p,b,False); await run(p,b,True)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
