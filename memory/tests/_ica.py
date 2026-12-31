import asyncio,glob,json
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
MOCK="""()=>{window.__apps=[];window.__up={};const U={id:'u1',email:'nova@x.co'};state.sbUser=U;const S={from:()=>({upload:async(p,b)=>{__up[p]=URL.createObjectURL(b);return{error:null}},remove:async()=>({}),createSignedUrls:async ps=>({data:ps.map(p=>({signedUrl:__up[p]})),error:null})})};
 Object.defineProperty(sb,'storage',{get:()=>S,configurable:true});
 const o=sxRpc;sxRpc=async(f,a)=>{if(f==='icon_apply'){__apps.unshift({id:__apps.length+1,kind:a.app_kind,status:'new',data:a.app,photos:a.pics,username:'nova',created_at:new Date().toISOString()});return{ok:true}}if(f==='icon_apply_mine')return __apps.map(x=>({id:x.id,kind:x.kind,status:x.status,reply:x.reply}));if(f==='staff_applications')return __apps;if(f==='staff_application_set'){const x=__apps.find(y=>y.id===a.app_id);x.status=a.new_status;x.reply=a.msg;return{ok:true}}return []};stRole=()=>'admin';stStaff=()=>true}"""
async def fill(g,d):
  for k,v in d.items():
    e=g.locator(f'[data-testid="icon-apply-{k}"]'); t=await e.evaluate("e=>e.tagName")
    if t=='SELECT': await e.select_option(v,force=True)
    else: await e.fill(v)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); app=None
    for w,h,kind in [(414,896,'model'),(1440,900,'artist')]:
      c=await b.new_context(viewport={'width':w,'height':h}); g=await c.new_page(); er=[]; g.on('console',lambda m:print('  LOG',m.text[:200]) if 'icon apply' in m.text else None); g.on('pageerror',lambda e:er.append(str(e)[:160])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(9000)
      k=g.get_by_text('Skip',exact=True)
      if await k.count(): await k.first.click()
      await g.wait_for_timeout(1500); await g.evaluate(MOCK); await g.evaluate("closeModal();navigate('artists')"); await g.wait_for_timeout(1000); await g.screenshot(path=f'shots/i0_{w}.png')
      await g.click('[data-testid=icon-apply-open]'); await g.click(f'[data-testid=icon-apply-kind-{kind}]')
      await g.click('[data-testid=icon-apply-next]'); print(w,'empty errors',await g.locator('.ica-e').count())
      await fill(g,{'name':'Nova Reign','legal':'N. Okafor','birthday':'2012-01-05' if kind=='model' else '1999-04-02','location':'Atlanta, GA'}); await g.locator('[data-testid=icon-apply-birthday]').blur(); await g.wait_for_timeout(200)
      print('guardian asked',await g.locator('[data-testid=icon-apply-guardian]').count()); await g.screenshot(path=f'shots/i1_{w}.png')
      if kind=='model': await g.locator('[data-testid=icon-apply-birthday]').fill('2000-01-05'); await g.locator('[data-testid=icon-apply-birthday]').blur(); await g.wait_for_timeout(200)
      await g.click('[data-testid=icon-apply-next]')
      if kind=='model':
        await fill(g,{'division':'Women','experience':'New face'}); await g.click('[data-testid=icon-apply-categories-runway]'); await g.click('[data-testid=icon-apply-next]'); await fill(g,{'height':"5'9",'bust':'34 in','waist':'66 cm'}); await g.click('[data-testid=icon-apply-next]'); await fill(g,{'hair-color':'Black','instagram':'@nova'}); await g.click('[data-testid=icon-apply-next]')
      else:
        await fill(g,{'role':'Singer','track':'not a link','bio':'From Atlanta.'}); await g.click('[data-testid=icon-apply-genres-pop]'); await g.click('[data-testid=icon-apply-next]'); print('bad link',await g.inner_text('[data-testid=icon-apply-error-track]')); await fill(g,{'track':'https://youtu.be/abc'}); await g.click('[data-testid=icon-apply-next]'); await fill(g,{'cashapp':'$nova'}); await g.click('[data-testid=icon-apply-next]')
      async with g.expect_file_chooser() as fc: await g.click('[data-testid=icon-apply-add-photos]')
      await (await fc.value).set_files(['/tmp/ph0.jpg','/tmp/ph1.jpg']); await g.wait_for_selector('.ica-pics img'); await g.wait_for_timeout(400); await g.click('[data-testid=icon-apply-next]'); await g.click('[data-testid=icon-apply-next]'); print('no consent',await g.inner_text('[data-testid=icon-apply-error]'))
      await g.check('[data-testid=icon-apply-ok-true]'); await g.check('[data-testid=icon-apply-ok-photos]'); await g.screenshot(path=f'shots/i2_{w}.png'); await g.click('[data-testid=icon-apply-next]'); await g.wait_for_timeout(1500); print('SENDERR',await g.evaluate("[(document.querySelector('[data-testid=icon-apply-error]')||{}).textContent,ICA&&ICA.done,ICA&&ICA.busy,!!sbUser()]")); await g.wait_for_selector('[data-testid=icon-apply-sent]',timeout=3000); await g.click('[data-testid=icon-apply-done]'); await g.wait_for_timeout(500)
      print('status',(await g.inner_text(f'[data-testid=icon-apply-status-{kind}]')).replace('\n',' | '),'| draft kept',await g.evaluate("localStorage.icap_draft||''")); a=await g.evaluate('__apps[0].data'); print({k:a.get(k) for k in('height','bust','waist','role','genres','categories')})
      await g.evaluate("admOpen('apps')"); await g.wait_for_timeout(900); await g.locator('.icd summary').click(); await g.wait_for_timeout(600); print('admin photos',await g.locator('.icd-p img').count()); await g.screenshot(path=f'shots/i3_{w}.png')
      await g.click('[data-testid=admin-app-accept-1]'); await g.wait_for_timeout(700); print('accepted',await g.evaluate('__apps[0].status'))
      await g.evaluate("window.open=()=>({set location(u){window.__to=u},close(){}});icvMad(1)"); await g.wait_for_timeout(400); print('to',await g.evaluate('window.__to'))
      m=await c.new_page(); me=[]; m.on('pageerror',lambda e:me.append(str(e)[:160])); await m.goto('http://localhost:3000/tools/mad.html#application',wait_until='commit'); await m.wait_for_timeout(4500); print('locked: form opened before sign-in?',await m.locator('.drawer').count(),'| kept',await m.evaluate("!!localStorage.mad_application"))
      await m.route('**/session*',lambda r:r.fulfill(json={'signedIn':True,'role':'admin','login':'x'})); await m.reload(wait_until='commit'); await m.wait_for_timeout(3500); await m.wait_for_timeout(2800)
      print('MAD',await m.evaluate("""k=>k==='model'?['m-name','m-division','mm-height','mm-bust','m-hair-color','m-birthday'].map(i=>(document.getElementById(i)||{}).value).concat([[...document.querySelectorAll('[data-chip].on')].map(e=>e.dataset.chip).join(),document.querySelectorAll('#m-photos .m-ph').length]):['a-name','a-role','a-location','a-bio','a-cashapp','a-birthday'].map(i=>(document.getElementById(i)||{}).value).concat([document.querySelectorAll('.drop.has-file').length])""",kind),'left behind',await m.evaluate("localStorage.mad_application||''"),me[:2]); await m.screenshot(path=f'shots/i4_{w}.png'); await m.close()
      await g.evaluate("admClose()"); await g.wait_for_timeout(500); await g.evaluate("openProfile();state.settingsEditProfile=true;renderProfile()"); await g.wait_for_timeout(1300); await g.screenshot(path=f'shots/i5_{w}.png'); await g.evaluate("closeProfile();ntcOpen(null,true)"); await g.wait_for_timeout(1200); await g.screenshot(path=f'shots/i6_{w}.png')
      if 0:
        await g.evaluate("ntcClose()"); await g.wait_for_timeout(500); await g.evaluate("ntcOpen(null)"); await g.wait_for_timeout(1200); await g.click('[data-testid=topbar-profile-menu]'); await g.wait_for_timeout(400); print('menu',await g.evaluate("[...document.querySelectorAll('#pfb .pfb-mi')].map(e=>e.textContent.trim())")); n=await g.evaluate('ntAll().length'); await g.locator('#pfb .pfb-mi',has_text='Clear all').click(); await g.wait_for_timeout(500); print('clear all',n,'->',await g.evaluate('ntAll().length'))
      print('err',er); await c.close()
    S=Image.new('RGB',(1500,960),'white')
    for i in range(7): S.paste(Image.open(f'shots/i{i}_414.png').convert('RGB').resize((210,455)),(i*214,0))
    for j,i in enumerate((1,3,5,6)): S.paste(Image.open(f'shots/i{i}_1440.png').convert('RGB').resize((370,231)),((j%4)*375,470))
    for j,i in enumerate((0,2,4)): S.paste(Image.open(f'shots/i{i}_1440.png').convert('RGB').resize((370,231)),(j*375,712))
    S.save('shots/ic.png'); await b.close()
asyncio.run(main())
