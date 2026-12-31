import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(1500)
    J="""()=>{const o=document.querySelector('[data-ob-shell]');if(!o)return 'no shell';const bad={};for(let x=.05;x<1;x+=.1)for(let y=.03;y<1;y+=.06){const e=document.elementFromPoint(innerWidth*x,innerHeight*y);if(e&&!o.contains(e)){let t=e;while(t.parentElement&&t.parentElement!==document.body)t=t.parentElement;const k=(t.id||t.className)+' z'+getComputedStyle(t).zIndex;bad[k]=(bad[k]||0)+1}}const k=getComputedStyle(o);return {bad,z:k.zIndex,bg:k.backgroundColor,bd:k.backdropFilter}}"""
    for nm,pre in [('plain',''),('profile',"openProfile();"),('player',"playSong(SONGS[0],SONGS);state.npOpen=true;renderNP();"),('visitor',"closeNP();sxOpenProfile('chelly');"),('fabs+eco',"sxClose();LS.set('treesh_voice_btn',true);vfSync();state.a11y.quickBtn=true;syncA11yQuick();document.documentElement.classList.add('eco');"),('perf',"document.documentElement.classList.add('perf-mode');")]:
      await g.evaluate("closeModal();"+pre); await g.wait_for_timeout(1600); await g.evaluate("onboard={step:0,nick:'',bday:'',avatar:''};renderOnboarding()"); await g.wait_for_timeout(1800); print(nm,await g.evaluate(J))
    await b.close()
asyncio.run(main())
