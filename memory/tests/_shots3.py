import asyncio,io,sys,os,glob,random
from _shots_lib import *
from playwright.async_api import async_playwright
U={'hoop':'https://treesh.app/hoop'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE,args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for k,u in U.items():
      random.seed(4); c=await b.new_context(viewport={'width':1280,'height':800},geolocation={'latitude':33.749,'longitude':-84.388},permissions=['geolocation']); g=await c.new_page(); L=[]; await c.route('**/main.dac64603.js',lambda rt:rt.fulfill(path='/app/memory/hoop_fix/main.dac64603.js',content_type='text/javascript'))
      try: await g.goto(u,wait_until='domcontentloaded',timeout=40000)
      except Exception as e: print(k,str(e)[:90])
      await g.wait_for_timeout(9000); seen={}
      async def snap(w):
        try: a=Image.open(io.BytesIO(await g.screenshot(timeout=20000))).convert('RGB')
        except Exception as e: print('snap',str(e)[:60]); return
        if ImageStat.Stat(a.convert('L')).stddev[0]>4 and all(diff(a,x)>2.2 for x,_ in L): L.append((a,w))
      await snap('open')
      for i in range(34):
        if len(L)>=12: break
        try: B=await g.evaluate("()=>[...document.querySelectorAll('button,a,[role=button],[role=tab],[onclick],input[type=text],[class*=card],[class*=cell],[class*=tile],[class*=opt],canvas')].map(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width<12||x<0||y<0||x>innerWidth||y>innerHeight)return null;const t=document.elementFromPoint(x,y);return t&&(e===t||e.contains(t))?[(e.innerText||e.ariaLabel||e.tagName).trim().slice(0,30),x,y]:null}).filter(Boolean)")
        except Exception: B=[]
        B=[x for x in B if not re.search(r'sign|log ?in|delete|reset|share|exit|quit|sound|mute|treesh\.app',x[0],re.I)]; B.sort(key=lambda x:(seen.get(x[0],0),0 if GO.search(x[0]) else 1,random.random()))
        if i==0: print(k,'controls',[x[0] for x in B][:8])
        if B: x=B[0]; seen[x[0]]=seen.get(x[0],0)+1; await g.mouse.click(x[1],x[2]); w=x[0]
        else: await g.mouse.click(random.randint(300,980),random.randint(200,680)); w='tap'
        if i%5==4: await g.keyboard.type(str(random.randint(1,9)))
        await g.wait_for_timeout(1500); await snap(w)
      for i,(a,w) in enumerate(L): a.save(f'{OUT}/raw_{k}_{i}.png')
      print(k,len(L),[w[:14].replace('\n',' ') for _,w in L],flush=True); await c.close()
asyncio.run(main())
