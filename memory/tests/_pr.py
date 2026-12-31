import asyncio,sys,json
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
J=r"""()=>{const P=document.querySelector('#profile-panel');const pr=P.getBoundingClientRect();const bad=[];const w=document.createTreeWalker(P,NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode;if(!t.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();if(!b.width||!b.height||getComputedStyle(t.parentElement).visibility==='hidden')continue;if(b.left<pr.left+14||b.right>pr.right-14){let k=t.parentElement,sc=false;for(let e=k;e&&e!==P;e=e.parentElement){const o=getComputedStyle(e).overflowX;if((o==='auto'||o==='scroll')&&e.scrollWidth>e.clientWidth+1){sc=true}}bad.push([t.textContent.trim().slice(0,30),Math.round(b.left-pr.left),Math.round(pr.right-b.right),k.className.toString().slice(0,40),sc])}}
const tree=(e,d)=>{let o='';for(const c of e.children){if(!c.getClientRects().length)continue;const r=c.getBoundingClientRect(),s=getComputedStyle(c);o+=' '.repeat(d)+c.tagName.toLowerCase()+(c.id?'#'+c.id:'')+'.'+c.className.toString().slice(0,70)+' ['+(c.dataset.testid||'')+'] '+[r.x-pr.x,r.y-pr.y,r.width,r.height].map(Math.round)+' p:'+s.padding+' m:'+s.margin+' g:'+s.gap+'\n';if(d<5)o+=tree(c,d+1)}return o};
return {pr:[pr.x,pr.y,pr.width,pr.height],bad,tree:tree(P,0),ox:document.documentElement.scrollWidth-innerWidth}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(2700,900),'white'); x=0
    for w,h in ((414,896),(1440,900)):
      c=await b.new_context(viewport={'width':w,'height':h},is_mobile=w<800,has_touch=w<800); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(1500); await g.evaluate("closeModal();openProfile()"); await g.wait_for_timeout(2000)
      r=await g.evaluate(J); print('==',w,r['pr'],'ox',r['ox'],er); print('EDGE',json.dumps(r['bad'])[:1800])
      if '-t' in sys.argv: print(r['tree'][:9000 if w<800 else 3500])
      for k in range(3 if w<800 else 1):
        await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB'),(x,0)); x+=w+5
        await g.evaluate("()=>{const P=document.querySelector('#profile-panel');let e=[P,...P.querySelectorAll('*')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+40).sort((a,b)=>b.clientHeight-a.clientHeight)[0];if(e)e.scrollTop+=e.clientHeight*.85}"); await g.wait_for_timeout(700)
    S.save('shots/pr.png'); await b.close()
asyncio.run(main())
