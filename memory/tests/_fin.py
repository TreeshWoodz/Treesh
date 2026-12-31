import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(2480,900),'white'); x=0; er=[]
    for w,h,th in ((390,844,'dark'),(390,844,'light'),(390,845,'light'),(1280,800,'dark')):
      c=await b.new_context(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=w<1000); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}');localStorage.setItem('treesh_theme','\"%s\"')"%th); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(6000); await g.evaluate("closeModal()")
      if w<1000: await g.evaluate("openProfile()"); await g.wait_for_timeout(1900)
      else: await g.evaluate("ltWrite('staffy','Staff S')"); await g.wait_for_timeout(900); await g.locator('[data-testid=letter-tab-paper]').click(); await g.locator('[data-testid=letter-input]').fill('Congrats on the new song!'); await g.wait_for_timeout(300)
      if h==845: await g.evaluate("document.querySelector('#profile-scroll').scrollTop=640"); await g.wait_for_timeout(700)
      await g.screenshot(path='shots/z4.png'); S.paste(Image.open('shots/z4.png').convert('RGB'),(x,0)); x+=w+5
    for u in ():pass
    g=None; print(er); S.save('shots/fin.png'); await b.close()
asyncio.run(main())
