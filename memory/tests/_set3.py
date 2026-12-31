import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
JS="""k=>{const b=document.querySelector('.st-sec[data-setk="'+k+'"] .st-b'),o=[];if(b.hidden)return['NOT OPEN'];b.querySelectorAll('*').forEach(e=>{if(!e.getClientRects().length||e.closest('svg'))return;const c=getComputedStyle(e),r=e.getBoundingClientRect();if(r.height<30||r.width<60)return;const bg=c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.backgroundImage!=='none',bd=parseFloat(c.borderTopWidth)>0;if(e.matches('.tg-row')&&bg)o.push('SWITCHBG '+e.dataset.testid);else if((bg||bd)&&e.matches('div,section')&&r.width>200)o.push('BOX '+[...e.classList].slice(0,5).join('.'));else if(e.matches('button')&&(bg||bd)&&!e.matches('.st-btn,.st-row,.tg-row,.st-seg>*'))o.push('BTN '+[...e.classList].slice(0,3).join('.')+' '+Math.round(r.height)+'/'+c.borderRadius)});return[...new Set(o)]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); g=await b.new_page(viewport={'width':414,'height':896}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:150])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("closeModal();state.view='settings'")
    ims=[]
    for t in await g.evaluate("SET_TABS.map(x=>x[0])"):
      if t=='hub': continue
      await g.evaluate("t=>{state.settingsTab=t;state.setOpen='';renderView()}",t); await g.wait_for_timeout(300)
      for k in await g.evaluate("[...document.querySelectorAll('#view .st-sec')].map(s=>s.dataset.setk)"):
        s=g.locator(f'.st-sec[data-setk="{k}"]'); 
        if await s.locator('.st-h').get_attribute('aria-expanded')!='true': await s.locator('.st-h').click()
        await g.wait_for_timeout(250); print(t,k,await g.evaluate(JS,k))
        await g.set_viewport_size({'width':414,'height':2600}); await g.wait_for_timeout(150); await s.screenshot(path='shots/zs.png'); await g.set_viewport_size({'width':414,'height':896}); im=Image.open('shots/zs.png').convert('RGB'); ims.append(im.resize((250,int(im.height*250/im.width))))
    S=[Image.new('RGB',(1560,1500),'white') for _ in range(4)]; x=y=n=0
    for im in ims:
      im=im.crop((0,0,250,min(im.height,1490)))
      if y+im.height>1500: x+=260; y=0
      if x>1300: n+=1; x=0
      if n>3: break
      S[n].paste(im,(x,y)); y+=im.height+8
    for i in range(n+1 if n<4 else 4): S[i].save(f'shots/set_{i}.png')
    print('sheets',n+1,'err',er); await b.close()
asyncio.run(main())
