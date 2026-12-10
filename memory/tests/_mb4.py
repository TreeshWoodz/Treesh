import asyncio
from _t43h import async_playwright, EXE, open_ctx
IMG="https://picsum.photos/seed/a/800/600"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate(f"state.profileBanner='{IMG}'; state.profile.avatar='{IMG}'; openProfile()"); await pg.wait_for_timeout(2000)
    await pg.evaluate("document.querySelector('[data-testid=hero-edit-profile]').click()")
    await pg.screenshot(path='/tmp/e1.jpg',type='jpeg',quality=35)
    for t in ['profile-banner-edit','profile-avatar-edit','profile-banner-studio']:
      print(t, await pg.evaluate(f"(()=>{{const e=document.querySelector('[data-testid={t}]');if(!e)return null;const r=e.getBoundingClientRect();return [r.top|0,r.height|0,e.tagName,e.dataset.act||'']}})()"))
    await pg.locator('[data-testid=profile-banner-edit]').click(); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/e2.jpg',type='jpeg',quality=35)
    print(errs[:6]); await b.close()
asyncio.run(main())
