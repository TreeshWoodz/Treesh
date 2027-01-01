import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user')
      await g.evaluate("()=>{const now=Date.now();[['app','Added to favorites','Chosen One'],['app','Theme saved','Dark'],['star','You earned 5 Starlites','Daily bonus']].forEach((x,i)=>ntAll().unshift({id:'t'+i,src:'app',kind:x[0],t:now-i*4e6,read:i>0,title:x[1],body:x[2],view:'Settings',v:'settings'}));ntcOpen()}"); await g.wait_for_timeout(900); await g.screenshot(path=f'/app/test_reports/nt_{w}.png')
      print(w,await g.evaluate("""()=>['.nt-panel','.nt-list','.nt-row-wrap','.nt-row','.nt-row.is-unread','.nt-bar','.nt-head','.nt-ic,.nt-av','.nt-app'].map(s=>{const e=document.querySelector('#nt-root '+s);if(!e)return s+' none';const c=getComputedStyle(e);return s+' '+c.backgroundColor+' '+c.borderWidth+' '+(c.backgroundImage!='none'?'IMG':'')+' '+(c.boxShadow!='none'?'SH':'')})"""),await g.evaluate("[...new Set([...document.querySelectorAll('#nt-root *')].filter(e=>{const b=getComputedStyle(e).backgroundColor;return b!='rgba(0, 0, 0, 0)'}).map(e=>e.className.toString().split(' ')[0]))]")); await c.close()
    await b.close()
if __name__=='__main__': asyncio.run(main())
