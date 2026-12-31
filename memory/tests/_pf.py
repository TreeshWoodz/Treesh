import asyncio,sys,json
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(**{**p.devices['iPhone 11'],'default_browser_type':None} if False else {k:v for k,v in p.devices['iPhone 11'].items() if k!='default_browser_type'})
    await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+""";localStorage.setItem('treesh_holiday','{"mode":"off"}');
     window.__T={};const _si=setInterval;window.setInterval=(f,ms,...a)=>{const k=ms+'|'+String(f).slice(0,90).replace(/\\s+/g,' ');const o=__T[k]=__T[k]||{n:0,t:0};return _si(function(){const s=performance.now();try{return f.apply(this,arguments)}finally{o.n++;o.t+=performance.now()-s}},ms,...a)};
     window.__R={};const _rf=requestAnimationFrame;window.requestAnimationFrame=f=>_rf(t=>{const s=performance.now();f(t);const k=String(f).slice(0,90).replace(/\\s+/g,' ');const o=__R[k]=__R[k]||{n:0,t:0};o.n++;o.t+=performance.now()-s});
     window.__LT=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__LT.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']});""")
    g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':3}); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000)
    print('boot ms',await g.evaluate("Math.round(performance.now())"),'long',await g.evaluate("__LT.filter(x=>x[1]>120)")); await g.wait_for_timeout(2500)
    await g.evaluate("for(const k in __T)__T[k]={n:0,t:0};for(const k in __R)__R[k]={n:0,t:0};__LT.length=0"); 
    await s.send('Performance.enable'); m=lambda r:{x['name']:x['value'] for x in r['metrics']}
    a=m(await s.send('Performance.getMetrics')); await g.wait_for_timeout(5000); z=m(await s.send('Performance.getMetrics')); print('IDLE 5s',{k:round((z[k]-a[k])*1000) for k in ('TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration')},'nodes',z['Nodes'])
    print('RAF',await g.evaluate("JSON.stringify(Object.entries(__R).filter(x=>x[1].n>5).map(x=>[x[0],x[1].n,Math.round(x[1].t)]))"))
    print('ANIM',await g.evaluate("JSON.stringify(Object.entries(document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().endTime===Infinity).reduce((o,a)=>{const t=a.effect.target,r=t.getBoundingClientRect(),k=(a.animationName||'waapi')+(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth||!r.width?' OFF':'');o[k]=(o[k]||0)+1;return o},{})))"))
    for v in ['library','artists','settings','home']:
      await g.evaluate("__LT.length=0"); d=await g.evaluate("v=>{const s=performance.now();navigate(v);return Math.round(performance.now()-s)}",v); await g.wait_for_timeout(1300); print(v,'sync',d,'long',await g.evaluate("__LT.map(x=>x[1])"))
    await g.evaluate("playSong(SONGS.find(s=>/Still I Rise/.test(s.title)))"); await g.wait_for_timeout(2500)
    a=m(await s.send('Performance.getMetrics')); await g.wait_for_timeout(5000); z=m(await s.send('Performance.getMetrics')); print('PLAY 5s',{k:round((z[k]-a[k])*1000) for k in ('TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration')})
    print('TIMERS',await g.evaluate("JSON.stringify(Object.entries(__T).map(x=>[x[0],x[1].n,+x[1].t.toFixed(1)]).sort((a,b)=>b[2]-a[2]).slice(0,12))"),'count',await g.evaluate("Object.keys(__T).length")); print(er[:3]); await b.close()
asyncio.run(main())
