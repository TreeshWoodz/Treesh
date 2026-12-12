import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w in (1280,1440,1920):
      ctx,pg,errs=await open_ctx(p,b,False); await pg.set_viewport_size({'width':w,'height':900}); await pg.evaluate("navigate('settings')"); await pg.wait_for_timeout(1500)
      r=await pg.evaluate("""(()=>{const b=document.querySelector('[data-testid=settings-tabs]'),br=b.getBoundingClientRect(),bs=[...b.querySelectorAll('button')].filter(x=>x.offsetWidth);return [br.left|0,br.right|0,Math.min(...bs.map(x=>x.getBoundingClientRect().left))|0,Math.max(...bs.map(x=>x.getBoundingClientRect().right))|0]})()""")
      ck(f'tabs fit {w} {r}', r[2]>=r[0]-1 and r[3]<=r[1]+1)
      if w==1440:
        await pg.screenshot(path='/tmp/st.jpg',type='jpeg',quality=30,clip={'x':0,'y':0,'width':1440,'height':300})
        pb=pg.locator('[data-testid=sidebar-profile-button]')
        await pb.dblclick(); await pg.wait_for_timeout(1500)
        ck('dbl opens tabs', await pg.locator('[data-testid=pft-panel]').count()==1)
        ck('dbl does not leave profile open', not await pg.evaluate("!!state.profileOpen"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        bx=await pb.bounding_box(); await pg.mouse.move(bx['x']+bx['width']/2,bx['y']+bx['height']/2); await pg.mouse.down(); await pg.wait_for_timeout(3300); await pg.mouse.up(); await pg.wait_for_timeout(800)
        ck('hold opens tabs', await pg.locator('[data-testid=pft-panel]').count()==1)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
        await pb.dblclick(); await pg.wait_for_timeout(1200)
        ck('dbl after hold opens tabs', await pg.locator('[data-testid=pft-panel]').count()==1)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1000)
        await pb.click(); await pg.wait_for_timeout(1500)
        ck('single click opens profile', await pg.evaluate("!!state.profileOpen"))
      ck('no errors %s'%errs[:2], not errs); await ctx.close()
    ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("localStorage.setItem('treesh_replay_preview','force'); rpOpen()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("rpGo(RP.L.length-1,1)"); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const g=document.querySelector('[data-testid=replay-slide-gift]');const h=g&&g.querySelector('h1,h2,h3');const hb=[...document.querySelectorAll('#rp-root button, .rp button')].filter(b=>b.offsetWidth&&b.getBoundingClientRect().top<120&&!g.contains(b)).map(b=>b.getBoundingClientRect().bottom);return [h&&h.getBoundingClientRect().top|0, Math.max(0,...hb)|0]})()""")
    ck(f'gift heading clears header {r}', r[0]>=r[1])
    await pg.screenshot(path='/tmp/rg.jpg',type='jpeg',quality=30)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
