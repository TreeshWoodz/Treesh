import asyncio, sys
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
    await pg.evaluate("()=>{ openProfile(); spEdOpen('themes'); }"); await pg.wait_for_timeout(1200)
    ok(await pg.locator('[data-testid=editor-minimize]').count()==1,'minimize button')
    r0=await pg.evaluate("()=>document.getElementById('sp-ed').getBoundingClientRect().toJSON()")
    await pg.screenshot(path=f'/tmp/se_{s}0.png')
    hb=await pg.locator('#sp-ed .sp-ed-head').bounding_box()
    await pg.mouse.move(hb['x']+60,hb['y']+20); await pg.mouse.down(); await pg.mouse.move(hb['x']-200 if not MOB else hb['x']+60,hb['y']+(20 if not MOB else 300),steps=8); await pg.mouse.up(); await pg.wait_for_timeout(600)
    r1=await pg.evaluate("()=>document.getElementById('sp-ed').getBoundingClientRect().toJSON()")
    ok(abs(r1['x']-r0['x'])>50 or abs(r1['y']-r0['y'])>50,f'dragged {r0["x"]},{r0["y"]} -> {r1["x"]},{r1["y"]}')
    ok(await pg.locator('[data-testid=editor-reset-position]').count()==1,'put-back button shows after moving')
    await pg.locator('[data-testid=editor-minimize]').click(); await pg.wait_for_timeout(700)
    r2=await pg.evaluate("()=>document.getElementById('sp-ed').getBoundingClientRect().toJSON()")
    ok(r2['height']<r1['height']-100,f'minimized height {r1["height"]} -> {r2["height"]}')
    await pg.screenshot(path=f'/tmp/se_{s}1.png')
    sc=await pg.evaluate("()=>{ const s=document.getElementById('profile-scroll'); s.scrollTop=99999; return [s.scrollHeight, s.clientHeight, s.scrollTop]; }")
    print('scroll',sc)
    await pg.evaluate("()=>document.querySelector('[data-testid=editor-close]').click()"); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>spEdOpen('themes')"); await pg.wait_for_timeout(800)
    r3=await pg.evaluate("()=>[document.getElementById('sp-ed').getBoundingClientRect().toJSON(), document.getElementById('sp-ed').classList.contains('is-min')]")
    ok(abs(r3[0]['x']-r0['x'])<2 and abs(r3[0]['y']-r0['y'])<2 and not r3[1],'reopens at its default spot')
    await pg.evaluate("()=>{ spEdClose(); closeProfile(true); state.iconsTab='artists'; navigate('artists'); }"); await pg.wait_for_timeout(900)
    has=await pg.locator('[data-testid=icons-models-teaser-hide]').count()
    if has:
      await pg.locator('[data-testid=icons-models-teaser-hide]').click(); await pg.wait_for_timeout(700)
      ok(await pg.locator('[data-testid=icons-models-teaser]').count()==0,'models teaser hidden')
    else: print('no teaser (models live)')
    await pg.evaluate("()=>afxShow('out')"); await pg.wait_for_timeout(900)
    ok(await pg.locator('[data-testid=auth-transition]').count()==1,'sign-out curtain')
    await pg.screenshot(path=f'/tmp/se_{s}2.png')
    ok(not errs,'no errors '+str(errs[:3]))
    print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
