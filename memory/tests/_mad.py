import asyncio,glob,sys,json
from playwright.async_api import async_playwright
from _madrepo import Repo
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
async def app(b,w,h,repo,role='admin',extra=''):
  c=await b.new_context(viewport={'width':w,'height':h},has_touch=w<800); await c.route('**/api/github**',repo); g=await c.new_page(); g.er=[]
  g.on('pageerror',lambda e:g.er.append(str(e)[:200])); g.on('console',lambda m:g.er.append('C '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text and 'CORS' not in m.text else None)
  await g.goto('http://localhost:3000/index.html'+extra,wait_until='commit'); await g.wait_for_timeout(8000)
  await g.evaluate("r=>{ if(r) stRole=()=>r; const o=sxRpc; sxRpc=async(f,a)=>{ if(/^staff_|^icon_apply_mine/.test(f)) return []; return o(f,a); }; closeModal(); }",role); await g.wait_for_timeout(500); return c,g
T=lambda g,t:g.locator(f'[data-testid="{t}"]')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(1440,900),(390,844)]:
      R=Repo(); c,g=await app(b,w,h,R); print('=====',w)
      await g.evaluate("admOpen('mad')"); await g.wait_for_timeout(1200); print('tiles',await g.locator('[data-mad-tool]').count()); await g.screenshot(path=f'shots/m0_{w}.png')
      await T(g,'mad-tool-catalog').click(); await g.wait_for_selector('#mad-host',state='attached'); await g.wait_for_timeout(5000)
      await g.screenshot(path=f'shots/m1_{w}.png')
      print('songs',await g.locator('#mad-host .song').count(),'icons left',await g.locator('#mad-host i[data-lucide]').evaluate_all("e=>e.map(x=>x.dataset.lucide)"),'hscroll',await g.evaluate("(()=>{const H=MAD.H.root.querySelector('mad-html');return [H.scrollWidth,H.clientWidth]})()"))
      for v in ['new-song','lyrics','projects','artists','models','blog','whatsnew','bulk','new-artist','new-model','new-post','review','prs','drafts','search','settings']:
        await g.evaluate("v=>madOpen({type:'tool',tool:v})",v); await g.wait_for_timeout(900)
        s=await g.evaluate("""()=>{const r=MAD.H.root,vis=[...r.querySelectorAll('.view')].find(x=>!x.hidden),d=r.querySelector('.drawer,.modal-wrap');return [vis&&vis.id,d&&(d.dataset.testid||(d.firstElementChild||{}).dataset?.testid),r.querySelectorAll('i[data-lucide]').length,MAD.H.root.querySelector('mad-html').scrollWidth>innerWidth]}"""); print(f'{v:11}',s)
        await g.screenshot(path=f'shots/mt_{v}_{w}.png')
        if s[1]: await g.keyboard.press('Escape'); await g.wait_for_timeout(350); 
        if await g.evaluate("MAD.H.layered()"): print('   still open after Esc')
      print('misses',R.miss,'err',g.er); 
      await g.evaluate("history.back()"); await g.wait_for_timeout(700); print('back closes',await g.evaluate("[madShown(),!!document.getElementById('adm-root')]"))
      await c.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
