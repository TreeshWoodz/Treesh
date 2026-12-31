import asyncio,json,sys
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
import re
J=re.search(r'J=r"""(.*?)"""',open('_pr.py').read(),re.S).group(1)
P2=dict(PROF,bio="Late night writer. Making beats and singing hooks since 2012. DM for collabs.",avatar="")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(4200,900),'white'); x=0
    for w,h in ((390,844),(1440,900)):
      c=await b.new_context(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=w<1000); await c.add_init_script(init(db(),'ua1','a@test.com',P2)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(6500)
      async def snap(nm,sel):
        nonlocal x
        r=await g.evaluate(J.replace("'#profile-panel'","'%s'"%sel)); print(nm,w,'ox',r['ox'],'EDGE',json.dumps(r['bad'])[:700]); await g.screenshot(path='shots/z.png'); im=Image.open('shots/z.png').convert('RGB'); 
        if w>1000: im=im.resize((960,600))
        S.paste(im,(x,0)); x+=im.width+5
      await g.evaluate("closeModal();openProfile()"); await g.wait_for_timeout(1900); await snap('profile','#profile-panel')
      if w<1000: await g.evaluate("document.querySelector('#profile-scroll').scrollTop=520"); await g.wait_for_timeout(600); await snap('scrolled','#profile-panel')
      if w<1000:
        for t in ('stats','activity'):
          await g.evaluate("t=>{const b=document.querySelector('#profile-panel [data-testid=profile-page-'+t+'],#profile-panel [data-testid=profile-view-more]');}",t)
          q=g.locator('#profile-panel [data-testid=profile-page-%s]'%t)
          try:
            if not await q.is_visible(): await g.locator('#profile-panel button:has-text("View profile")').last.click(timeout=3000); await g.wait_for_timeout(900)
            await q.click(timeout=3000)
          except Exception as e: print(t,str(e)[:120])
          await g.wait_for_timeout(1000); await snap(t,'#profile-panel')
        await g.evaluate("closeProfile()"); await g.wait_for_timeout(500)
      else: await g.evaluate("closeProfile()"); await g.wait_for_timeout(500)
      await g.evaluate("sxOpenProfile('staffy')"); await g.wait_for_timeout(2200); await snap('uprof','#sx-root .sx-panel'); print(er)
    S.crop((0,0,x,900)).save('shots/pg.png'); await b.close()
asyncio.run(main())
