import asyncio
from _t43h import async_playwright, EXE, open_ctx
IMG="https://picsum.photos/seed/a/800/600"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate(f"state.profileBanner='{IMG}'; state.profile.avatar='{IMG}'; openProfile()"); await pg.wait_for_timeout(2000)
    await pg.evaluate("bnOpen(state.profileBanner,false)"); await pg.wait_for_timeout(1800)
    await pg.screenshot(path='/tmp/bn.jpg',type='jpeg',quality=40)
    await pg.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))"); await pg.wait_for_timeout(900)
    await pg.evaluate("pfAvatarEdit()"); await pg.wait_for_timeout(1800)
    await pg.screenshot(path='/tmp/av.jpg',type='jpeg',quality=40)
    print(errs[:6]); await b.close()
asyncio.run(main())
