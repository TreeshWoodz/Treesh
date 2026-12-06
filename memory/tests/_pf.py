import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
MOB = len(sys.argv) > 1 and sys.argv[1] == 'm'
SP={"dev":{"m":{"st":[{"k":"emoji","v":"✨","x":20,"y":10,"s":60},{"k":"text","v":"HELLO","x":70,"y":40,"s":40}],"html":"<b>my code box</b>"},"d":{"st":[{"k":"emoji","v":"💖","x":30,"y":12,"s":70},{"k":"text","v":"Welcome","x":60,"y":30,"s":48},{"k":"shape","v":"star","x":80,"y":60,"s":60}],"html":"<div style='padding:20px;background:#222'>my code box</div>"}}}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    s='m' if MOB else 'd'
    await pg.evaluate("(sp)=>{ state.profile=Object.assign(state.profile||{}, {nickname:'Tree', space:sp}); LS.set('treesh_profile',state.profile); openProfile(); }", SP); await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'/tmp/pf_{s}1.png')
    eb=await pg.evaluate("()=>[...document.querySelectorAll('#profile [data-act]')].map(x=>x.dataset.act+':'+(x.dataset.testid||'')).filter(x=>/edit|space|theme|set/i.test(x)).slice(0,20)")
    print(eb)
    await pg.evaluate("()=>{ state.settingsEditProfile=true; state._pfDraft=null; pfRerender(); }"); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'/tmp/pf_{s}2.png')
    print('modal', await pg.locator('[data-testid=profile-settings-modal]').count(), await pg.locator('#pfe #set-nick').count(), await pg.locator('#profile-panel #set-nick').count())
    await pg.fill('#set-nick','Tree2'); await pg.wait_for_timeout(200)
    await pg.locator('#pfe [data-testid=settings-save-profile-button]').click(); await pg.wait_for_timeout(1200)
    print('saved', await pg.evaluate("()=>[state.profile.nickname, !!document.querySelector('#pfe.is-in'), state.settingsEditProfile]"))
    await pg.evaluate("()=>{ state.settingsEditProfile=true; pfRerender(); }"); await pg.wait_for_timeout(800)
    await pg.locator('[data-testid=profile-settings-theme]').click(); await pg.wait_for_timeout(1200)
    print('theme', await pg.evaluate("()=>[!!document.getElementById('sp-ed'), !!document.querySelector('#pfe.is-in')]"))
    await pg.evaluate("()=>{ _spEd.tab='decor'; spEdPaint(true); }"); await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'/tmp/pf_{s}3.png')
    n0=await pg.locator('[data-testid^=decor-item-remove-]').count()
    await pg.locator('[data-testid=decor-item-remove-0]').click(); await pg.wait_for_timeout(500)
    print('remove', n0, await pg.locator('[data-testid^=decor-item-remove-]').count())
    print('errs',[e for e in errs if 'sessionStorage' not in e][:4]); await b.close()
asyncio.run(main())
