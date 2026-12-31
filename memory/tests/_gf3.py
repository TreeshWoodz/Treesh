import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g=await app(b,390,844,Repo(),role='user'); s=await c.new_cdp_session(g)
    async def body(rt):
      try:
        r=await rt.fetch(url=rt.request.url.replace('http://localhost:3000/live','https://treesh.app')); await rt.fulfill(response=r)
      except Exception as e: await rt.abort()
    await c.route('**/live/**',body)
    try: await s.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':59,'bottom':34}}); print('insets on')
    except Exception as e: print('no override',str(e)[:80])
    for u in ['privacy.html','support.html','live/games/nects','live/games/frea','live/games/chainz']:
      for fix in (0,1):
        await g.evaluate("([u,f])=>{window.__o=window.__o||gfiSync;gfiSync=f?window.__o:()=>{};state.gameFrame={key:'x',name:'x',url:u,min:false};renderGameFrame()}",[u,fix]); await g.wait_for_timeout(5000)
        print(u,'fixed' if fix else 'before',await g.evaluate("""()=>{const f=document.getElementById('gf-frame'),d=f.contentDocument,P=d.createElement('div');P.style.cssText='position:fixed;padding-top:env(safe-area-inset-top)';d.body.append(P);const env=f.contentWindow.getComputedStyle(P).paddingTop;P.remove();let n=0,t=0;for(const s of d.styleSheets){try{(function w(L){for(const r of L){if(r.style&&/safe-area-inset-top/.test(r.style.cssText))n++;if(r.style&&/--gf-sa/.test(r.style.cssText))t++;if(r.cssRules)w(r.cssRules)}})(s.cssRules)}catch(e){}}const s=document.querySelector('.gf-shell').getBoundingClientRect(),r=f.getBoundingClientRect();return {envInFrame:env,topRulesLeft:n,bodyPadTop:f.contentWindow.getComputedStyle(d.body).paddingTop,bottomGap:s.bottom-r.bottom}}"""))
    await g.evaluate("gameFrameToggleMin()"); print('shrunk',await g.evaluate("document.getElementById('gf-frame').contentDocument.documentElement.style.cssText.slice(-60)")); print(g.er[:4]); await b.close()
if __name__=="__main__": asyncio.run(main())
