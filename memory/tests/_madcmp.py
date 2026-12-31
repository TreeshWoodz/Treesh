import asyncio
from _mad import *
from PIL import Image,ImageChops
JS="""(root)=>{const o={},n={};[...root.querySelectorAll('[data-testid]')].forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;const c=getComputedStyle(e),t=e.dataset.testid,k=t+'#'+(n[t]=(n[t]||0)+1);o[k]=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),c.fontFamily.slice(0,14),c.fontSize,c.color,c.backgroundColor,c.fontWeight,c.lineHeight]});return o}"""
OPEN="""([R,v])=>{const $=s=>R.querySelector(s),N={'new-song':['compose','#new-song'],'new-artist':['artists','#new-artist'],'new-model':['models','#new-model'],'new-post':['blog','#new-post'],bulk:['compose','#open-bulk']};}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(1440,900),(390,844)]:
      c,g=await app(b,w,h,Repo()); c2=await b.new_context(viewport={'width':w,'height':h},has_touch=w<800); await c2.route('**/api/github**',Repo()); r=await c2.new_page(); await r.goto('http://localhost:3000/_madref.html'); await g.evaluate("madOpen()"); await g.wait_for_timeout(7500)
      for z,rt in ((g,'MAD.H.root'),(r,'document')): await z.evaluate("R=>0",0); await z.keyboard.press('Escape')
      await g.wait_for_timeout(500)
      # expose same opener in the reference through its own buttons
      NAV={'catalog':'[data-testid=subnav-songs]','lyrics':None,'projects':'[data-testid=subnav-projects]','artists':'[data-testid=tab-artists]','models':'[data-testid=subnav-models]','blog':'[data-testid=tab-blog]','whatsnew':'[data-testid=tab-whatsnew]'}
      seq=[('home','[data-testid=tab-home]'),('moderation','[data-testid=tab-moderation]'),('compose','#side-new'),('bulk','#open-bulk'),('catalog','[data-testid=tab-catalog]'),('projects','[data-testid=subnav-projects]'),('artists','[data-testid=tab-artists]'),('new-artist','#new-artist'),('models','[data-testid=subnav-models]'),('new-model','#new-model'),('blog','[data-testid=tab-blog]'),('new-post','#new-post'),('whatsnew','[data-testid=tab-whatsnew]'),('prs','#open-prs'),('drafts','#open-drafts'),('review','#open-review'),('search','#open-search'),('settings','#open-settings')]
      for v,sel in seq:
        await g.evaluate("s=>MAD.H.root.querySelector(s).click()",sel); await r.evaluate("s=>document.querySelector(s).click()",sel)
        await g.wait_for_timeout(1300); await r.wait_for_timeout(100)
        A=await g.evaluate("("+JS+")(MAD.H.root)"); B=await r.evaluate("("+JS+")(document)")
        for x in ('mad-exit-btn#1','mad-back-btn#1','top-logo#1','brand-link#1'): A.pop(x,0); B.pop(x,0)
        d=[(k,A.get(k),B.get(k)) for k in B if A.get(k)!=B[k] ]; geo=[x for x in d if x[1] is None or any(abs(x[1][i]-x[2][i])>2 for i in range(4))]; sty=[x for x in d if x[1] and x[1][4:]!=x[2][4:]]; ex=[k for k in A if k not in B]
        await g.screenshot(path='shots/a.png'); await r.screenshot(path='shots/b.png'); df=ImageChops.difference(Image.open('shots/a.png').convert('L'),Image.open('shots/b.png').convert('L')); px=sum(df.histogram()[24:])/(w*h)*100
        print(f'{w} {v:10} n={len(B):3} moved={len(geo)} style={len(sty)} extra={ex[:3]} px={px:.1f}%',[x[0] for x in geo][:9],[x[0] for x in sty][:4]); v in('home','compose','artists') and await g.screenshot(path=f'shots/w_{v}_{w}.png')
        if v in('bulk','new-artist','new-model','new-post','prs','drafts','review','search','settings'):
          await g.keyboard.press('Escape'); await r.keyboard.press('Escape'); await g.wait_for_timeout(300)
          q="[...R.querySelectorAll('.drawer,.modal-wrap,.studio:not([hidden]),.lb,.tour-card')].map(e=>e.className)"; a=await g.evaluate("(R=>"+q+")(MAD.H.root)"); z=await r.evaluate("(R=>"+q+")(document)"); 
          if a or z: print('   after Esc app',a,'ref',z)
      print('err',g.er); await c.close(); await c2.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
