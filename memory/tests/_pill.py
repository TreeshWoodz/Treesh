import asyncio,sys
from _t43h import async_playwright, EXE, open_ctx
J="""()=>{const p=document.querySelector('#np-performer .perf-swap');if(!p)return 'no pill';const c=getComputedStyle(p),o=[];for(let e=p.parentElement;e&&e!==document.body;e=e.parentElement){const k=getComputedStyle(e),b=k.backdropFilter;if(k.filter!=='none'||+k.opacity<1||k.maskImage!=='none'||k.clipPath!=='none'||(b&&b!=='none')||/filter|opacity|mask/.test(k.willChange)||k.mixBlendMode!=='normal')o.push([e.id||e.className.slice(0,60),k.filter,k.opacity,k.maskImage.slice(0,40),b,k.willChange])}return JSON.stringify({cls:p.className.slice(0,60),bg:c.backgroundColor,bf:c.backdropFilter,wk:c.webkitBackdropFilter,op:c.opacity,fil:c.filter,html:p.outerHTML.slice(0,600),anc:o,root:document.querySelector('#np .np9').className,saved:localStorage.getItem('treesh_perf_opts')})}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g,er=await open_ctx(p,b,True); w=g.wait_for_timeout
    print(await g.evaluate("()=>{LS.set('treesh_holiday',{mode:'off'});__holi.sync();const s=SONGS.find(s=>s.lyrics&&s.lyrics.length>12&&s.lyrics.some(l=>l.sec&&/:/.test(l.sec)));playSong(s);state.npOpen=true;state.showLyrics=true;renderNP();return s.title}")); await w(1500)
    await g.evaluate("()=>{const s=curSong(),i=s.lyrics.findIndex((l,i)=>i>5&&l.sec&&/:/.test(l.sec));_perfKey='x';updatePerformer(s.lyrics[i].sec);window.__sec=s.lyrics[i].sec;updatePerformer=()=>{};const q=document.querySelector('#np-lyrics');q.scrollTop=230}"); await w(1500); print(await g.evaluate(J)); await g.screenshot(path=f"shots/pill_{sys.argv[1]}.png",clip={'x':0,'y':0,'width':390,'height':330}); print(er[:3]); await b.close()
asyncio.run(main())
