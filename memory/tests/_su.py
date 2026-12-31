import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user'); A=[]
      async def au(rt):
        u=rt.request.url; d=rt.request.post_data_json if rt.request.post_data else {}; A.append((u.split('/auth/v1')[1][:60],d.get('email'))); e=d.get('email') or ''
        if '/signup' in u: return await rt.fulfill(status=200,json={'id':'u1','email':e,'identities':[] if e.startswith('taken') else [{'id':'1'}],'confirmation_sent_at':'2026-12-31T00:00:00Z','aud':'authenticated','created_at':'2026-12-31T00:00:00Z','app_metadata':{},'user_metadata':{}})
        if '/token' in u: return await rt.fulfill(status=400,json={'code':'email_not_confirmed','error_code':'email_not_confirmed','msg':'Email not confirmed'})
        if '/resend' in u: return await rt.fulfill(status=200,json={}) if len([x for x in A if 'resend' in x[0]])==1 else await rt.fulfill(status=429,json={'code':'over_email_send_rate_limit','error_code':'over_email_send_rate_limit','msg':'email rate limit exceeded'})
        if '/verify' in u: return await rt.fulfill(status=403,json={'code':'otp_expired','error_code':'otp_expired','msg':'Token has expired or is invalid'})
        await rt.fulfill(status=200,json={})
      await c.route('**/auth/v1/**',au); await g.evaluate("sbUser=()=>null;sbAuthOpen('signup')"); await g.wait_for_timeout(600)
      ids=await g.locator('#modal2 input').evaluate_all("e=>e.map(x=>[x.id,x.type,x.dataset.testid])")
      if w<800: print(ids)
      async def go(em):
        for i,t,d in ids:
          if t=='email' or 'email' in (i or ''): await g.fill('#'+i,em)
          elif t=='password': await g.fill('#'+i,'Passw0rd!x')
          elif t=='text': await g.fill('#'+i,'tester99')
          elif t=='checkbox': await g.check('#'+i)
        await g.locator('#modal2 [type=submit]').first.click(); await g.wait_for_timeout(900)
      M=lambda: g.evaluate("(document.getElementById('sb-msg')||{}).textContent")
      await go('jo@gmial.com'); print(w,'typo:',await M(),len(A))
      await go('taken@x.co'); print('taken:',await M()); await g.evaluate("sbAuthRender('signup')")
      await go('new@x.co'); print('sent:',(await g.locator('#modal2').inner_text()).replace('\n',' ')[:330]); await g.screenshot(path=f'shots/su_{w}.png')
      print('resend disabled',await T(g,'sb-auth-resend').is_disabled()); await g.evaluate("_sbSentAt=0"); await g.wait_for_timeout(1300)
      await T(g,'sb-auth-resend').click(); await g.wait_for_timeout(700); print('resent:',await M()); await g.evaluate("_sbSentAt=0"); await g.wait_for_timeout(1300); await T(g,'sb-auth-resend').click(); await g.wait_for_timeout(700); print('limit:',await M())
      await T(g,'sb-auth-code').fill('123456'); await T(g,'sb-auth-code-submit').click(); await g.wait_for_timeout(700); print('bad code:',await M())
      await g.evaluate("sbAuthRender('signin')"); ids=[x for x in await g.locator('#modal2 input').evaluate_all("e=>e.map(x=>[x.id,x.type,x.dataset.testid])")]; await go('new@x.co'); print('signin unconfirmed:',await T(g,'sb-auth-sent').get_attribute('data-mode'),'err',g.er)
      await g.evaluate("""()=>{closeModal();document.getElementById('modal2').innerHTML='';sbUser=()=>({id:'u',email:'a@b.co',user_metadata:{}});stRole=()=>'admin';const d=document.createElement('div');d.id='zz';d.style='position:fixed;inset:0;z-index:9999';d.innerHTML=sbAccountCardHtml('account');document.body.append(d)}"""); await T(g,'admin-open-mad').click(); await g.wait_for_timeout(4000); print('settings button opens window',await g.evaluate("madShown()")); await c.close()
    await b.close()
asyncio.run(main())
