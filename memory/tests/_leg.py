import asyncio
from _t43h import async_playwright, EXE, open_ctx
R=[]
def ck(n,c,x=''): R.append(bool(c)); print('PASS' if c else 'FAIL',n,x)
BAD="/privacy policy|terms of use|help center/i"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate; w=pg.wait_for_timeout
      keys=await ev("Object.values(GAME_BY_KEY).filter(g=>!g.soon&&!g.doc).map(g=>g.key)"); bad=[]
      for k in keys:
        await ev("k=>openGameInfo(k)",k); await w(250)
        if await ev("()=>"+BAD+".test(document.querySelector('[data-testid=game-page]').innerText)"): bad.append(k)
      ck('no legal pages on any game page',not bad,[len(keys),bad]); print(await ev("[...document.querySelectorAll('.gmp-m b')].map(e=>e.textContent)")); await pg.locator('.gmp-more').scroll_into_view_if_needed(); await w(400); await pg.screenshot(path=f"/tmp/leg_{'m' if mob else 'd'}.jpg",type='jpeg',quality=45)
      for t in ['games','things']:
        await ev("t=>{state.gameTab=t;navigate('game');renderView()}",t); await w(500); ck('list '+t,not await ev("()=>"+BAD+".test(document.getElementById('view').innerText)"))
      await ev("goSettingSection('system','[data-testid=\"settings-about\"]')"); await w(900)
      for t,k in [('link-privacy','legal-privacy'),('link-terms','legal-terms'),('about-help-center-open','help-center')]:
        await pg.locator(f'[data-testid={t}]').click(); await w(900); ck(t+' still opens', await ev("k=>state.gameFrame&&state.gameFrame.key===k&&!!document.getElementById('gf-frame')",k)); await ev("closeGameFrame()"); await w(500)
      ck('not counted as games', await ev("(()=>{const g=rpY().games||{},a=LS.get('treesh_arcade_plays',{})||{};return !Object.keys({...g,...a}).some(k=>(GAME_BY_KEY[k]||{}).doc)})()"))
      ck('no page errors',not [e for e in errs if 'PAGEERR' in e],errs[:2]); await ctx.close()
    print('RESULT',sum(R),'/',len(R)); await b.close()
asyncio.run(main())
