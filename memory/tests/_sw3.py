import asyncio,json,collections
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},device_scale_factor=2,is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(4000)
    await g.evaluate("closeModal()"); s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':4}); ev=[]; done=asyncio.Event()
    s.on('Tracing.dataCollected',lambda d:ev.extend(d['value'])); s.on('Tracing.tracingComplete',lambda d:done.set())
    await g.locator('#mobile-nav [data-view=artists]').first.click(); await g.wait_for_timeout(2500)
    await s.send('Tracing.start',{'transferMode':'ReportEvents','traceConfig':{'includedCategories':['devtools.timeline','disabled-by-default-devtools.timeline','disabled-by-default-devtools.timeline.stack','disabled-by-default-devtools.timeline.invalidationTracking']}})
    await g.wait_for_timeout(100); await g.locator('#mobile-nav [data-view=studios]').first.click(); await g.wait_for_timeout(1800); await s.send('Tracing.end'); await done.wait()
    ck=[e for e in ev if e['name']=='EventDispatch' and e['args']['data'].get('type')=='click']; t0=ck[0]['ts'] if ck else min(e['ts'] for e in ev if e.get('ts'))
    pid=ck[0]['pid'] if ck else None
    C=collections.Counter()
    for e in sorted(ev,key=lambda e:e.get('ts',0)):
      if e.get('pid')!=pid or 'dur' not in e: continue
      C[e['name']]+=e['dur']
      if e['dur']>5000 and e['name'] not in('RunTask','ThreadControllerImpl::RunTask'):
        a=e.get('args',{}); d=a.get('data') or a.get('beginData') or {}; st=(d.get('stackTrace') or [{}]); 
        print(round((e['ts']-t0)/1000),e['name'],round(e['dur']/1000),'n=',a.get('elementCount',''),' < '.join(f"{x.get('functionName')}:{x.get('lineNumber')}" for x in st[:4]) if st[0] else d.get('functionName',''),d.get('lineNumber',''))
    I=collections.Counter()
    for e in ev:
      if 'nvalidat' in e['name'] and e.get('pid')==pid and 0<e['ts']-t0<900000:
        d=e['args'].get('data',{}); st=d.get('stackTrace') or []
        I[(round((e['ts']-t0)/20000)*20,e['name'][:34],str(d.get('nodeName'))[:70],str(d.get('reason') or d.get('extraData') or '')[:60],str(d.get('invalidatedSelectorId') or d.get('changedClass') or d.get('changedAttribute') or d.get('changedPseudo') or '')[:30],d.get('subtree'),' < '.join(f"{x.get('functionName')}:{x.get('lineNumber')}" for x in st[:3]))]+=1
    for k,v in sorted(I.items(),key=lambda x:x[0][0]):
      if k[5] or 'html' in k[2].lower() or 'body' in k[2].lower(): print(v,k)
    print([(k,round(v/1000)) for k,v in C.most_common(14)])
    print('running anims',await g.evaluate("(()=>{const m={};document.getAnimations().filter(a=>a.playState==='running').forEach(a=>{const k=(a.animationName||a.transitionProperty||'waapi')+' '+(a.effect.target.id||a.effect.target.className.toString().slice(0,30))+' '+(a.effect.pseudoElement||'')+' '+a.effect.getKeyframes().flatMap(f=>Object.keys(f)).filter(k=>!/offset|easing|composite/i.test(k)).filter((x,i,l)=>l.indexOf(x)===i).join();m[k]=(m[k]||0)+1});return JSON.stringify(m)})()")); await b.close()
asyncio.run(main())
