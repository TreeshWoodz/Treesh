import asyncio
from _mad import *
from _ine import form,save
OV="""t=>{const e=document.querySelector(`[data-testid="${t}"]`),r=e.getBoundingClientRect(),bad=[];e.querySelectorAll('input,textarea,select,button,label,h2,img').forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&(q.right>r.right+1||q.left<r.left-1))bad.push(x.dataset.testid||x.tagName)});const c=getComputedStyle(e.querySelector('input,textarea')),h=e.querySelector('h2');return {w:Math.round(r.width),h:Math.round(r.height),overflow:bad,small:[...e.querySelectorAll('button')].filter(b=>b.offsetHeight&&b.offsetHeight<40).map(b=>b.dataset.testid),color:c.color,bg:c.backgroundColor,h2:h&&h.offsetHeight?h.textContent:'hidden'}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((390,844),(1440,900)):
      R=Repo(); c,g=await app(b,w,h,R); 
      for th in ('dark','light'):
        await g.evaluate("t=>document.documentElement.classList.toggle('theme-light',t==='light')",th)
        sid=await g.evaluate("(()=>{const s=artistSongs('1')[0];navigate('song',s.id);return s.id})()"); await g.wait_for_timeout(700); await T(g,'song-page-edit').click(); await form(g,'editor-song-hero'); print(w,th,'song',await g.evaluate(OV,'editor-song-hero')); await g.screenshot(path=f'shots/z_song_{th}_{w}.png'); await T(g,'editor-song-hero').locator('[data-testid=edit-cancel]').click()
        await g.evaluate("wnOpen('lyricstudio')"); await g.wait_for_timeout(400); await T(g,'edit-news-btn').click(); await form(g,'editor-news-all'); await g.wait_for_timeout(500); print(w,th,'news',await g.evaluate(OV,'editor-news-all')); await g.screenshot(path=f'shots/z_news_{th}_{w}.png'); await g.evaluate("closeModal()")
      await g.evaluate("""()=>{sbUser=()=>({id:'u',email:'a@b.co',user_metadata:{}});state.sbUser=sbUser();}"""); print('account card opens window', await g.evaluate("(()=>{const d=document.createElement('div');d.innerHTML=sbAccountCardHtml()||'';return [...d.querySelectorAll('[data-act=mad-open]')].map(x=>x.textContent.trim())})()"))
      await g.evaluate("madOpen()"); await g.wait_for_timeout(1500); print('window',await g.evaluate("[madShown(),MAD.H.api.role()]"),g.er); await c.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
