import asyncio
from _mad import *
Q="(()=>{const s=document.querySelector('.gf-shell').getBoundingClientRect(),f=document.getElementById('gf-frame').getBoundingClientRect(),h=document.querySelector('.gf-head').getBoundingClientRect();return {shell:[s.x,s.y,s.width,s.height],headToFrame:f.y-h.bottom,bottomGap:s.bottom-f.bottom,style:document.querySelector('.gf-shell').getAttribute('style')}})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(1440,900),(390,844)]:
      c,g=await app(b,w,h,Repo(),role='user'); await g.evaluate("state.gameFrame={key:'chainz',name:'C',url:'privacy.html',min:false};renderGameFrame();syncScrollLock()"); await g.wait_for_timeout(1500)
      await g.evaluate("gameFrameToggleMin()"); await g.wait_for_timeout(600)
      for z in ['left','bottom','top'] if w>1000 else ['bottom','top']:
        await g.evaluate("z=>gfwSnapTo(z)",z); await g.wait_for_timeout(500); print(w,'snap',z,await g.evaluate(Q))
      await g.evaluate("gameFrameToggleMin()"); await g.wait_for_timeout(600); print(w,'max again',await g.evaluate(Q))
      await g.evaluate("renderGameFrame()"); await g.wait_for_timeout(600); print(w,'rerender',await g.evaluate(Q)); await g.evaluate("gameFrameToggleMin()"); await g.wait_for_timeout(500)
      await g.evaluate("gfwSnapTo('max')"); await g.wait_for_timeout(600); print(w,'snap max',await g.evaluate(Q))
      await c.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
