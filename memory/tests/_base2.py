import asyncio
from _t43h import async_playwright, EXE, open_ctx
from _base import FR
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,g,er=await open_ctx(p,b,True); s=await ctx.new_cdp_session(g)
    await g.evaluate("()=>{playSong(SONGS.find(s=>!s._user));state.npOpen=true;renderNP()}"); await g.wait_for_timeout(1500)
    print(await g.evaluate("()=>{const L=[];let e=document.elementFromPoint(195,240);while(e&&e.id!=='np'){const r=e.getBoundingClientRect(),c=getComputedStyle(e);L.push(e.tagName+' '+(e.dataset.testid||'')+' .'+(e.getAttribute('class')||'').slice(0,60)+' '+[r.left,r.top,r.width,r.height].map(Math.round)+' '+c.overflow+' '+c.position+' a='+getComputedStyle(e,'::after').content);e=e.parentElement}return L.slice(0,7)}")); await g.evaluate("closeNP()"); await g.wait_for_timeout(900)
    html=await g.evaluate("fetch('/_sbtest.html').then(r=>r.text()).then(t=>{const i=t.indexOf('<div id=\"app-splash\"');return t.slice(i,t.indexOf('<script>',i))})")
    await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
    for n,css in [('as is',''),('no grain','#app-splash::after{display:none!important}'),('no word filter','#app-splash .splash-word{filter:none!important}'),('no aura','.sp-aura{display:none!important}'),('no letter sheen','#app-splash .sp-c b{animation:none!important}'),('no filter+sheen+grain','#app-splash::after{display:none!important}#app-splash .splash-word{filter:none!important}#app-splash .sp-c b{animation:none!important}')]:
      await g.evaluate("([h,c])=>{document.getElementById('tst')?.remove();document.getElementById('app-splash')?.remove();const d=document.createElement('div');d.id='tst';d.innerHTML='<style>'+c+'</style>'+h;document.body.appendChild(d);document.getElementById('app-splash').classList.add('sp-go')}",[html,css]); await g.wait_for_timeout(1500); print(n,await g.evaluate(FR,30))
    await b.close()
asyncio.run(main())
