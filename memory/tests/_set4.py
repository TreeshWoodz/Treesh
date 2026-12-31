import asyncio,glob
from playwright.async_api import async_playwright
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); g=await b.new_page(viewport={'width':414,'height':896}); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("closeModal();state.view='settings'")
    for t,k,n in [('lyrics','settings-lyrics|artist',1500),('lyrics','settings-clean',1500),('audio','settings-sleep',900),('layout','settings-navigation',0),('alerts','settings-notifications',0),('account','sb-account-card',1500),('lyrics','settings-perf',0),('voice','settings-voice',0),('access','settings-accessibility',0)]:
      await g.evaluate("t=>{state.settingsTab=t;state.setOpen='';renderView()}",t); await g.locator(f'.st-sec[data-setk="{k}"] .st-h').click(); await g.wait_for_timeout(250)
      print('##',k,await g.evaluate("""([k,n])=>{const B=document.querySelector('.st-sec[data-setk="'+k+'"] .st-b');const cut=e=>e?e.outerHTML.replace(/<svg.*?<\\/svg>/gs,'<svg/>').replace(/\\s+/g,' '):'none';if(n)return cut(B).slice(0,n);const q={'settings-navigation':'.lg-sel','settings-notifications':'.pu-card','settings-perf':'[data-testid*="perf"][role=switch],.pps-set [role=switch]:last-of-type','settings-voice':'.p-3.border,.rounded-2xl','settings-accessibility':'h3'}[k];const e=B.querySelector(q);return cut(k==='settings-navigation'||k==='settings-accessibility'?e&&e.parentElement:e).slice(0,700)}""",[k,n]))
    await b.close()
asyncio.run(main())
