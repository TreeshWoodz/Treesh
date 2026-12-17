import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def run(p,b,mob):
    ctx,pg,errs=await open_ctx(p,b,mob); tag='mob' if mob else 'desk'
    n=await pg.evaluate("albAll().length"); ck(tag+' albums exist %d'%n, n>0)
    await pg.evaluate("albOpen(albAll()[0].key)"); await pg.wait_for_timeout(1500)
    ck(tag+' album page', await pg.locator('[data-testid=album-page]').is_visible())
    ck(tag+' tracks', await pg.locator('[data-testid^=album-track-]').count()>=2)
    await pg.screenshot(path=f'/tmp/alb_{tag}.jpg',type='jpeg',quality=35)
    await pg.locator('[data-testid=album-track-1]').click(); await pg.wait_for_timeout(1200)
    ck(tag+' track plays from album', await pg.evaluate("curSong().id===albAll()[0].songs[1].id"))
    ck(tag+' now playing row', await pg.locator('[data-testid=album-track-1].is-now').count()==1)
    await pg.evaluate("document.querySelector('#albx .albx-pg').scrollTop=600"); await pg.wait_for_timeout(500)
    ck(tag+' sticky bar', await pg.evaluate("document.getElementById('albx').classList.contains('is-stuck')") or await pg.evaluate("document.querySelector('#albx .albx-pg').scrollHeight<document.querySelector('#albx .albx-pg').clientHeight+300"))
    await pg.screenshot(path=f'/tmp/alb2_{tag}.jpg',type='jpeg',quality=35)
    await pg.locator('[data-testid=album-close]').first.click(); await pg.wait_for_timeout(600)
    ck(tag+' album closed', await pg.evaluate("!document.querySelector('#albx.is-in')"))
    await pg.evaluate("openEqualizer()"); await pg.wait_for_timeout(1200)
    ck(tag+' easy presets', await pg.locator('[data-testid=eq-easy-presets] .eqt').count()>=8)
    await pg.locator('[data-testid=eq-preset-bass]').click(); await pg.wait_for_timeout(700)
    ck(tag+' bass applied', await pg.evaluate("state.eq.enabled&&state.eq.preset==='bass'&&state.eq.bands[0]===7"))
    ck(tag+' tile on', await pg.locator('[data-testid=eq-preset-bass].is-on').count()==1)
    tone=await pg.evaluate("eqtTone()"); ck(tag+' tone reflects bass %s'%tone, tone['bass']>3)
    await pg.locator('[data-testid=eq-tone-treble]').fill('6'); await pg.wait_for_timeout(300)
    ck(tag+' treble tone raises highs', await pg.evaluate("state.eq.bands[9]>=5&&state.eq.preset==='custom'"))
    await pg.locator('#eqx-curve').scroll_into_view_if_needed(); await pg.wait_for_timeout(300); bx=await pg.locator('#eqx-curve').bounding_box()
    await pg.mouse.move(bx['x']+bx['width']*5/9,bx['y']+bx['height']/2); await pg.mouse.down(); await pg.mouse.move(bx['x']+bx['width']*5/9,bx['y']+bx['height']*0.1,steps=4); await pg.wait_for_timeout(150)
    await pg.screenshot(path=f'/tmp/eq_{tag}.jpg',type='jpeg',quality=35); await pg.mouse.up()
    ck(tag+' drag curve raises 1k', await pg.evaluate("state.eq.bands[5]>=9"))
    ck(tag+' no errors %s'%errs[:3], not errs); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); await run(p,b,False); await run(p,b,True)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
