import asyncio
from _t43h import async_playwright, EXE
from PIL import Image
V="""()=>{const s=document.querySelector('[data-ob-shell]');if(!s)return 'gone';const st=s.querySelector('.obx-step');const hid=st?[...st.children].filter(e=>+getComputedStyle(e).opacity<.99).length:-1;const n=s.querySelector('[data-testid=onboarding-next],[data-testid=onboarding-finish]');let hit=null;if(n){const r=n.getBoundingClientRect();const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);hit=n.contains(h)}
return {step:onboard.step,head:(s.querySelector('h1,h2')||{}).textContent,steps:s.querySelectorAll('.obx-step').length,hid,btnOnTop:hit,ox:document.documentElement.scrollWidth-innerWidth}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(1500,400),'white'); x=0
    for w,h,m,rm in ((320,568,1,0),(414,896,1,0),(414,896,1,1),(820,1180,1,0),(1440,900,0,0)):
      c=await b.new_context(viewport={'width':w,'height':h},is_mobile=bool(m),has_touch=bool(m),reduced_motion='reduce' if rm else 'no-preference'); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
      try:
        await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_selector('[data-act=ob-guest]',timeout=60000); await g.wait_for_timeout(3000)
        if w==414 and not rm:
          s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
        print('==',w,h,'reduced' if rm else '')
        N=g.locator('[data-testid=onboarding-next]'); B=g.locator('[data-testid=onboarding-back]')
        await g.locator('[data-act=ob-guest]').first.click(); await g.wait_for_timeout(1500); print('1',await g.evaluate(V))
        await N.click(); await g.wait_for_timeout(60); await B.click(); await g.wait_for_timeout(60); await N.click(); await g.wait_for_timeout(1500); print('fast n/b/n',await g.evaluate(V))
        await g.locator('#ob-nick').fill('Rio'); await N.click(); await g.wait_for_timeout(1500); print('3',await g.evaluate(V))
        await B.click(); await g.wait_for_timeout(1300); print('back',await g.evaluate(V), await g.locator('#ob-nick').input_value()); await N.click(); await g.wait_for_timeout(1300)
        await g.locator('#ob-bday').evaluate("e=>{e.value='2000-05-05';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}"); await g.wait_for_timeout(300)
        await N.click(); await g.wait_for_timeout(1500); print('4',await g.evaluate(V))
        await g.screenshot(path='shots/z3.png'); im=Image.open('shots/z.png').convert('RGB'); im=im.resize((int(im.width*400/im.height),400)); S.paste(im,(x,0)); x+=im.width+6
        await g.locator('[data-testid=onboarding-finish]').click(); await g.wait_for_timeout(3000); print('finish',await g.evaluate(V),await g.evaluate("[!!state.profile,state.profile&&(state.profile.nickname||state.profile.name)]"))
      except Exception as e: print('FAIL',str(e)[:300])
      print('errs',er); await c.close()
    c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); g=await c.new_page(); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_selector('[data-act=ob-guest]',timeout=60000); await g.wait_for_timeout(3000); await g.locator('[data-act=ob-guest]').first.click(); await g.wait_for_timeout(1000); await g.locator('[data-act=ob-skip]').first.click(); await g.wait_for_timeout(2500); print('skip',await g.evaluate(V))
    S.save('shots/ob2.png'); await b.close()
asyncio.run(main())
