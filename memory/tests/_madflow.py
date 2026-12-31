import asyncio,re
from _mad import *
PUT="""([s,v])=>{const e=MAD.H.root.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}"""
async def put(g,d):
  for k,v in d.items(): await g.evaluate(PUT,[k,v])
async def jc(g,s): await g.evaluate("s=>MAD.H.root.querySelector(s).click()",s)
async def res(g,R,n,label):
  await g.wait_for_timeout(1300); m=await g.locator('#mad-host .modal-wrap h2').all_inner_texts(); t=await g.locator('#mad-host .toast').all_inner_texts(); bad=await g.evaluate("[...MAD.H.root.querySelectorAll('.field.invalid .err')].map(e=>e.textContent)")
  print(f'{label:16}',m,'|',R.log[n:][:4],'|',t[-1:],bad or ''); 
  for _ in range(3):
    if not await g.evaluate("MAD.H.layered()"): break
    await g.keyboard.press('Escape'); await g.wait_for_timeout(300)
async def tool(g,k): await g.evaluate("k=>madOpen({type:'tool',tool:k})",k); await g.wait_for_timeout(700)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); w,h=1440,900
    R=Repo(signed=False); c,g=await app(b,w,h,R); await tool(g,'settings'); await g.wait_for_timeout(4500)
    if not await T(g,'settings-passcode-input').count(): await tool(g,'settings')
    await T(g,'settings-passcode-input').fill('wrong pass'); await T(g,'settings-signin-btn').click(); await g.wait_for_timeout(500); print('wrong:',await g.locator('#mad-host .toast').last.inner_text())
    await T(g,'settings-passcode-input').click(); await g.keyboard.press('Control+A'); await g.keyboard.type('correct-horse-1'); await g.keyboard.press('Enter'); await g.wait_for_timeout(1200); print('right:',await g.locator('#mad-host .toast').last.inner_text(),await g.evaluate("MAD.H.api.role()")); await g.keyboard.press('Escape'); await g.wait_for_timeout(1500)
    I='https://ik.imagekit.io/treesh/IMG_7235.png'
    await tool(g,'new-song'); n=len(R.log); await jc(g,'#publish'); await res(g,R,n,'song empty')
    await tool(g,'new-song'); await T(g,'input-title').count(); await put(g,{'#f-title':'Test Anthem','#f-artist':'Frainz','#f-genre':'pop','#f-mp3':'https://res.cloudinary.com/treesh/video/upload/a.mp3','#f-cover':I}); n=len(R.log); await jc(g,'#publish'); await res(g,R,n,'song PR')
    print('  in branch:',any('Test Anthem' in (x.get('content/songs.html')or'') for x in R.br.values()))
    await g.evaluate("madOpen({type:'song',title:MAD.H.api.state.catalog.songs[3].title,artist:MAD.H.api.state.catalog.songs[3].artist})"); await g.wait_for_timeout(1200); print('edit deep link:',await g.locator('#mad-host #edit-name').inner_text()); 
    await put(g,{'#f-bio':'Edited bio zz'}); await jc(g,'.mode-seg [data-mode="live"]'); n=len(R.log); await jc(g,'#publish'); await res(g,R,n,'song edit live'); print('  main has edit:','Edited bio zz' in (R.br['main'].get('content/songs.html')or''))
    await jc(g,'.mode-seg [data-mode="pr"]')
    await tool(g,'new-artist'); n=len(R.log); await T(g,'artist-save-btn').click(); await res(g,R,n,'artist empty')
    await tool(g,'new-artist'); await put(g,{'#a-name':'Nova Test','#a-role':'Singer','#a-location':'Atlanta','#a-photo':I,'#a-bg':I,'#a-bio':'Hi there','#a-birthday':'April 2, 1999'}); n=len(R.log); await T(g,'artist-save-btn').click(); await res(g,R,n,'artist PR')
    await tool(g,'new-model'); await T(g,'model-photo-link-input').fill(I); await T(g,'model-photo-add-link-btn').click(); await put(g,{'[data-mk="name"]':'Mo Test','#mm-height':"5'9"}); await g.evaluate("(()=>{const s=MAD.H.root.querySelector('[data-mk=division]');if(s&&s.options){s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}))}})()"); n=len(R.log); await T(g,'model-save-btn').click(); await res(g,R,n,'model PR')
    await tool(g,'new-post'); await T(g,'post-title-input').fill('Hello Woodz'); await T(g,'post-markdown-input').click(); await g.keyboard.type('Some words here'); await g.keyboard.press('Control+A'); await g.keyboard.press('Control+b'); await g.wait_for_timeout(200); print('bold:',(await T(g,'post-markdown-input').input_value())[:40]); n=len(R.log); await T(g,'post-publish-btn').click(); await res(g,R,n,'post PR')
    await tool(g,'projects'); await g.locator('#mad-host #view-projects [data-testid^="project-card"], #mad-host #view-projects [data-proj], #mad-host #view-projects [data-key]').first.click(); await g.wait_for_timeout(900); n=len(R.log); await T(g,'project-publish-btn').click(); await res(g,R,n,'project PR')
    await tool(g,'whatsnew'); await T(g,'wn-new-popup-btn').click(); await g.wait_for_timeout(500); await T(g,'wn-popup-title-input').fill('Test pop'); await T(g,'wn-popup-sub-input').fill('sub'); await T(g,'wn-icon-btn').first.click() if await T(g,'wn-icon-btn').count() else None; 
    await T(g,'wn-popup-add-item-btn').click(); await g.wait_for_timeout(300); await T(g,'wn-item-title-input-0').fill('One'); await T(g,'wn-item-desc-input-0').fill('Desc'); n=len(R.log); await T(g,'wn-apply-btn').click(); await g.wait_for_timeout(700); print('wn after apply:',await g.locator('#mad-host .toast').all_inner_texts(),await T(g,'wn-publish-btn').is_visible())
    await T(g,'wn-publish-btn').click(); await res(g,R,n,'whatsnew PR')
    # lyrics studio typing + space
    await tool(g,'lyrics'); await g.locator('#mad-host .lyr-item').first.click(); await g.wait_for_timeout(1500); print('lyrics lines:',await g.locator('#mad-host #lyr-body .lr').count())
    # review
    await tool(g,'prs'); await g.wait_for_timeout(600); print('PR rows:',await g.locator('#mad-host [data-testid^="pr-row"]').count(),'open',sum(x['state']=='open' for x in R.prs)); await g.keyboard.press('Escape')
    # leave + come back keeps work; app shortcuts do not fire
    await tool(g,'new-song'); await T(g,'input-title').fill('keep me') if await T(g,'input-title').is_visible() else await put(g,{'#f-title':'keep me'}); await T(g,'mad-back-btn').click(); await g.wait_for_timeout(500); print('closed',await g.evaluate("[madShown(),document.documentElement.classList.contains('tr-lock-html')]")); await tool(g,'compose'); print('kept:',await g.evaluate("MAD.H.root.querySelector('#f-title').value"))
    await tool(g,'settings'); await T(g,'settings-signout-btn').click(); await g.wait_for_timeout(900); print('signed out role',repr(await g.evaluate("MAD.H.api.role()")))
    print('miss',R.miss,'err',g.er); await c.close()
    # Icon role: verified -> auto sign in, limited tools, submits for review
    R=Repo(role=None,signed=False); c,g=await app(b,390,844,R,role='user'); await g.evaluate("madIconId=()=>'1';sb.auth.getSession=async()=>({data:{session:{access_token:'t',expires_at:9e9}}});madOpen({})"); await g.wait_for_timeout(8000)
    print('ICON role',await g.evaluate("[MAD.H.api.role(),MAD.H.root.querySelector('mad-body').className]"),await g.locator('#mad-host .tour-card').count()); await g.screenshot(path='shots/icon.png')
    for _ in range(3): await g.keyboard.press('Escape'); await g.wait_for_timeout(300)
    await g.evaluate("madOpen({type:'artist',id:'1'})"); await g.wait_for_timeout(1200); await put(g,{'#a-bio':'My new bio'}); n=len(R.log); await jc(g,'#a-save'); await res(g,R,n,'icon edits page'); print('tiles',await g.evaluate("(()=>{const d=document.createElement('div');d.innerHTML=madTiles(false);return [...d.querySelectorAll('button')].map(b=>b.dataset.madTool)})()"),'err',g.er); await c.close()
    # not verified -> ask for access
    R=Repo(role=None,signed=False); R.verified=False; c,g=await app(b,390,844,R,role='user'); await g.evaluate("sb.auth.getSession=async()=>({data:{session:{access_token:'t',expires_at:9e9}}});navigate('artists')"); await g.wait_for_timeout(900); await T(g,'icon-claim-page').click(); await g.wait_for_selector('#mad-host [data-testid=icon-access-select]',timeout=20000); await T(g,'icon-access-select').select_option(index=2); await T(g,'icon-access-note').fill('its me'); await T(g,'icon-access-send-btn').click(); await g.wait_for_timeout(700); print('ACCESS',R.reqs[0].get('artistId'),R.reqs[0].get('note'),'err',g.er); await c.close()
    # GitHub sign-in return + application hand-off
    R=Repo(); c,g=await app(b,1440,900,R,extra='?signin=github'); await g.wait_for_timeout(6000); print('GH return: shown',await g.evaluate("[madShown(),location.search]"),await g.locator('#mad-host .toast').all_inner_texts()); await g.evaluate("madClose()")
    for k,D in (('artist',{'name':'App Artist','role':'Rapper','location':'Miami','bio':'yo'}),('model',{'name':'App Model','height':'175','categories':['Runway']})):
      await g.evaluate("([k,d])=>{icvSign=async()=>['http://localhost:3000/treesh_logo.png'];_adm={apps:[{id:1,kind:k,data:d,photos:[1]}]};icvMad(1)}",[k,D]); await g.wait_for_timeout(3500); print('APPLICATION',k,await g.evaluate("k=>{const r=MAD.H.root,q=s=>(r.querySelector(s)||{}).value;return k=='artist'?[q('#a-name'),q('#a-role'),q('#a-bio')]:[q('[data-mk=name]'),q('#mm-height'),r.querySelectorAll('#m-photos .m-ph').length]}",k)); await g.keyboard.press('Escape'); await g.wait_for_timeout(500); await g.evaluate("_adm=null;madClose()")
    print('err',g.er,R.miss); await b.close()
if __name__=="__main__": asyncio.run(main())
