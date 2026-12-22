import asyncio
from _t43h import async_playwright, EXE, open_ctx
from _vs import MK
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    await pg.evaluate("openImageStudioFree(); openVideoStudio(vsNew('16:9'))"); await pg.wait_for_timeout(600)
    u=await pg.evaluate(MK,2)
    await pg.evaluate("async a=>{ await vsFiles([new File([await (await fetch(a)).blob()],'A.webm',{type:'video/webm'})]); await vsAddSong(vsSongs()[0].id); }",u); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("[...document.querySelectorAll('.vs-wave')].map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect(); return [c.width,c.height,c.position,r.width,r.height,e.getAttribute('style'),e.getAttribute('viewBox')]})"))
    print(await pg.evaluate("[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch(e){return []}}).flatMap(r=>r.cssRules?[r,...r.cssRules]:[r]).filter(r=>r.selectorText&&r.style&&(r.style.width||r.style.height)&&document.querySelector('.vs-wave').matches(r.selectorText)).map(r=>r.cssText.slice(0,200))"))
    await pg.evaluate("vsDo(()=>{const [w,h]=VS_AR['1:1'];Object.assign(_vs.p,{ar:'1:1',w,h});setTimeout(vsFit,0)})"); await pg.wait_for_timeout(300)
    print(await pg.evaluate("[document.getElementById('vs-cv').width,document.getElementById('vs-cv').height,_vs.p.w,_vs.p.h]"))
    pg2=await ctx.new_page(); await pg2.goto('http://localhost:3000/studio/photocap.html'); await pg2.wait_for_timeout(6000); print(pg2.url, await pg2.evaluate("[!!document.querySelector('.isa'), typeof openVideoStudio, document.title]"))
    await b.close()
asyncio.run(main())
