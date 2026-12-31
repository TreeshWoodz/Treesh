import asyncio,collections
from _t43h import async_playwright, EXE, init, db, PROF
def top(P,n=14):
  dt=P['timeDeltas']; N={x['id']:x for x in P['nodes']}; par={c:x['id'] for x in P['nodes'] for c in x.get('children',[])}; S=collections.Counter(); T=collections.Counter()
  for i,d in zip(P['samples'],dt):
    f=N[i]['callFrame']; S[f['functionName']+':'+str(f['lineNumber'])]+=d; seen=set(); j=i
    while j:
      f=N[j]['callFrame']; k=f['functionName']+':'+str(f['lineNumber'])
      if k not in seen: seen.add(k); T[k]+=d
      j=par.get(j)
  print(' SELF',[(k,round(v/1000)) for k,v in S.most_common(n)]); print(' TOTAL',[(k,round(v/1000)) for k,v in T.most_common(38) if k[0]!='('])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')")
    g=await c.new_page(); s=await c.new_cdp_session(g); await s.send('Profiler.enable'); await s.send('Profiler.start'); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000)
    print('BOOT'); top((await s.send('Profiler.stop'))['profile']); await g.wait_for_timeout(2500)
    await s.send('Profiler.start'); 
    for v in ['library','artists','settings','home']*2: await g.evaluate("v=>navigate(v)",v); await g.wait_for_timeout(700)
    print('NAV x8'); top((await s.send('Profiler.stop'))['profile']); await b.close()
asyncio.run(main())
