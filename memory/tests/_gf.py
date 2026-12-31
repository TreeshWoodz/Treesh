import asyncio
from _mad import *
JS="""()=>{const o=[];const S=document.querySelector('.gf-shell');if(!S)return 'none';for(const e of [document.getElementById('game-frame'),S,...S.children,document.getElementById('gf-frame')]){const r=e.getBoundingClientRect(),c=getComputedStyle(e);o.push([e.id||e.className.slice(0,40),[r.x,r.y,r.width,r.height].map(v=>+v.toFixed(1)).join(','),c.display,c.padding,c.margin,c.position,c.borderWidth])}return o}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(1440,900),(390,844)]:
      c,g=await app(b,w,h,Repo(),role='user')
      ks=await g.evaluate("Object.values(GAME_BY_KEY).filter(x=>x.url).map(x=>[x.key,x.url,!!x.doc])"); 
      if w>1000: print(ks)
      for k in ['chainz','privacy',ks[0][0]]:
        ok=await g.evaluate("k=>{const x=GAME_BY_KEY[k]||Object.values(GAME_BY_KEY).find(y=>y.doc);state.gameFrame={key:x.key,name:x.name,url:x.url,min:false};renderGameFrame();syncScrollLock();return x.key}",k); await g.wait_for_timeout(2500)
        print(w,ok); [print('  ',x) for x in await g.evaluate(JS)]; await g.screenshot(path=f'shots/gf_{w}.png')
        await g.evaluate("gameFrameToggleMin()"); await g.wait_for_timeout(600); print('  MIN'); [print('  ',x) for x in await g.evaluate(JS)]
        await g.evaluate("state.gameFrame=null;renderGameFrame()")
      await c.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
