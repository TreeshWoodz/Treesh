import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,er=await open_ctx(p,b,True); ev=pg.evaluate
    print(await ev("()=>[typeof __holi, __holi.sync.toString().slice(0,60), localStorage.getItem('treesh_holiday')]"))
    await ev("()=>{LS.set('treesh_holiday',{mode:'keep',keep:'pride'});}"); print(await ev("()=>{try{__holi.sync()}catch(e){return e.stack} return [localStorage.getItem('treesh_holiday'),JSON.stringify(__holi.prefs()),__holi.cur&&__holi.cur.id,document.documentElement.className,document.querySelectorAll('.hd-lg').length]}")); print(await ev("()=>[...document.querySelectorAll('header .topbar-surface > *')].slice(0,2).map(e=>e.outerHTML.slice(0,260))")); await ev("navigate('library')"); print(await ev("document.documentElement.className")); await pg.wait_for_timeout(1200); print(await ev("[document.documentElement.className,document.querySelectorAll('.hd-lg').length,(document.querySelector('.hd-lg')||{outerHTML:''}).outerHTML,localStorage.getItem('treesh_holiday')]")); await pg.screenshot(path='shots/z2.png',clip={'x':0,'y':0,'width':390,'height':200}); print(er)
    await b.close()
asyncio.run(main())
