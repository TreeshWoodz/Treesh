import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user'); print('==',w)
      for k in ('chainz','hoop','dgc','nects'):
        await g.evaluate("k=>navigate('gamepage',k)",k); await g.wait_for_timeout(900); await g.evaluate("document.querySelectorAll('.gpx-row img').forEach(i=>i.loading='eager')"); await g.wait_for_timeout(700)
        print(k,await g.evaluate("(()=>{const q=s=>document.querySelector('#view '+s),r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.width)]};return {shots:[...document.querySelectorAll('.gpx-row img')].filter(i=>i.naturalWidth).length,play:!!q('.gpx-play'),hero:r(q('.sgp-hero')),card:r(q('.gpx-sh')),bg:getComputedStyle(q('.gpx')).backgroundColor,over:document.documentElement.scrollWidth-document.documentElement.clientWidth,tt:r(q('.sgp-title'))}})()"))
      await g.evaluate("scrollTo(0,0)"); await g.screenshot(path=f'/app/test_reports/gm_{w}.png'); await T(g,'game-screenshot-2').click(); await g.wait_for_timeout(400); await g.keyboard.press('ArrowRight'); print('lightbox',await g.evaluate("document.querySelector('#gpx-lb img').alt")); await g.keyboard.press('Escape'); print('closed',await g.locator('#gpx-lb').count()==0)
      await g.evaluate("navigate('song',SONGS[2].id)"); await g.wait_for_timeout(800); print('song page ref',await g.evaluate("(()=>{const b=document.querySelector('#view .sgp-hero').getBoundingClientRect();return [Math.round(b.left),Math.round(b.width)]})()"))
      # notifications
      await g.evaluate("""()=>{ntAll().length=0;const s=SONGS[3],now=Date.now();[{id:'n1',kind:'app',title:'Added to favorites',body:s.title,go:{song:s.id}},{id:'n2',kind:'app',title:'Saved zzqq',body:'',at:{v:'artist',p:'1',tab:''}},{id:'n3',kind:'sync',title:'Synced zzqq',body:''},{id:'n4',kind:'icon_app',src:'srv',data:{step:'approved',type:'model'}},{id:'n5',kind:'star',title:'5 Starlites',body:''},{id:'n6',kind:'app',title:'Old zzqq',body:''}].forEach((x,i)=>ntAll().push({src:'app',t:now-i*6e4,read:i>1,...x}));window.sid=s.id}""")
      for n in ('n1','n2','n3','n4','n5','n6'):
        await g.evaluate("navigate('library')"); await g.evaluate("ntcOpen()"); await g.wait_for_timeout(700)
        if n=='n1': print('row bg',await g.evaluate("[...document.querySelectorAll('#nt-root .nt-row')].map(e=>getComputedStyle(e).backgroundColor).filter((v,i,a)=>a.indexOf(v)==i)"),await g.evaluate("[...document.querySelectorAll('#nt-root .nt-rv')].filter(e=>e.offsetWidth).length")); await g.screenshot(path=f'/app/test_reports/nt2_{w}.png')
        await g.locator(f'#nt-root .nt-row[data-id="{n}"] .nt-row-t').click(); await g.wait_for_timeout(1200); print(n,await g.evaluate("[state.view,state.param===sid?'that song':state.param,!!state.ntOpen,!!state.profileOpen]"))
        await g.evaluate("try{closeProfile(true)}catch(e){}")
      print('err',g.er); await c.close()
    await b.close()
asyncio.run(main())
