import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True); ev=pg.evaluate; w=pg.wait_for_timeout
    await ev("navigate('game')"); await w(500); await ev("openGameInfo('nects')"); await w(500); await ev("openGameInfo('sonoku')"); await w(500); await ev("scrollTo(0,9999);openGameFrame('frea')"); await w(600); await pg.go_back(); await w(900)
    D="(()=>{const v=document.getElementById('view');return [v.innerHTML.length,v.innerText.length,getComputedStyle(v).display,getComputedStyle(v).visibility,getComputedStyle(v).contentVisibility,v.className,getComputedStyle(v.parentElement).display,document.documentElement.className,document.body.className,scrollY,!!state.gameFrame].join('|').slice(0,600)})()"
    print('BACK',await ev(D)); await ev("closeGameFrame()"); await w(900); print('CLOSED',await ev(D)); await pg.screenshot(path='/tmp/blank.jpg',type='jpeg',quality=40)
    await ev("scrollTo(0,0)"); await pg.set_viewport_size({'width':320,'height':568}); await w(600)
    print('OVER',await ev("[...document.querySelectorAll('#app *')].filter(e=>e.getBoundingClientRect().right>322&&!e.closest('.gmp-more,.gmp-ban,.no-scrollbar')).slice(0,6).map(e=>(e.dataset.testid||e.className)+':'+(e.getBoundingClientRect().right|0)).join(' ; ').slice(0,700)"))
    await ev("openGameFrame('frea')"); await w(900); print('FR', await ev("!!document.querySelector('.gf-frame')"), await ev("[...document.querySelectorAll('.gf-head > *')].map(e=>e.getBoundingClientRect().right|0)")); await ev("closeGameFrame()"); print(errs[:3])
    await pg.set_viewport_size({'width':390,'height':664}); await ev("playSong(SONGS.find(s=>s.lyrics&&s.lyrics.length>9),SONGS);navigate('settings')"); await w(1500)
    for t in ['appearance','audio','layout','voice','account','access','system']:
      r=await ev("t=>{state.settingsTab=t;renderView();return [...document.querySelector('[data-testid^=settings-panel-]').children].slice(1).map(e=>[e.dataset.testid||e.className.slice(0,20),((e.querySelector('h2,h3,b')||{}).textContent||'').trim().slice(0,28),e.offsetHeight].join('|')).join(' ; ')}",t); print(t.upper(),r[:800])
    await ev("state.npOpen=true;state.showLyrics=true;renderNP();npsOpen()"); await w(1200)
    print('NPS\n'+await ev("[...document.querySelector('.nps-scroll').children].map(e=>[e.id||e.dataset.testid||'',e.className,e.offsetHeight].join('|')+(/nps-grid/.test(e.className)?'':[...e.children].map(c=>'\\n   '+[c.id||c.dataset.testid||c.className,(c.textContent||'').trim().slice(0,26),c.offsetHeight].join('|')).join(''))).join('\\n')"))
    await b.close()
asyncio.run(main())
