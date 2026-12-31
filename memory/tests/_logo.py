import asyncio
from _t43h import async_playwright, EXE, open_ctx
from PIL import Image
O='/app/memory/tests/shots/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,er=await open_ctx(p,b,True); d,dg,e2=await open_ctx(p,b,False); ids=await pg.evaluate("__holi.list.map(h=>h.id)"); S=Image.new('RGB',(1500,len(ids)*175),'#fff')
    for n,i in enumerate(ids):
      for g in (pg,dg): await g.evaluate("i=>{LS.set('treesh_holiday',{mode:'keep',keep:i});__holi.sync();navigate('library')}",i)
      for t in range(3):
        await pg.wait_for_timeout(1100); await pg.screenshot(path=O+'z.png',clip={'x':10,'y':8,'width':130,'height':66}); S.paste(Image.open(O+'z.png').convert('RGB').resize((330,168)),(t*335,n*175))
      await pg.screenshot(path=O+'z.png',clip={'x':200,'y':585,'width':185,'height':74}); S.paste(Image.open(O+'z.png').convert('RGB').resize((330,132)),(1005,n*175)); 
      await dg.screenshot(path=O+'z.png',clip={'x':0,'y':20,'width':150,'height':80}); S.paste(Image.open(O+'z.png').convert('RGB').resize((150,80)),(1340,n*175)); await dg.screenshot(path=O+'z.png',clip={'x':0,'y':760,'width':150,'height':80}); S.paste(Image.open(O+'z.png').convert('RGB').resize((150,80)),(1340,n*175+85))
    S.save(O+'logos.png'); print(er[:3],e2[:3]); await b.close()
asyncio.run(main())
