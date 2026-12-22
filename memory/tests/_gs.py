import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      k='m' if mob else 'd'; ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate; w=pg.wait_for_timeout
      if mob:
        print(await ev("GAMES.map(g=>[g.key,g.name,!!g.soon,(g.url||'').slice(0,60),!!g.banner,!!g.img,Object.keys(g).join()]).slice(0,40).map(x=>x.slice(0,6).join('|')).join('\\n')")); print(await ev("Object.keys(GAMES[0]).join()"))
      await ev("navigate('game')"); await w(1200)
      for key in await ev("[GAMES.find(g=>!g.soon).key,(GAMES.find(g=>g.soon)||{}).key]"):
        if not key: continue
        await ev("k=>openGameInfo(k)",key); await w(1800); await pg.screenshot(path=f'/tmp/g1_{k}_{"soon" if await ev("k=>!!GAME_BY_KEY[k].soon",key) else "live"}.jpg',type='jpeg',quality=45)
        print(k,key,await ev("[state.view,state.param,!!document.querySelector('.gmv'),document.querySelector('#modal').children.length,document.documentElement.scrollWidth,innerWidth,document.querySelector('#view').innerText.length]"))
        await ev("closeModal();navigate('game')"); await w(500)
      await ev("openGameFrame(GAMES.find(g=>!g.soon).key)"); await w(5000); await pg.screenshot(path=f'/tmp/g2_{k}.jpg',type='jpeg',quality=45)
      print(await ev("(()=>{const f=document.querySelector('iframe');const o=[];let x=f;while(x&&x!==document.body){const r=x.getBoundingClientRect();o.push([x.tagName,x.id,x.dataset.testid,String(x.className).slice(0,60),r.x|0,r.y|0,r.width|0,r.height|0].join(' '));x=x.parentElement}return [f&&f.src,o]})()"),errs[:4])
      await ev("state.gameFrame=null;try{renderGameFrame()}catch(e){};navigate('settings')"); await w(1200)
      if mob: print(await ev("[...document.querySelectorAll('.settings-tabs-bar button')].map(b=>[b.dataset.testid,b.dataset.val||b.dataset.tab||'',b.innerText.trim()].join('|')).join(' ; ')"))
      await ctx.close()
    await b.close()
asyncio.run(main())
