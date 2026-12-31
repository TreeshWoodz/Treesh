import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
P=[]
src=Image.open('/tmp/person.jpg') if glob.glob('/tmp/person.jpg') else None
for i,(w,h,c) in enumerate([(900,1300,(200,90,70)),(1300,900,(60,120,170)),(800,1000,(90,150,90))]):
  im=Image.new('RGB',(w,h),c); d=ImageDraw.Draw(im); d.ellipse((w*.36,h*.12,w*.64,h*.12+w*.32),fill=(120,80,60)); d.rectangle((w*.25,h*.5,w*.75,h),fill=(240,230,210)); f=f'/tmp/ph{i}.jpg'; im.save(f); P.append(f)
open('/tmp/bad.jpg','w').write('nope')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(414,896),(1440,900)]:
      g=await b.new_page(viewport={'width':w,'height':h}); er=[]; rq=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.on('request',lambda r:rq.append(r.url) if 'covershot' in r.url else None)
      await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(9000)
      k=g.get_by_text('Skip',exact=True)
      if await k.count(): await k.first.click()
      await g.wait_for_timeout(1500); await g.evaluate("closeModal();navigate('game')"); await g.wait_for_timeout(1200)
      print(w,'sections',await g.evaluate("[...document.querySelectorAll('[data-testid^=games-section],[data-testid=games-arcade]')].map(e=>[e.dataset.testid,[...e.querySelectorAll('.st3')].map(x=>x.dataset.testid)])"),'pre-loaded',rq)
      c=g.locator('[data-testid="game-hero-covershot"]'); await g.evaluate("document.querySelector('[data-testid=games-section-models]').scrollIntoView({block:'center'})"); await g.wait_for_timeout(700); await g.screenshot(path=f'shots/c0_{w}.png'); await c.click(); await g.wait_for_selector('#cvs'); await g.wait_for_timeout(1200)
      print('home',await g.inner_text('.cv-home'),'|start off',await g.is_disabled('[data-testid=covershot-start]'))
      async with g.expect_file_chooser() as fc: await g.click('[data-testid=covershot-add-photos]')
      await (await fc.value).set_files(P+['/tmp/bad.jpg']); await g.wait_for_timeout(1500); print('mine',await g.evaluate('CVS.mine.length'),await g.inner_text('[data-testid=covershot-error]')); await g.screenshot(path=f'shots/c1_{w}.png')
      await g.click('[data-testid=covershot-start]'); await g.wait_for_timeout(500)
      # skilled bot: waits for rate>=90 then taps for real
      seen=set()
      for i in range(18):
        try: await g.wait_for_function("CVS.G&&CVS.G.st==='live'",timeout=5000)
        except Exception: break
        seen.add(await g.evaluate('CVS.G.mv'))
        if i==4: await g.wait_for_timeout(350); await g.screenshot(path=f'shots/c2_{w}.png')
        await g.evaluate("new Promise(r=>{const f=()=>{const G=CVS.G;if(!G||G.st!=='live')return r();if(G.t>.13&&cvsRate(cvsPose(G))>=90){document.getElementById('cv-c').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return r()}requestAnimationFrame(f)};f()})")
        if i==5: await g.wait_for_timeout(170); await g.screenshot(path=f'shots/c3_{w}.png')
        await g.wait_for_timeout(500)
      print('skilled',await g.evaluate("JSON.stringify([CVS.G.n,CVS.G.film,CVS.G.score,CVS.G.perf,CVS.G.combo])"),seen)
      for i in range(14):
        if await g.evaluate("CVS.view")!='play': break
        try: await g.wait_for_function("CVS.view!=='play'||CVS.G&&CVS.G.st==='live'",timeout=5000); await g.wait_for_timeout(160); await g.keyboard.press(' ')
        except Exception as e: print(e); break
        await g.wait_for_timeout(500)
      await g.wait_for_timeout(1500); print('end',(await g.inner_text('#cvs')).replace('\n',' | ')); await g.screenshot(path=f'shots/c4_{w}.png')
      print('LS leak',await g.evaluate("Object.keys(localStorage).filter(k=>/covershot/.test(k)).map(k=>k+localStorage[k])"))
      await g.evaluate("window.__m=CVS.mine.map(p=>p.im)"); await g.click('[data-testid=covershot-home]'); await g.click('[data-testid=covershot-close]'); await g.wait_for_timeout(500); print('wiped',await g.evaluate("[CVS,__m.map(c=>c.width),getComputedStyle(document.getElementById('app')).visibility]"),'err',er); await g.close()
    S=Image.new('RGB',(1500,1010),'white'); 
    for i in range(5): S.paste(Image.open(f'shots/c{i}_414.png').convert('RGB').resize((296,640)),(i*300,0))
    for j,i in enumerate((0,2,4)): S.paste(Image.open(f'shots/c{i}_1440.png').convert('RGB').resize((496,310)),(j*500,660))
    S.save('shots/cv.png'); await b.close()
asyncio.run(main())
