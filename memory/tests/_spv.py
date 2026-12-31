import asyncio,glob,os
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(**p.devices['iPhone 13']); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"keep\",\"keep\":\"pride\"}')"); g=await c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:160])); s=await c.new_cdp_session(g); F=[]
    async def fr(d): F.append((d['metadata']['timestamp'],d['data'])); await s.send('Page.screencastFrameAck',{'sessionId':d['sessionId']})
    s.on('Page.screencastFrame',lambda d:asyncio.create_task(fr(d)))
    await s.send('Page.startScreencast',{'format':'jpeg','quality':60,'maxWidth':300,'maxHeight':520}); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_selector('#sp-veil',state='attached',timeout=30000); 
    import time; t0=time.time(); await g.wait_for_function("!document.getElementById('app-splash')&&!document.getElementById('sp-veil')"); await g.wait_for_timeout(300); await s.send('Page.stopScreencast')
    A=[f for f in F if f[0]>=t0-.1]; I=[f for f in F if f[0]<t0-.1]; gp=[round((A[i][0]-A[i-1][0])*1000) for i in range(1,len(A))]; print('exit frames',len(A),'max gap',max(gp),'median',sorted(gp)[len(gp)//2],'hidden left',await g.evaluate("getComputedStyle(document.getElementById('app')).visibility+document.documentElement.classList.contains('sp-cover')"),E[:2])
    import base64,io
    P=[I[len(I)*k//5] for k in range(1,5)]
    for ms in (150,350,600,850,1100,1450): P.append(min(A,key=lambda f:abs(f[0]-t0-ms/1000)))
    S=Image.new('RGB',(5*206,2*356),'white')
    for n,f in enumerate(P): S.paste(Image.open(io.BytesIO(base64.b64decode(f[1]))).resize((200,350)),(n%5*206,n//5*356))
    S.save('shots/spv.png'); await b.close()
asyncio.run(main())
