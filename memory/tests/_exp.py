import asyncio,sys
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g,er=await open_ctx(p,b,True)
    await g.evaluate("()=>{LS.set('treesh_holiday',{mode:'off'});__holi.sync();playSong(SONGS.find(s=>/Still I Rise/.test(s.title)));state.npOpen=true;renderNP()}"); await g.wait_for_timeout(1200)
    J="(()=>{const h=document.querySelector('#np [data-testid=np-title]'),e=h.querySelector('[data-testid=np-explicit-tag]'),r=e&&e.getBoundingClientRect();return [h.className,h.textContent,h.scrollWidth,h.clientWidth,r&&[r.x,r.y,r.width,r.height],document.querySelectorAll('[data-testid=np-explicit-tag]').length]})()"
    print(await g.evaluate(J))
    await g.screenshot(path='shots/exp_'+(sys.argv[1] if len(sys.argv)>1 else 'a')+'.png',clip={'x':0,'y':400,'width':390,'height':264})
    await g.evaluate("()=>{playSong(SONGS.filter(s=>s.explicit).sort((a,b)=>b.title.length-a.title.length)[0]);renderNP()}"); await g.wait_for_timeout(1200); print(await g.evaluate(J)); await g.screenshot(path='shots/exp_long.png',clip={'x':0,'y':400,'width':390,'height':264}); print(er[:3]); await b.close()
asyncio.run(main())
