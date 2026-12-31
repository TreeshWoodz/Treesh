import asyncio,sys
from _t43h import async_playwright, EXE
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(6*205,365),'white'); n=0
    c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_selector('[data-testid=onboarding]',timeout=60000,state='attached'); await g.wait_for_timeout(3500)
    async def snap(t):
      nonlocal n; await g.screenshot(path='shots/z2.png'); S.paste(Image.open('shots/z2.png').convert('RGB').resize((202,360)),(n%6*205,0)); n+=1
      print(t,await g.evaluate("""()=>{const s=document.querySelector('[data-ob-shell]');if(!s)return 'gone';const t=s.querySelector('.obx-stage');return [onboard.step,document.querySelectorAll('.obx').length,s.className.slice(0,80),t&&[...t.children].map(e=>{const r=e.getBoundingClientRect(),k=getComputedStyle(e);return [e.className.toString().slice(0,34),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),k.opacity,k.display]}),[...s.querySelectorAll('.obx-foot button')].map(e=>e.dataset.testid)]}"""))
    await g.locator('[data-act=ob-guest]').first.click(); await g.wait_for_timeout(150); await snap('1 early'); await g.wait_for_timeout(1200); await snap('1')
    for i in (2,3,4,5):
      b2=g.locator('[data-testid="onboarding-next"],[data-act="ob-next"]').first
      if not await b2.count(): print('no next'); break
      k=g.locator('#ob-nick')
      if await k.count() and await k.is_visible(): await k.fill('Rio')
      k=g.locator('#ob-bday')
      if await k.count() and await b2.is_disabled(): await k.evaluate("e=>{e.value='2000-05-05';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}")
      await g.wait_for_timeout(200)
      try: await b2.click(timeout=4000)
      except Exception as e: print('blocked',await b2.evaluate('e=>[e.disabled,e.outerHTML.slice(0,160)]')); break
      await g.wait_for_timeout(150); await g.wait_for_timeout(1300); await snap(i)
    print(er); S.save('shots/ob.png'); await b.close()
asyncio.run(main())
