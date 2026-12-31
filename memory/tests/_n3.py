import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
S=Image.new('RGB',(7*200,2*360),'white')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); er=[]; g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=40000); await g.wait_for_timeout(1500)
    await g.evaluate("closeModal();window.__f=[];(function f(){__f.push(performance.now());requestAnimationFrame(f)})()"); s=await c.new_cdp_session(g); F=[]
    async def fr(d): F.append((d['metadata']['timestamp'],d['data'])); await s.send('Page.screencastFrameAck',{'sessionId':d['sessionId']})
    s.on('Page.screencastFrame',lambda d:asyncio.create_task(fr(d))); await s.send('Page.startScreencast',{'format':'jpeg','quality':60,'maxWidth':300,'maxHeight':520})
    for n,v in enumerate(['artists']):
      F.clear(); await g.evaluate("__f.length=0"); await g.locator(f'#mobile-nav [data-view={v}]').first.click(); await g.wait_for_timeout(1100); gp=await g.evaluate("__f.slice(1).map((x,i)=>Math.round(x-__f[i]))"); print(v,'frames',len(gp),'over 34ms',[x for x in gp if x>34])
      import base64,io; t0=F[0][0]
      for k,ms in enumerate((0,90,170,260,360,520,900)): f=min(F,key=lambda f:abs(f[0]-t0-ms/1000)); S.paste(Image.open(io.BytesIO(base64.b64decode(f[1]))).resize((195,347)),(k*200,n*360))
    await s.send('Page.stopScreencast'); S.save('shots/n3.png')
    print('rainbow',await g.evaluate("""()=>{state.profile.space=spNorm({x:{nm:'rainbow'}});openProfile();const n=document.querySelector('[data-testid=settings-profile-name]'),k=getComputedStyle(n);return [n.outerHTML.slice(0,240),document.getElementById('profile-panel').className.includes('myx-nm-rainbow'),k.webkitTextFillColor,k.backgroundImage.slice(0,40)]}"""))
    await g.evaluate("closeProfile()"); await g.wait_for_timeout(500); await g.evaluate("sxOpenProfile('chelly')"); await g.wait_for_timeout(1500); print('visitor',await g.evaluate("[!!document.querySelector('#sx-root .sx-panel'),[...document.querySelectorAll('#sx-root .myx-dr')].map(e=>e.dataset.testid),!!document.querySelector('#sx-root [data-testid=wall-input]')]")); print(await g.evaluate("Object.values(JSON.parse(localStorage.__mock_sb_db).profiles).map(p=>p.username)")); await g.screenshot(path="shots/vis.png"); print("panel",await g.evaluate("(document.querySelector(\"#sx-root\")||{}).innerText")); print(er[:3]); await b.close()
asyncio.run(main())
