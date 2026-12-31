import asyncio
from _t43h import async_playwright, EXE, open_ctx
from PIL import Image
src=open('_pill.py').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g,er=await open_ctx(p,b,True); w=g.wait_for_timeout
    await g.evaluate("()=>{LS.set('treesh_holiday',{mode:'off'});__holi.sync();const s=SONGS.find(s=>s.lyrics&&s.lyrics.length>12&&s.lyrics.some(l=>l.sec&&/:/.test(l.sec)));playSong(s);state.npOpen=true;state.showLyrics=true;renderNP()}"); await w(1500)
    await g.evaluate("()=>{const s=curSong(),i=s.lyrics.findIndex((l,i)=>i>5&&l.sec&&/:/.test(l.sec));_perfKey='x';updatePerformer(s.lyrics[i].sec);updatePerformer=()=>{};document.querySelector('#np-lyrics').scrollTop=230}"); await w(1200)
    print(await g.evaluate("()=>{audio.pause();window.scrollLyricTo=()=>{};const p=document.querySelector('#np-performer .perf-swap'),r=p.getBoundingClientRect(),o=[];for(let e=p;e&&e!==document.documentElement;e=e.parentElement){const k=getComputedStyle(e);o.push([e.id||e.className.slice(0,40),k.position,k.zIndex,k.transform.slice(0,20),k.willChange,k.contain,k.isolation,k.animationName,k.maskImage.slice(0,12),k.webkitMaskImage.slice(0,12),k.perspective,k.viewTransitionName,k.overflow,k.containerType,k.borderRadius])}const L=document.querySelector('#np-lyrics'),k=getComputedStyle(L);return document.documentElement.className+'\\n'+o.map(x=>JSON.stringify(x)).join('\\n')+'\\nLY '+[k.position,k.zIndex,k.maskImage.slice(0,60),k.willChange,k.transform]}"))
    S=Image.new('RGB',(4*305,4*85)); T=['']
    for n,t in enumerate(T):
      await g.evaluate("t=>{let s=document.getElementById('tt');if(!s){s=document.createElement('style');s.id='tt';document.head.append(s)}s.textContent=t}",t); await g.evaluate("()=>{document.querySelector('#np-lyrics').scrollTop=230}"); await w(700); await g.evaluate("()=>{document.querySelector('#np-lyrics').scrollTop=230}"); await w(120); await g.screenshot(path='shots/z.png',clip={'x':43,'y':120,'width':300,'height':80}); S.paste(Image.open('shots/z.png').convert('RGB').resize((300,80)),(n%4*305,n//4*85))
    S.crop((0,0,300,80)).resize((900,240)).save('shots/pill2.png'); print('bg',await g.evaluate("[getComputedStyle(document.querySelector('.perf-swap')).backgroundColor,document.documentElement.classList.contains('vt-on')]")); await g.evaluate("()=>{window.__v=[];const o=new MutationObserver(()=>__v.push(document.documentElement.classList.contains('vt-on')));o.observe(document.documentElement,{attributes:true});document.startViewTransition(()=>{})}"); await w(1500); print('vt',await g.evaluate("[__v,document.documentElement.classList.contains('vt-on'),getComputedStyle(document.querySelector('#np-lyric-region')).viewTransitionName]"),er[:3]); await b.close()
asyncio.run(main())
