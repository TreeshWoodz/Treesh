import asyncio
from _mad import *
OV="()=>{const W=document.documentElement.clientWidth,bad=[...document.querySelectorAll('#ica *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)&&!e.closest('.icl-f')}).map(e=>(e.dataset.testid||e.className||e.tagName)+'').slice(0,5);const bar=[...document.querySelectorAll('#mobile-nav,header .topbar-surface,header')].filter(e=>e.offsetHeight&&!e.closest('#ica')).map(e=>e.id||'header');return {h1:document.querySelector('#ica h1').textContent,scroll:document.documentElement.scrollWidth-W,bad,bar:[...new Set(bar)],bg:getComputedStyle(document.getElementById('ica')).backgroundColor}}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((360,740),(390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user'); print('==',w); await g.evaluate("sbUser=()=>null;navigate('artists')"); await g.wait_for_timeout(700); await T(g,'icon-apply-open').click(); await g.wait_for_selector('#ica h1',timeout=15000); await g.wait_for_timeout(1400)
      print(await g.evaluate(OV)); await g.screenshot(path=f'/app/test_reports/ic0_{w}.png'); await T(g,'icon-apply-kind-model').click(); print('model perks',await g.locator('.icl-p h2').all_inner_texts()); await g.evaluate("scrollTo(0,700)"); await g.wait_for_timeout(300); await g.screenshot(path=f'/app/test_reports/ic1_{w}.png')
      await T(g,'icon-apply-start').click(); await g.wait_for_timeout(600); print('signed out -> auth',await g.locator('#modal2 input').count()>0); await g.evaluate("closeModal();document.getElementById('modal2').innerHTML='';sbUser=()=>({id:'u',email:'a@b.co',user_metadata:{}})")
      await T(g,'icon-apply-start').click(); await g.wait_for_timeout(500); V={'name':'Test','legal':'T T','birthday':'1999-02-02','location':'Atlanta','height':'5\'9'}
      for s in range(8):
        o=await g.evaluate(OV); print(' ',o['h1'],o['scroll'],o['bad'],o['bar']); 
        if s in(0,1): await g.screenshot(path=f'/app/test_reports/ic{2+s}_{w}.png')
        for k,v in V.items():
          if await T(g,'icon-apply-'+k).count(): await T(g,'icon-apply-'+k).fill(v)
        for x in await g.locator('#ica select').all(): await x.select_option(index=1)
        if await g.locator('#ica .ica-chips').count(): await g.locator('#ica .ica-chips button').nth(0).click()
        if s==2: await g.evaluate("renderView()"); await g.wait_for_timeout(300); print('   survives refresh',await g.locator('#ica h1').inner_text())
        if await T(g,'icon-apply-add-photos').count():
          async with g.expect_file_chooser() as f: await T(g,'icon-apply-add-photos').click()
          await (await f.value).set_files('/app/single_html/treesh_logo.png'); await g.wait_for_timeout(900)
        if await T(g,'icon-apply-ok-true').count(): break
        await T(g,'icon-apply-next').click(); await g.wait_for_timeout(300)
      await g.evaluate("history.back()"); await g.wait_for_timeout(500); print('phone back ->',await g.evaluate("[state.view,(document.querySelector('#ica h1')||{}).textContent]"),g.er); await c.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
