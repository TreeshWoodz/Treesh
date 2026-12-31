import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(3000)
    await g.evaluate("""()=>{closeModal();window.__s=[];const st=()=>new Error().stack.split('\\n').slice(2,7).map(x=>x.trim().slice(0,50)+x.slice(-12)).join(' < ');
     for(const [P,k] of [[CSSStyleSheet.prototype,'insertRule'],[CSSStyleSheet.prototype,'deleteRule'],[CSSStyleSheet.prototype,'replaceSync']]){const o=P[k];P[k]=function(){__s.push([k,String(arguments[0]).slice(0,80),st()]);return o.apply(this,arguments)}}
     const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');Object.defineProperty(Node.prototype,'textContent',{get:d.get,set(v){if(this.nodeName==='STYLE'||this.nodeName==='style')__s.push(['text',this.id,String(v).slice(0,60),st()]);d.set.call(this,v)}});
     new MutationObserver(r=>r.forEach(m=>[...m.addedNodes,...m.removedNodes].forEach(n=>{if(n.nodeType===1){if(/style|link/i.test(n.nodeName)||n.querySelector('style'))__s.push(['node',n.nodeName,n.id,(n.querySelector('style')||n).textContent.slice(0,80)])}else if(/style/i.test(m.target.nodeName))__s.push(['txtnode',m.target.id])}))).observe(document,{childList:true,subtree:true,characterData:true});}""")
    for v in ['studios','artists','studios']:
      await g.evaluate("__s.length=0"); await g.locator(f'#mobile-nav [data-view={v}]').first.click(); await g.wait_for_timeout(1300); print(v); [print('  ',x) for x in await g.evaluate("__s")]
    print(await g.evaluate("[...document.fonts].map(f=>f.family+' '+f.weight+' '+f.status).filter(x=>!/unloaded/.test(x))")); await b.close()
asyncio.run(main())
