import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}')"); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:160])); bad=[]; g.on('response',lambda r:bad.append((r.status,r.url[:100])) if r.status>=400 and 'localhost:3111' in r.url else None)
    await g.goto('http://localhost:3111/index.html',wait_until='commit'); await g.wait_for_timeout(8000); await g.evaluate("closeModal()")
    await g.evaluate("const b=document.createElement('button');b.dataset.act='ls-new-blank';document.body.appendChild(b);b.click()"); await g.wait_for_timeout(2500)
    S=Image.open('shots/fin2.png').crop((0,0,840,900)); T=Image.new('RGB',(1690,900),'white'); T.paste(S,(0,0)); await g.screenshot(path='shots/z7.png'); T.paste(Image.open('shots/z7.png').convert('RGB'),(842,0))
    await g.locator('[data-testid=ls-markup-toggle]').tap(); await g.wait_for_timeout(700); await g.screenshot(path='shots/z7.png'); T.paste(Image.open('shots/z7.png').convert('RGB'),(1264,0)); T.save('shots/lf.png'); print('err',er,'missing',bad[:8]); await b.close()
asyncio.run(main())
