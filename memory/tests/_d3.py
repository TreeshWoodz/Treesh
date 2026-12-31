import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,er=await open_ctx(p,b,True); ev=pg.evaluate
    for i in ['newyear','blackhistory']:
      await ev("i=>{LS.set('treesh_holiday',{mode:'keep',keep:i});__holi.sync();navigate('library')}",i); await pg.wait_for_timeout(1500)
      print(i,await ev("()=>{const s=document.querySelector('header .topbar-surface > span:first-child'),im=s.querySelector('img'),e=s.querySelector('.hd-lg');return [im.offsetWidth,im.src.slice(-8),e&&e.style.cssText,s.outerHTML.slice(-260),getComputedStyle(s).display,document.getElementById('nav-notif').innerText.slice(0,60)]}"))
    await ev("window.scrollTo(0,0)"); y=await ev("()=>{document.querySelector('[data-testid=lib-view-list]').scrollIntoView({block:'center'});return scrollY}"); await ev("document.querySelector('[data-testid=lib-view-list]').click()"); await pg.wait_for_timeout(500); print('listview scroll',y,await ev("scrollY"))
    await b.close()
asyncio.run(main())
