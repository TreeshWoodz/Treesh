import asyncio,json,sys
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
J=r"""()=>{const o=[];document.querySelectorAll('.pf-avatar,.sx-av,.sbub-anchor,[class*="avatar"],[data-testid*="avatar"],[data-testid*="profile"] *, .obx-pass-av, #mobile-nav *, aside *').forEach(e=>{if(!e.getClientRects().length||/svg|path|circle/i.test(e.tagName))return;const s=getComputedStyle(e),w=e.offsetWidth,h=e.offsetHeight;const t=e.textContent.trim();if(t.length>1||w<18||w>260)return;if(!(parseFloat(s.borderTopLeftRadius)>=Math.min(w,h)/2-1||s.borderTopLeftRadius.includes('%')||e.classList.contains('sbub-anchor')))return;if(e.tagName==='IMG')return;if(Math.abs(w-h)>1)o.push([w,h,(e.dataset.testid||'')+'|'+e.className.toString().slice(0,60),t])});return o}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(3300,900),'white'); x=0
    async def boot(w,h,pr,url,uid='ua1'):
      c=await b.new_context(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=w<1000); await c.add_init_script((init(db(),uid,'a@test.com',pr) if uid else "localStorage.setItem('treesh_profile','{\"nickname\":\"Treesh Fan\"}');")+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page()
      await g.goto('http://localhost:3000/'+url,wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(1500); await g.evaluate("closeModal()"); return g
    async def shot(g,nm):
      nonlocal x; await g.screenshot(path='shots/z.png'); im=Image.open('shots/z.png').convert('RGB'); S.paste(im,(x,0)); x+=im.width+5; print(nm,json.dumps(await g.evaluate(J))[:900])
    for w,h in ((414,896),(1440,900)):
      g=await boot(w,h,PROF,'_sbtest.html')
      print('home',w,json.dumps(await g.evaluate(J))[:700])
      await g.evaluate("sxOpenProfile(Object.values(JSON.parse(localStorage.__mock_sb_db).profiles).find(p=>p.username&&p.username!=='alice').username)"); await g.wait_for_timeout(2300); await shot(g,'uprof %d'%w)
      if w<1000:
        await g.evaluate("document.querySelector('#sx-scroll').scrollTop=420"); await g.wait_for_timeout(700); await shot(g,'uprof2')
        await g.evaluate("sxClose()"); await g.wait_for_timeout(600); await g.evaluate("state.settingsEditProfile=true;openProfile()"); await g.wait_for_timeout(1500); print('edit',json.dumps(await g.evaluate(J))[:500])
    g=await boot(414,896,None,'index.html',None); await g.evaluate("openProfile()"); await g.wait_for_timeout(1800); await shot(g,'guest'); 
    S.crop((0,0,x,900)).save('shots/av.png'); await b.close()
asyncio.run(main())
