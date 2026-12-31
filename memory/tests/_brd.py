import asyncio
from _t43h import async_playwright, EXE, open_ctx
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g,er=await open_ctx(p,b,True); ev=g.evaluate; w=g.wait_for_timeout; S=Image.new('RGB',(1240,540),'white')
    await ev("()=>{playSong(SONGS.find(s=>!s._user));state.npOpen=true;renderNP()}")
    for n,i in enumerate(['halloween','pride']): await ev("i=>{LS.set('treesh_holiday',{mode:'keep',keep:i});__holi.sync()}",i); await w(900); await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB').resize((305,519)),(n*311,0))
    await ev("closeNP()"); await w(900); await ev("navigate('library')"); await w(500); await g.locator('header .hg-tap').click(); await w(900); ok=await g.locator('[data-testid=holiday-game-card]').is_visible(); await ev("hgClose()"); await w(400); R=[]
    for i in await ev("__holi.list.map(h=>h.id)"):
      await ev("i=>{LS.set('treesh_holiday',{mode:'keep',keep:i});__holi.sync();hgOpen(document.querySelector('header .hg-tap'))}",i); await w(200); await g.locator('[data-testid=holiday-game-play]').click()
      for k in range(16): await w(90); await ev("()=>{const G=HG;if(!G||!G.on)return;const e=G.E.find(e=>!e.dead&&!e.ring&&!e.arrow&&(G.kind==='order'?e.q===G.k%6:G.kind==='link'?e.n===G.k+1:!e.b));if(G.kind==='flap'){if(G.py>innerHeight*.5)hgTap(0,0)}else if(e){G.tx=e.x;if(G.kind==='shoot')hgTap(e.x+e.v*.4,0);else hgTap(e.x,e.y)}}")
      if i in('newyear','stpatricks'): await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB').resize((305,519)),(622+(0 if i=='newyear' else 311),0))
      if i in('stpatricks',): pass
      s=await ev("[HG.kind,HG.s,HG.on]"); await ev("HG.on&&hgOver()"); await w(100); s.append(await g.locator('[data-testid=holiday-game-card]').is_visible()); await g.keyboard.press('Escape'); await w(350); s.append(await ev("!HG&&!document.getElementById('hg')")); R.append((i,s))
    print('logo tap opens game',ok); [print(x) for x in R]
    await ev("LS.set('treesh_holiday',{mode:'keep',keep:'pride'});__holi.sync();state.settingsTab='appearance';navigate('settings')"); await w(700); await ev("document.querySelector('[data-testid=accent-follow-page]')||document.querySelector('[data-testid=settings-sec-appearance]').click()"); await w(600)
    A="getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim()"; print('own',await ev(A),'sections',await ev("[...document.querySelectorAll('[data-testid^=accent-follow]')].map(e=>e.dataset.testid).join()+' / old section '+!!document.querySelector('[data-testid=settings-chameleon-row]')"))
    async def tg(v): await ev("v=>document.querySelector(`[data-testid=accent-follow-${v}]`).click()",v); await w(300)
    await tg('holiday'); print('holiday',await ev(A)); await tg('page'); 
    for js in ["navigate('artist',ARTISTS[0].id)","navigate('album',albAll()[0].key)","navigate('song',SONGS[3].id)","navigate('gamepage','dgc')","navigate('library')"]: await ev(js); await w(1200); print(js[:28],await ev(A))
    await ev("navigate('settings')"); await w(500); await tg('page'); print('off again',await ev(A)); print(er[:4]); S.save('shots/all.png'); await b.close()
asyncio.run(main())
