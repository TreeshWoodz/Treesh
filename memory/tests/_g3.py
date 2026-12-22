import asyncio
from _t43h import async_playwright, EXE, open_ctx
V="(()=>{const v=document.getElementById('view'),o=[];let x=v;while(x&&x!==document.documentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.1)o.push(x.id+'.'+String(x.className).slice(0,40)+':'+c.display+c.visibility+c.opacity);x=x.parentElement}const c=document.querySelector('.gmv-card'),b=document.querySelector('.gmp-play')?.getBoundingClientRect();return [v.innerText.length,o,document.documentElement.scrollWidth-innerWidth,c&&c.getBoundingClientRect().width|0,b&&b.top|0,document.documentElement.className.slice(0,120)]})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx,pg,errs=await open_ctx(p,b,True); ev=pg.evaluate; w=pg.wait_for_timeout
    await ev("openGameInfo('sonoku')"); await w(700); await ev("openGameFrame('sonoku')"); await w(900); print('playing',await ev(V))
    await pg.locator('[data-testid=game-frame-min]').click(); await w(700); print('min',await ev(V),await ev("(()=>{const r=document.querySelector('.gf-shell').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"))
    await ev("document.querySelector('[data-testid=game-frame-close],[data-act=game-frame-close]').click()"); await w(900); print('closed',await ev(V))
    for vp in [(320,568),(844,390),(768,1024),(1024,768),(1280,640)]:
      await pg.set_viewport_size({'width':vp[0],'height':vp[1]}); await w(500); print(vp,await ev(V)); await ev("openGameFrame('sonoku')"); await w(700); print('  frame',await ev("(()=>{const f=document.querySelector('.gf-frame').getBoundingClientRect(),h=document.querySelector('.gf-head');return [f.x|0,f.y|0,f.width|0,f.height|0,innerHeight,h.scrollWidth-h.clientWidth]})()")); await ev("document.querySelector('[data-act=game-frame-close]').click()"); await w(400)
    await ctx.close()
    ctx,pg,errs=await open_ctx(p,b,True); ev=pg.evaluate; await ev("playSong(SONGS[0],SONGS);navigate('settings')"); await pg.wait_for_timeout(1500)
    for t in ['appearance','audio','layout','voice','account','access','system']:
      print(t, await ev("t=>{state.settingsTab=t;renderView();return [...document.querySelector('[data-testid^=settings-panel-]').children].slice(1).map(e=>[e.dataset.testid,(e.querySelector('h2,h3')||{}).textContent?.trim(),e.offsetHeight,e.querySelectorAll('button,input,select').length].join('|')).concat('H='+document.body.scrollHeight)}",t))
    await ev("state.npOpen=true;renderNP();npsOpen()"); await pg.wait_for_timeout(1200)
    print('NPS',await ev("[...document.querySelector('.nps-scroll').children].flatMap(e=>[[e.id||e.dataset.testid||'',e.className,(e.querySelector('h3,h4,.nps-k,b')||{}).textContent,e.offsetHeight,e.querySelectorAll('button,input').length].join('|'),...(e.className==='nps-opts'||e.children.length<14&&!/nps-grid/.test(e.className)?[...e.children].map(c=>'   '+[c.id||c.dataset.testid||c.className,(c.textContent||'').trim().slice(0,38),c.offsetHeight].join('|')):[])]).join('\\n')"))
    await pg.screenshot(path='/tmp/nps.jpg',type='jpeg',quality=40); await b.close()
asyncio.run(main())
