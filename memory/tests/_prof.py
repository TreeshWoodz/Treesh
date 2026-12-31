import asyncio,json,collections
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(**p.devices['iPhone 13']); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
    ev=[]; s.on('Tracing.dataCollected',lambda d:ev.extend(d['value'])); done=asyncio.Event(); s.on('Tracing.tracingComplete',lambda d:done.set())
    await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_selector('#app-splash.sp-go',timeout=40000); await g.wait_for_function("document.querySelector('#view > *')",timeout=40000)
    await s.send('Tracing.start',{'categories':'devtools.timeline,disabled-by-default-devtools.timeline','transferMode':'ReportEvents'}); await g.wait_for_function("!document.getElementById('app-splash')",timeout=40000); await s.send('Tracing.end'); await done.wait()
    T=collections.Counter(); N=collections.Counter(); F=collections.Counter()
    for e in ev:
      if e.get('ph')=='X' and e.get('dur'):
        n=e['name']; T[n]+=e['dur']/1000; N[n]+=1
        if n in('FunctionCall','TimerFire','FireAnimationFrame'): d=e['args'].get('data',{}); F[(d.get('functionName'),d.get('lineNumber'))]+=e['dur']/1000
    print([(k,round(v),N[k]) for k,v in T.most_common(14)]); print([(k,round(v)) for k,v in F.most_common(10)])
    print('elements under app',await g.evaluate("document.querySelectorAll('#app *').length"),await g.evaluate("(()=>{const c={};document.getAnimations().forEach(a=>{const t=a.effect.target;const k=(a.animationName||'tr')+' '+(t.id||(t.getAttribute('class')||'').slice(0,24));c[k]=(c[k]||0)+1});return JSON.stringify(Object.entries(c).slice(0,14))})()"))
    await b.close()
asyncio.run(main())
