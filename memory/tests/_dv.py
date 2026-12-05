import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>{ const p=Object.assign({},state.profile); p.space=spNorm({dev:{m:{st:[{k:'emoji',v:'⭐',y:300}]}}}); state.profile=p; openProfile(); }"); await pg.wait_for_timeout(1300)
    print(await pg.evaluate("()=>[...document.querySelectorAll('#pfb .pfb-b')].map(b=>b.dataset.testid)"))
    await pg.evaluate("()=>{ const o=closeProfile; closeProfile=function(){ window.__st=new Error().stack; return o.apply(this,arguments); }; }")
    await pg.locator('[data-testid="profile-view-toggle"]').click(); await pg.wait_for_timeout(900)
    print(await pg.evaluate('()=>window.__st')); print(await pg.evaluate("()=>[state.profileOpen, !!document.getElementById('profile-scroll'), state._dcView, document.getElementById('profile').innerHTML.length]"), errs)
    await pg.screenshot(path='/app/memory/tests/_dv.jpg',quality=45)
    await b.close()
asyncio.run(main())
