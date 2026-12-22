import asyncio
from _t43h import async_playwright, EXE, open_ctx
S="""(()=>{const v=document.getElementById('view');const o=[...document.querySelectorAll('.gmv *')].filter(e=>{const r=e.getBoundingClientRect(),c=document.querySelector('.gmv-card').getBoundingClientRect();return r.width&&(r.right>c.right+2||r.left<c.left-2)&&!e.closest('.gmp-more,.gmp-ban')}).map(e=>e.className).slice(0,5);return [location.hash,state.view,state.param,v.innerText.trim().length,!!document.querySelector('.gmv'),document.documentElement.scrollWidth>innerWidth,o,scrollY]})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate; w=pg.wait_for_timeout; print('mob' if mob else 'desk')
      await ev("navigate('game')"); await w(800); await ev("openGameInfo('frea')"); await w(900); print('open',await ev(S))
      await pg.reload(); await w(5500); print('reload',await ev(S))
      await pg.go_back(); await w(900); print('back',await ev(S)); await pg.go_forward(); await w(900); print('fwd',await ev(S))
      for h in ['#/game/frea','#/gamepage/nects']:
        await ev("h=>{location.hash=h}",h); await w(1000); print(h,await ev(S))
      await ev("openGameInfo('sonoku')"); await w(900); print('long',await ev(S)); await ev("scrollTo(0,9999)"); await w(400); await pg.screenshot(path=f"/tmp/gl_{'m' if mob else 'd'}.jpg",type='jpeg',quality=40)
      print(await ev("(()=>{const m=document.querySelector('.gmp-more');const r=m&&m.getBoundingClientRect();return [r&&[r.x|0,r.width|0,m.scrollWidth],document.querySelector('.gmp-body').getBoundingClientRect().width|0]})()"))
      await ev("openGameFrame('frea')"); await w(500); await pg.go_back(); await w(800); print('back from play',await ev("[!!state.gameFrame,state.view,document.getElementById('view').innerText.length]"),errs[:3]); await ctx.close()
    await b.close()
asyncio.run(main())
