import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
S=Image.new('RGB',(5*420,900),'white'); n=0
async def main():
  global n
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}')"); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:160])); await g.route('**/cdn.tailwindcss.com/**',lambda r:r.abort())
    async def shot():
      global n
      await g.screenshot(path='shots/z6.png'); S.paste(Image.open('shots/z6.png').convert('RGB'),(n*420,0)); n+=1
    await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(8000); await g.evaluate("closeModal()")
    print('home woodz',await g.evaluate("/your woodz/i.test(document.getElementById('view').innerText)"))
    await g.evaluate("state.view='settings';renderView()"); await g.wait_for_timeout(800); await shot()
    seen=await g.evaluate("(()=>{let hit=[];for(const t of SET_TABS.map(x=>x[0])){state.settingsTab=t;renderView();if(/woodz on home|your woodz/i.test(document.getElementById('view').textContent))hit.push(t)}return hit})()"); print('settings woodz',seen)
    await g.evaluate("state.view='shop';renderView();scrollTo(0,0)"); await g.wait_for_timeout(1500); await shot(); print('ox',await g.evaluate("document.documentElement.scrollWidth-innerWidth"))
    fn=await g.evaluate("[typeof openLyricStudio,typeof lsOpen,typeof openLS,typeof lsNewBlank]"); print(fn)
    await g.evaluate("state.view='home';renderView()"); 
    await g.evaluate("(()=>{const b=document.createElement('button');b.id='tlf';b.dataset.act='lyric-studio';b.dataset.id=SONGS[0].id;b.style.cssText='position:fixed;top:0;left:0;z-index:99999';b.textContent='x';document.body.appendChild(b)})()")
    acts=await g.evaluate("[...new Set([...document.documentElement.innerHTML.matchAll(/case ['\"]((?:open-)?(?:ls|lyric)[a-z-]*(?:open|new|studio|blank)[a-z-]*)['\"]/g)].map(m=>m[1]))]"); print(acts)
    print('err',er); S.save('shots/fin2.png')
    for u in ('terms','privacy','support'):
      await g.goto(f'http://localhost:3000/{u}.html'); print(u,await g.evaluate("[/letter/i.test(document.body.textContent),/starlites shop/i.test(document.body.textContent),/\\$Savionce|cash app/i.test(document.body.textContent),/spinxi/i.test(document.body.textContent),/photocap/i.test(document.body.textContent),/voice/i.test(document.body.textContent),/language/i.test(document.body.textContent),document.documentElement.scrollWidth-innerWidth]"))
    await b.close()
asyncio.run(main())
