import asyncio,glob,sys
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
JS="""()=>{const o={};document.querySelectorAll('.st-b').forEach(b=>{const k=b.closest('.st-sec').dataset.setk;b.querySelectorAll('*').forEach(e=>{if(!e.getClientRects().length||e.closest('svg'))return;const c=getComputedStyle(e),r=e.getBoundingClientRect();if(r.height<30||r.width<60)return;const ctl=e.matches('button,input,select,textarea,a,label,[role=switch]');const bg=c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.backgroundImage!=='none',bd=parseFloat(c.borderTopWidth)>0;if(!bg&&!bd)return;const n=(ctl?'CTL ':'BOX ')+e.tagName.toLowerCase()+'.'+[...e.classList].slice(0,4).join('.');(o[n]=o[n]||[]).push(k.replace('settings-','')+(ctl?':'+Math.round(r.height)+'/'+c.borderRadius:''))})});return o}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); g=await b.new_page(viewport={'width':414,'height':896}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:150])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("closeModal();state.view='settings'")
    A={}; tabs=await g.evaluate("SET_TABS.map(x=>x[0])"); S=Image.new('RGB',(5*300,1100),'white'); n=0
    for t in tabs:
      if t=='hub': continue
      await g.evaluate("t=>{state.settingsTab=t;state.setOpen='';renderView();document.querySelectorAll('.st-sec').forEach(s=>{s.classList.add('on');s.querySelector('.st-b').hidden=false});document.querySelectorAll('#view .st-b [style*=opacity]').forEach(()=>0)}",t); await g.wait_for_timeout(500)
      for k,v in (await g.evaluate(JS)).items(): A.setdefault(k,[]).extend(v)
      if t in ('appearance','player','lyrics','alerts','access') and n<5:
        h=await g.evaluate("document.querySelector('.st-panel').scrollHeight+300"); await g.set_viewport_size({'width':414,'height':min(3000,h)}); await g.wait_for_timeout(300); await g.locator('.st-panel').screenshot(path='shots/zs.png'); im=Image.open('shots/zs.png').convert('RGB'); im=im.crop((0,0,im.width,min(im.height,1500))); S.paste(im.resize((296,int(im.height*296/im.width))),(n*300,0)); n+=1; await g.set_viewport_size({'width':414,'height':896})
    S.save('shots/set.png'); print(tabs,'err',er,'ox',await g.evaluate("document.documentElement.scrollWidth-innerWidth"))
    for k,v in sorted(A.items(),key=lambda x:-len(x[1]))[:46]: print(len(v),k,sorted(set(v))[:3])
    await b.close()
asyncio.run(main())
