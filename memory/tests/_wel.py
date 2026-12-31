import asyncio
from _t43h import async_playwright, EXE
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(4*250,440),'white'); n=0
    for w,h,mob in((414,736,True),(1280,800,False)):
      c=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_selector('[data-testid=onboarding]',timeout=60000,state='attached')
      for t in (300,3500):
        await g.wait_for_timeout(t); print(w,t,await g.evaluate("""()=>{const o=document.querySelector('[data-testid=onboarding]');const ch=[];for(let e=o;e&&e!==document.documentElement;e=e.parentElement){const k=getComputedStyle(e);ch.push([e.tagName,e.id,k.position,k.zIndex,k.filter,k.opacity,k.isolation])}const hit=[[.5,.3],[.5,.5],[.5,.95],[.1,.05]].map(([x,y])=>{const e=document.elementFromPoint(innerWidth*x,innerHeight*y);return e&&(o.contains(e)?'OB':e.tagName+'#'+e.id+'.'+String(e.className).slice(0,40))});return {ch,hit,high:[...document.body.children].map(e=>[e.id||e.className.toString().slice(0,20),getComputedStyle(e).zIndex,getComputedStyle(e).position]).filter(x=>+x[1]>0),html:document.documentElement.className}}""")); await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB').resize((245,435 if mob else 160)),(n*250,0)); n+=1
      print(er)
    S.save('shots/wel.png'); await b.close()
asyncio.run(main())
