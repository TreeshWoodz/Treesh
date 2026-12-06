import asyncio, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ok(c,m):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
MOB=len(sys.argv)>1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500); s='m' if MOB else 'd'
    await pg.evaluate("()=>{ openProfile(); setTimeout(()=>spEdOpen('themes'),400); }"); await pg.wait_for_timeout(2200)
    ok(await pg.evaluate("()=>document.documentElement.classList.contains('spk-on')"),'studio mode on')
    ok(await pg.locator('#spk-dock [data-testid=editor-save-profile-style-button]').count()==1,'save floats in dock')
    ok(await pg.locator('#sp-ed [data-testid=editor-save-profile-style-button]').count()==0,'save not inside tray')
    ok(await pg.evaluate("()=>!!state.pfMax"),'profile goes full screen')
    r=await pg.evaluate("()=>{ const a=document.getElementById('sp-ed').getBoundingClientRect(), d=document.getElementById('spk-dock').getBoundingClientRect(); return [Math.round(a.bottom), Math.round(d.top), Math.round((a.left+a.right)/2), Math.round((d.left+d.right)/2), innerWidth]; }")
    ok(r[0]<=r[1] and abs(r[2]-r[4]/2)<4 and abs(r[3]-r[4]/2)<4,'tray sits centered above the save dock '+str(r))
    await pg.screenshot(path=f'/tmp/spk_{s}1.png')
    if MOB:
      ok(await pg.evaluate("()=>getComputedStyle(document.getElementById('mobile-nav')).opacity")=='0','bottom bar tucked away')
      await pg.locator('#pfb [data-act=pfb-menu]').click(); await pg.wait_for_timeout(500)
      ok(await pg.locator('[data-testid=studio-menu-tab-bg]').count()==1,'sections in top bar menu')
      await pg.screenshot(path=f'/tmp/spk_{s}2.png')
      await pg.locator('[data-testid=studio-menu-tab-bg]').click(); await pg.wait_for_timeout(700)
    else:
      ok(await pg.locator('[data-testid=studio-tabs]').count()==1,'floating section pill')
      await pg.locator('[data-testid=studio-tab-bg]').click(); await pg.wait_for_timeout(700)
    ok(await pg.evaluate("()=>_spEd&&_spEd.tab")=='bg','switch section')
    if MOB: ok(await pg.locator('[data-testid=studio-current-tab]').inner_text()=='Background','top bar shows section')
    await pg.screenshot(path=f'/tmp/spk_{s}3.png')
    await pg.locator('[data-testid=studio-close]').click(); await pg.wait_for_timeout(900)
    ok(await pg.evaluate("()=>!document.documentElement.classList.contains('spk-on') && !document.getElementById('spk-dock') && !document.getElementById('spk-tabs')"),'closing clears the studio')
    ok(await pg.evaluate("()=>!state.pfMax"),'profile back to normal size')
    ok(not errs,'no errors '+str(errs[:2])); print('RESULT',R[0],'pass',R[1],'fail'); await b.close()
asyncio.run(main())
