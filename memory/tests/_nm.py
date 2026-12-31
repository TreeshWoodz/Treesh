import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
BG="""()=>{const o=[];for(const s of ['.nt-panel','.nt-head','.nt-pc','.nt-prefs','.nt-menu','.pfe-card','.pfe-body','.pfe-body section','.pfe-top','#nt-root .nt-bd','.pfe-bd']){const e=document.querySelector(s);if(e){const c=getComputedStyle(e);o.push(s+' '+c.backgroundColor+' | '+c.backgroundImage.slice(0,110)+' | '+c.backdropFilter)}}return o}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(414,896),(1440,900)]:
      g=await b.new_page(viewport={'width':w,'height':h}); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(8500)
      k=g.get_by_text('Skip',exact=True)
      if await k.count(): await k.first.click()
      await g.wait_for_timeout(1500); await g.evaluate("closeModal()"); await g.evaluate("ntcOpen(null)"); await g.wait_for_timeout(1000)
      try:
        await g.click('[data-testid="notifications-more-btn"]',timeout=4000); await g.wait_for_timeout(500)
        print(w,'MORE',await g.evaluate("""()=>{const m=document.querySelector('#nt-root [role=menu]')||document.querySelector('.nt-menu');if(!m)return 'no menu';const r=m.getBoundingClientRect(),c=getComputedStyle(m),e=document.elementFromPoint(r.left+r.width/2,r.top+20);return JSON.stringify([r.left,r.top,r.width,r.height,c.opacity,c.visibility,c.display,c.zIndex,m.hidden,!!e&&m.contains(e),e&&e.className])}"""))
      except Exception as e: print(w,'MORE ERR',str(e)[:900])
      await g.screenshot(path=f'shots/n1_{w}.png'); await g.evaluate("ntcMenuClose()")
      await g.evaluate("_ntc.prefs=true;ntcPaint(true)"); await g.wait_for_timeout(500); print(await g.evaluate(BG)); await g.screenshot(path=f'shots/n2_{w}.png')
      await g.evaluate("ntcClose()"); await g.wait_for_timeout(500); await g.evaluate("openProfile();state.settingsEditProfile=true;renderProfile()"); await g.wait_for_timeout(1300); print(await g.evaluate(BG)); await g.screenshot(path=f'shots/n3_{w}.png'); await g.close()
    S=Image.new('RGB',(1680,900),'white'); x=0
    for w in (414,1440):
      for i in (1,2,3):
        im=Image.open(f'shots/n{i}_{w}.png').convert('RGB')
        if w==414: im=im.resize((276,597)); S.paste(im,(x,0)); x+=284
        else: S.paste(im.resize((544,340)),((i-1)*560,560 if False else 600-40)) if 0 else S.paste(im.resize((470,294)),((i-1)*480,603))
    S.save('shots/nt.png'); await b.close()
asyncio.run(main())
