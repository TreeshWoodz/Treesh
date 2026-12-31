import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
FR="n=>new Promise(r=>{let L=[],l=performance.now(),k=0;const f=t=>{L.push(Math.round(t-l));l=t;++k<n?requestAnimationFrame(f):r(L.slice(2).sort((a,b)=>a-b)[(n-2)>>1])};requestAnimationFrame(f)})"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    c=await b.new_context(**p.devices['iPhone 13']); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); s=await c.new_cdp_session(g); await g.goto('http://localhost:3000/_sbtest.html'); await g.wait_for_timeout(7000)
    try: await g.evaluate("closeModal()")
    except Exception: pass
    await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
    print('idle Home median frame ms',await g.evaluate(FR,40))
    for n,js in [('stars canvas off',"document.getElementById('stars').style.display='none'"),('orbs off',"document.getElementById('gl-orbs').style.display='none'"),('all animations paused',"document.getAnimations().forEach(a=>a.pause())"),('app hidden',"document.getElementById('app').style.visibility='hidden'")]:
      await g.evaluate(js+";0"); print(n,await g.evaluate(FR,40))
    # splash alone, app covered
    await g.close(); g=await c.new_page(); s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':4}); await g.goto('about:blank'); print('blank page',await g.evaluate(FR,40)); await b.close()
if __name__=="__main__": asyncio.run(main())
