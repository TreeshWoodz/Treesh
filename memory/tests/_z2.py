import asyncio,glob
from playwright.async_api import async_playwright
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
HIT="""sel=>{const P=document.querySelector(sel);if(!P)return 'MISSING';const r=P.getBoundingClientRect(),bad={};let n=0;for(let i=1;i<10;i++)for(let j=2;j<13;j++){const x=r.left+r.width*i/10,y=Math.max(0,r.top)+Math.min(innerHeight,r.height)*j/14;if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;n++;const e=document.elementFromPoint(x,y);if(!e||P.contains(e))continue;let q=e;while(q.parentElement&&q.parentElement!==document.body)q=q.parentElement;bad[q.id||q.className]=(bad[q.id||q.className]||0)+1}return Object.keys(bad).length?JSON.stringify(bad)+'/'+n:'on top'}"""
L={'none':'','lyric game':"document.querySelector('#modal').innerHTML='';startGame(SONGS[0].id)",'this or that':'startTot()','notifications':"document.querySelector('[data-testid*=notif]')&&0;(typeof ntOpen==='function'?ntOpen:window.openNotifCenter||(()=>{state.view='home'}))()",'player':'playSong(SONGS[0],SONGS);state.npOpen=true;renderNP()','queue':'state.queueOpen=true;renderQueue()','search':'openSearch()','confirm':"openConfirm({title:'t',msg:'m',ok:()=>{}})",'game frame':'openGameFrame(Object.keys(GAME_BY_KEY)[0])','lyricflow':'openLyricStudio(SONGS[0].id)','karaoke':'kkPick()'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(414,896),(1440,900)]:
      g=await b.new_page(viewport={'width':w,'height':h}); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(8000)
      await g.evaluate("closeModal();sxRpc=async()=>({username:'zed',display_name:'Zed',friends:2,relation:'none',data:{favorites:[]},locked:[]})")
      for n,js in L.items():
        try: await g.evaluate("()=>{"+js+"}")
        except Exception as e: print(w,n,'OPEN ERR',str(e)[:110]); continue
        await g.wait_for_timeout(700); o=[]
        for sel,op,cl in [('#profile-panel','openProfile()','closeProfile()'),('#sx-root .sx-panel',"sxOpenProfile('zed')",'sxClose()')]:
          await g.evaluate("()=>{"+op+"}"); await g.wait_for_timeout(1000); o.append(await g.evaluate(HIT,sel)); u=await g.evaluate("[...document.querySelectorAll('.pfz-under')].map(e=>e.id)"); await g.evaluate("()=>{openConfirm({title:'t',msg:'m',ok:()=>{}})}") if n in('none','player','queue') else None
          if n in('none','player','queue'): await g.wait_for_timeout(400); o.append('popup:'+str(await g.evaluate("()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return !!e&&!!e.closest('#modal,#modal2')}"))); await g.evaluate("()=>{closeModal();typeof closeModal2==='function'&&closeModal2()}"); await g.wait_for_timeout(300)
          await g.screenshot(path='shots/own.png') if n=='none' and w>1000 and 'panel' in sel and 'sx' not in sel else None; await g.evaluate("()=>{"+cl+"}"); await g.wait_for_timeout(800); o+= [u,await g.evaluate("document.querySelectorAll('.pfz-under').length")]
        print(w,n,o); (await g.evaluate('()=>{openProfile()}'),await g.wait_for_timeout(900),await g.screenshot(path='shots/own.png'),await g.evaluate('()=>{closeProfile()}'),await g.wait_for_timeout(600)) if 0 else None
        await g.evaluate("()=>{closeModal();state.npOpen=false;renderNP();state.queueOpen=false;renderQueue();try{closeSearch()}catch(e){};state.gameFrame=null;try{renderGameFrame()}catch(e){};document.querySelectorAll('#kk-root,#nt-root').forEach(e=>e.remove());document.querySelector('#ls').innerHTML=''}"); await g.wait_for_timeout(400)
      await g.close()
    await b.close()
asyncio.run(main())
