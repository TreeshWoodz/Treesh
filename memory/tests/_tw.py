import asyncio,re,glob
from playwright.async_api import async_playwright
EXE=glob.glob('/pw-browsers/chromium_headless_shell-*/*/*')
EXE=[x for x in EXE if x.endswith('headless_shell') or x.endswith('headless-shell')][-1]
SIG="""()=>{const o={};document.querySelectorAll('#view [data-testid], nav [data-testid], header [data-testid]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&!(e.dataset.testid in o))o[e.dataset.testid]=[Math.round(r.width),Math.round(r.height)]});return o}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); sel=set()
    for w,h in ((414,896),(1440,900)):
      R={}
      for f in ('_cdn.html','index.html'):
        c=await b.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce'); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}');Math.random=()=>.5"); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:160]))
        if f=='index.html': await g.route('**/cdn.tailwindcss.com/**',lambda r:r.abort())
        await g.goto('http://localhost:3000/'+f,wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("try{closeModal()}catch(e){}")
        views=await g.evaluate("[...new Set([...document.documentElement.innerHTML.matchAll(/data-view=\"([a-z-]+)\"/g)].map(m=>m[1]))]")
        views=sorted(set(views)|{'home','library','lyrics','game','settings','profile','search','things','artists'})
        for v in views:
          try: await g.evaluate("v=>{state.view=v;renderView();scrollTo(0,0)}",v)
          except Exception as e: print('view fail',f,v,str(e)[:100]); continue
          await g.wait_for_timeout(900); R[(f,v)]=await g.evaluate(SIG)
          if v in('home','settings','game'): await g.screenshot(path=f'shots/tw_{f[:4]}_{v}_{w}.png')
        print(w,f,'views',views,'err',er[:3])
        if f=='_cdn.html':
          sel|=set(await g.evaluate("[...document.styleSheets].filter(s=>{try{return [...s.cssRules].some(r=>/--tw-/.test(r.cssText))&&s.ownerNode.textContent.includes('tailwindcss v3')}catch(e){return 0}}).flatMap(s=>{const o=[];const f=l=>[...l].forEach(r=>{if(r.selectorText)o.push(r.selectorText);if(r.cssRules&&r.type===4)f(r.cssRules)});f(s.cssRules);return o})"))
        await c.close()
      for (f,v),a in R.items():
        if f!='_cdn.html': continue
        n=R.get(('index.html',v),{}); d=[(k,a[k],n.get(k)) for k in a if n.get(k) is None or max(abs(a[k][0]-n[k][0]),abs(a[k][1]-n[k][1]))>2]
        print(' ',v,len(a),'diff',len(d),d[:4])
    g=await b.new_page(); await g.set_content('<style>'+open('/tmp/tw_out.css').read()+'</style>')
    have=set(await g.evaluate("(()=>{const o=[];const f=l=>[...l].forEach(r=>{if(r.selectorText)o.push(r.selectorText);if(r.cssRules&&r.type===4)f(r.cssRules)});f(document.styleSheets[0].cssRules);return o})()"))
    print('cdn selectors',len(sel),'static',len(have),'missing',[s for s in sel if s not in have][:40]); await b.close()
asyncio.run(main())
