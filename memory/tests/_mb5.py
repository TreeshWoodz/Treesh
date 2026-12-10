import asyncio,json
from _t43h import async_playwright, EXE, open_ctx, measure
IMG="https://picsum.photos/seed/a/800/600"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate(f"state.profileBanner='{IMG}'; state.profile.avatar='{IMG}'; openProfile()"); await pg.wait_for_timeout(2000)
    await pg.evaluate("document.querySelector('[data-testid=hero-edit-profile]').click()"); await pg.wait_for_timeout(1500)
    await pg.locator('[data-testid=profile-banner-studio]').click(); await pg.wait_for_timeout(1500)
    print(json.dumps(await measure(pg))[:900])
    print(await pg.evaluate("""(()=>{const m=document.getElementById('modal2');const bd=m.firstElementChild;const p=m.querySelector('.pm-panel');const cs=e=>e?[e.className.slice(0,120),getComputedStyle(e).backgroundColor,getComputedStyle(e).zIndex,getComputedStyle(e).opacity,getComputedStyle(e).position]:null;return [cs(m),cs(bd),cs(p),cs(document.getElementById('profile')),cs(document.getElementById('modal'))]})()"""))
    await pg.locator('[data-testid=banner-pos-close]').click(); await pg.wait_for_timeout(900)
    await pg.locator('[data-testid=profile-avatar-edit]').click(); await pg.wait_for_timeout(1800)
    await pg.screenshot(path='/tmp/e3.jpg',type='jpeg',quality=35)
    print(errs[:6]); await b.close()
asyncio.run(main())
