import asyncio,sys,json,collections
from _t43h import async_playwright, EXE, init, db, PROF
T=int(sys.argv[1]) if len(sys.argv)>1 else 4
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},device_scale_factor=2,is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); er=[]; g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(4000)
    await g.evaluate("closeModal();window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']})")
    s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':T}); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval',{'interval':500}); await s.send('Performance.enable')
    M=lambda r:{x['name']:x['value'] for x in r['metrics']}
    for rnd in range(2):
     for v in ['artists','studios','games','home']:
      loc=g.locator(f'#mobile-nav [data-view={v}]').first
      if not await loc.count(): print('no',v); continue
      await g.evaluate("__lt.length=0;window.__t0=performance.now()"); m0=M(await s.send('Performance.getMetrics')); await s.send('Profiler.start'); await loc.click(); await g.wait_for_timeout(2500); pr=(await s.send('Profiler.stop'))['profile']; m1=M(await s.send('Performance.getMetrics'))
      print('\n##',rnd,v,'long',await g.evaluate("__lt.map(x=>[Math.round(x[0]-__t0),x[1]])"),{k:round((m1[k]-m0[k])*1000) for k in ('ScriptDuration','LayoutDuration','RecalcStyleDuration','TaskDuration')},{k:m1[k]-m0[k] for k in('LayoutCount','RecalcStyleCount')})
      if rnd==0: continue
      N={n['id']:n for n in pr['nodes']}; par={}
      for n in pr['nodes']:
        for k in n.get('children',[]): par[k]=n['id']
      self_=collections.Counter(); tot=collections.Counter()
      for i,d in zip(pr['samples'],pr['timeDeltas']):
        nm=lambda n:n['callFrame']['functionName']+':'+str(n['callFrame']['lineNumber'])
        self_[nm(N[i])]+=d; seen=set(); k=i
        while k: 
          q=nm(N[k]); 
          if q not in seen: tot[q]+=d; seen.add(q)
          k=par.get(k)
      f=lambda C:' '.join(f'{k}={v//1000}' for k,v in C.most_common(26) if not k.startswith(('(idle','(root','(program')))
      print('SELF',f(self_)); print('TOT',f(tot))
    print(er[:3]); await b.close()
asyncio.run(main())
