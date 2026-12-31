import asyncio,sys
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for hol in ('off','pride'):
      c=await b.new_context(**p.devices['iPhone 13']); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday',JSON.stringify(%s));"%('{mode:"off"}' if hol=='off' else '{mode:"keep",keep:"pride"}')+"""
      window.__F=[];window.__LT=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__LT.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']})}catch(e){}
      (function f(t){const s=document.getElementById('app-splash');if(s)__F.push([Math.round(t),s.getAnimations().some(a=>a.playState==='running'&&a.effect.getKeyframes()[0].opacity==='1')?.5:1,s.className]);else if(__F.length&&!window.__gone)window.__gone=t;requestAnimationFrame(f)})(0);""")
      g=await c.new_page(); s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':4}); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("window.__gone",timeout=60000); await g.wait_for_timeout(1500)
      print(hol,await g.evaluate("""()=>{const A=__F.filter(x=>x[1]<1&&x[0]>0),t0=A.length?A[0][0]:0,out=A[0],B=A.map((x,i)=>i?x[0]-A[i-1][0]:0);return JSON.stringify({goneAt:Math.round(__gone),outAt:out&&out[0],fadeStart:t0,frames:A.length,maxGap:Math.max(...B),gaps:B.filter(x=>x>40),op:A.filter((x,i)=>i%4==0).map(x=>x[1]),long:__LT.filter(x=>x[0]+x[1]>(out?out[0]:t0)-300&&x[0]<__gone+1200)})}""")); await c.close()
    await b.close()
asyncio.run(main())
