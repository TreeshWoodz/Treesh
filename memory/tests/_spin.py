import asyncio,base64,io,sys
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for hol in ('off','pride'):
      c=await b.new_context(**p.devices['iPhone 13']); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','%s');"%('{"mode":"off"}' if hol=='off' else '{"mode":"keep","keep":"pride"}')+"""
        window.__O=[];(function f(t){const s=document.getElementById('app-splash');if(s){const q=x=>{const e=s.querySelector(x);return e?+(+getComputedStyle(e).opacity).toFixed(2):null};__O.push([Math.round(performance.now()),s.classList.contains('sp-go')?1:0,q('.sp-c'),q('.sp-c:last-child'),q('.sp-line'),q('.splash-sub'),q('.hd-hi b:last-child'),q('.hd-sp')])}requestAnimationFrame(f)})()""")
      g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html'); await g.wait_for_function("!document.getElementById('app-splash')",timeout=40000); await g.wait_for_timeout(400)
      s=await c.new_cdp_session(g); F=[]
      async def fr(d): F.append((d['metadata']['timestamp'],d['data'])); await s.send('Page.screencastFrameAck',{'sessionId':d['sessionId']})
      s.on('Page.screencastFrame',lambda d:asyncio.create_task(fr(d)))
      await s.send('Page.startScreencast',{'format':'jpeg','quality':60,'maxWidth':300,'maxHeight':520}); await g.reload(wait_until='commit'); await g.wait_for_function("window.__O&&__O.length&&!document.getElementById('app-splash')&&!document.getElementById('sp-veil')",timeout=40000); await g.wait_for_timeout(300); await s.send('Page.stopScreencast')
      O=await g.evaluate("__O"); print(hol,'raf',len(O)); last=None
      for o in O:
        if o[1:]!=last and o[0]<6000: print(o)
        last=o[1:]
      t0=F[0][0]; N=16; S=Image.new('RGB',(8*156,2*276),'white')
      pick=[F[0]]+[min(F,key=lambda f:abs(f[0]-t0-ms/1000)) for ms in (150,300,450,600,750,900,1100,1300,1600,2000,2400,2800,3200,3600,4200)]
      for n,f in enumerate(pick): S.paste(Image.open(io.BytesIO(base64.b64decode(f[1]))).resize((150,270)),(n%8*156,n//8*276))
      S.save(f'shots/spin_{hol}.png'); print('frames',[round((f[0]-t0)*1000) for f in F][:60]); await c.close()
    await b.close()
asyncio.run(main())
