import asyncio,glob
from playwright.async_api import async_playwright
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
HIT="""()=>{const out=[];for(const sel of ['#profile-panel','#sx-root .sx-panel']){const P=document.querySelector(sel);if(!P||!P.getClientRects().length)continue;const r=P.getBoundingClientRect(),bad={};let n=0;for(let i=1;i<10;i++)for(let j=1;j<14;j++){const x=r.left+r.width*i/10,y=Math.max(0,r.top)+Math.min(innerHeight,r.height)*j/14;if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;n++;const e=document.elementFromPoint(x,y);if(!e||P.contains(e))continue;let q=e;while(q.parentElement&&q.parentElement!==document.body&&!q.id)q=q.parentElement;const k=(q.id||q.className||q.tagName)+' z'+getComputedStyle(q).zIndex;bad[k]=(bad[k]||0)+1}out.push([sel,Math.round(r.top),Math.round(r.width),n,bad])}return JSON.stringify(out)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(414,896),(820,1100),(1440,900)]:
      g=await b.new_page(viewport={'width':w,'height':h}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:120])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("closeModal()")
      if w==414: print(await g.evaluate("[typeof openProfile,typeof openSinger,typeof openArtist,typeof sxOpen,typeof openIcon,JSON.stringify(Object.keys(window).filter(k=>/^(sx|open|pfb)/i.test(k)).slice(0,80))]"), await g.evaluate("[...document.querySelectorAll('nav [data-testid],aside [data-testid]')].map(e=>e.dataset.testid).join(' ').slice(0,700)"))
      for v in ['home','game','studios','icons','artists','library','settings','shop','blog','explore','lyrics']:
        r=await g.evaluate("v=>{try{state.view=v;renderView();scrollTo(0,400);return document.querySelector('#view').textContent.length}catch(e){return String(e)}}",v); await g.wait_for_timeout(500); await g.evaluate("openProfile()"); await g.wait_for_timeout(900); print(w,v,r,await g.evaluate(HIT)); await g.evaluate("state.profileOpen=false;renderProfile();syncScrollLock()"); await g.wait_for_timeout(300)
      print('err',er); await g.close()
    await b.close()
asyncio.run(main())
