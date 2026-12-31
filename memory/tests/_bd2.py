import asyncio
from _t43h import async_playwright, EXE, open_ctx
from PIL import Image
J="""()=>{const a=document.querySelector('#np .np9-art');if(!a)return 'no art';const c=getComputedStyle(a),f=getComputedStyle(a,'::after');return JSON.stringify({cls:a.className,html:document.documentElement.className.match(/hd-\\S+/g),kids:[...a.children].map(e=>{const r=e.getBoundingClientRect(),k=getComputedStyle(e);return [e.tagName,e.className.toString().slice(0,60),k.opacity,k.zIndex,k.borderRadius,Math.round(r.x),Math.round(r.y),Math.round(r.width)]}),ov:c.overflow,rad:c.borderRadius,tf:c.transform,contain:c.contain,anim:c.animationName,after:[f.content,f.opacity,f.inset,f.borderImageSource.slice(0,30),f.zIndex,f.display],par:[a.parentElement.className,getComputedStyle(a.parentElement).overflow]})}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g,er=await open_ctx(p,b,True); w=g.wait_for_timeout
    S=Image.new('RGB',(6*260,2*446),'white'); n=0
    async def shot():
      nonlocal n; await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB').resize((254,440)),(n%6*260,n//6*446)); n+=1
    await g.evaluate("()=>{LS.set('treesh_holiday',{mode:'keep',keep:'halloween'});__holi.sync();playSong(SONGS.find(s=>/Still I Rise/.test(s.title)))}"); await w(700); await g.evaluate("closeNP()"); await w(1200)
    await g.locator('[data-testid=mini-player-expand-button]').first.click(); await w(1500)
    Q="()=>{const f=document.querySelector('#np [data-testid=np-holiday-frame]'),a=document.querySelector('#np .np9-art img');if(!f)return null;const r=f.getBoundingClientRect(),q=a.getBoundingClientRect();return [r.x-q.x,r.y-q.y,r.width-q.width,r.height-q.height].map(v=>+v.toFixed(1)).join()+' el '+(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)||{}).tagName+' vis '+f.checkVisibility()}"
    for t in range(4): print('rest',t*2,await g.evaluate(Q)); await w(2000)
    await shot(); await g.evaluate("audio.pause()"); await w(1200); print('paused',await g.evaluate(Q)); await shot()
    for st in ['circle','spin','vinyl','polaroid','glass','pulse']: await g.evaluate("s=>npSetStyle(s,true)",st); await w(900); await shot(); print(st,await g.evaluate(Q))
    await g.evaluate("npSetStyle('default',true)")
    for h in ['pride','holidays','valentines','newyear']: await g.evaluate("i=>{LS.set('treesh_holiday',{mode:'keep',keep:i});__holi.sync();renderNP()}",h); await w(700); await shot()
    await g.evaluate("LS.set('treesh_holiday',{mode:'keep',keep:'pride',player:false});__holi.sync();renderNP()"); await w(400); print('off',await g.evaluate(Q)); print(er[:3]); S.save('shots/bd2.png')
    await g.evaluate("LS.set('treesh_holiday',{mode:'off'});__holi.sync();playSong(SONGS.filter(s=>s.explicit).sort((a,b)=>b.title.length-a.title.length)[0])"); await w(600); await g.evaluate("()=>{if(!document.querySelector('#np .np9')){state.npOpen=true;renderNP()}}"); await w(1200)
    print(await g.evaluate("[document.querySelector('#np [data-testid=np-title]').className,document.querySelectorAll('[data-testid=np-explicit-tag]').length]")); await g.screenshot(path='shots/exp_long.png',clip={'x':0,'y':400,'width':390,'height':264}); await b.close()
asyncio.run(main())
