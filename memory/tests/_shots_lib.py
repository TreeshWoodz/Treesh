import asyncio,sys,os,io,re
from _mad import *
from PIL import Image,ImageChops,ImageStat
OUT='/app/memory/game_shots'; os.makedirs(OUT,exist_ok=True)
GO=re.compile(r"^\W*(play|start|begin|continue|next|skip|got it|new game|quick play|solo|single|easy|normal|vs|let'?s|ok|enter|guest|ready|go|accept|i agree|i'?m |close|workouts?|drills?|games?|courts?|map|practice|classic|daily|how to|rules|settings|shop|stats|leader|profile|level|1 player|computer|pass)",re.I)
def diff(a,b): return ImageStat.Stat(ImageChops.difference(a.resize((160,100)).convert('L'),b.resize((160,100)).convert('L'))).mean[0]
def flat(a): return ImageStat.Stat(a.convert('L')).stddev[0]<7
async def one(b,k,u):
  c=await b.new_context(viewport={'width':1280,'height':800},geolocation={'latitude':33.749,'longitude':-84.388},permissions=['geolocation']); g=await c.new_page(); L=[]; seen=set()
  try: await g.goto(u,wait_until='load',timeout=45000)
  except Exception as e: print(k,'goto',str(e)[:80])
  await g.wait_for_timeout(5000)
  async def snap(w=''):
    try: a=Image.open(io.BytesIO(await g.screenshot(timeout=15000))).convert('RGB')
    except Exception: return
    if not flat(a) and all(diff(a,x)>5 for x,_ in L): L.append((a,w))
  await snap('open')
  for i in range(26):
    if len(L)>=12: break
    try:
      B=await g.evaluate("()=>[...document.querySelectorAll('button,a,[role=button],[onclick],.btn,.card,.tile,.cell')].map((e,i)=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=r.width>8&&r.height>8&&x>0&&y>0&&x<innerWidth&&y<innerHeight?document.elementFromPoint(x,y):null;return t&&(e===t||e.contains(t))&&!(e.href&&!e.href.includes(location.pathname))?[(e.innerText||e.ariaLabel||'').trim().slice(0,40),x,y]:null}).filter(Boolean)")
    except Exception: break
    B=[x for x in B if not re.search(r'sign|log ?in|delete|reset|share|treesh\.app|exit|quit|home|back|mute|sound',x[0],re.I)]
    P=[x for x in B if GO.search(x[0]) and (x[0],round(x[1]),round(x[2])) not in seen] or [x for x in B if (x[0],round(x[1]),round(x[2])) not in seen]
    if P: x=P[0]; seen.add((x[0],round(x[1]),round(x[2]))); await g.mouse.click(x[1],x[2]); w=x[0]
    else: await g.mouse.click(300+(i*137)%700,200+(i*91)%450); await g.keyboard.press(['ArrowRight','Space','ArrowDown','Enter'][i%4]); w='tap'
    await g.wait_for_timeout(1800); await snap(w)
  for i,(a,w) in enumerate(L): a.save(f'{OUT}/raw_{k}_{i}.png')
  print(k,len(L),[w[:18] for _,w in L],flush=True); await c.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE,args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c,g=await app(b,1280,800,Repo(),role='user')
    G=await g.evaluate("[...new Set(Object.values(GAME_BY_KEY))].map(x=>[x.key,x.url||'',!!x.soon,x.act||''])"); print(G,flush=True); await c.close()
    for k,u,s,a in G:
      if u and not s and u.startswith('http'):
        try: await asyncio.wait_for(one(b,k,u),150)
        except Exception as e: print(k,'ERR',str(e)[:100],flush=True)
if __name__=="__main__": asyncio.run(main())
