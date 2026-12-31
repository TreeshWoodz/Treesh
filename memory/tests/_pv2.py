import asyncio
from playwright.async_api import async_playwright
from PIL import Image
S=Image.new('RGB',(7*420,900),'white'); n=0
async def main():
  async with async_playwright() as p:
    b=await p.webkit.launch(); c=await b.new_context(**p.devices['iPhone 11'],reduced_motion='reduce'); c.set_default_timeout(60000)
    await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}')"); g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    async def shot():
      global n
      try: await g.screenshot(path='shots/z5.png',timeout=60000); S.paste(Image.open('shots/z5.png').convert('RGB').resize((414,800)),(n*420,0)); n+=1; S.save('shots/pv2.png')
      except Exception as e: print('noshot')
    async def tap(sel,i=0):
      r=await g.evaluate("([s,i])=>{const e=[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length)[i];if(!e)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return [x,y,e.contains(h),h&&(h.dataset.testid||h.className||h.tagName)]}",[sel,i])
      print('tap',sel,r)
      if r: await g.touchscreen.tap(r[0],r[1])
      return r
    async def pick(sel,file):
      async with g.expect_file_chooser(timeout=20000) as f: await tap(sel)
      await (await f.value).set_files([file]); print('chooser ok')
      for _ in range(40):
        await g.wait_for_timeout(1000)
        if await g.evaluate("_vs&&_vs.p.media.length>0&&_vs.p.clips.length>0"): break
      await g.wait_for_timeout(2500)
      print('media',await g.evaluate("_vs&&[_vs.p.media.map(m=>[m.name,m.kind,+m.dur.toFixed(1),m.w,m.h,!!m.thumb]),_vs.p.clips.map(c=>c.kind),_vs.tplPend||null]"))
    await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(3000)
    for _ in range(60):
      if await g.evaluate("(()=>{const e=document.getElementById('app-splash');return !e||getComputedStyle(e).visibility==='hidden'})()"): break
      await g.wait_for_timeout(1000)
    print('splash gone')
    try:
      await g.evaluate("closeModal();openImageStudioFree()"); await g.wait_for_function("document.querySelector('[data-testid=is-mode-video]')"); await g.wait_for_timeout(2500)
      await tap('[data-testid=is-mode-video]'); await g.wait_for_timeout(1500); await shot()
      await pick('[data-testid=vs-launch-tpl-reel]','/tmp/IMG_1.MOV'); await shot()
      print('tabs',await g.evaluate("[...document.querySelectorAll('[data-testid^=vs-tab-]')].map(e=>e.dataset.testid)"))
      print('frame lit',await g.evaluate("(()=>{const c=document.getElementById('vs-cv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4000)n+=d[i]+d[i+1]+d[i+2];return n})()")); await g.wait_for_timeout(2500); await shot()
      await tap('[data-testid=vs-tab-tpl]'); await g.wait_for_timeout(1500)
      await tap('[data-testid=vs-tpl-song-button]'); await g.wait_for_timeout(2000); await shot()
      print('dd',await g.evaluate("[...document.querySelectorAll('.pm-dd')].map(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [e.querySelectorAll('[role=option]').length,getComputedStyle(e).zIndex,e.contains(h)]})"))
      await tap('.pm-dd [role=option]',2); await g.wait_for_timeout(1500); print('song',await g.evaluate("(SONG_BY_ID[vsTSong()]||{}).title"))
      T=await g.evaluate("[...document.querySelectorAll('[data-v=tpl]')].map(e=>e.dataset.testid)"); print(T)
      for t in T:
        if not await g.evaluate("t=>{const e=document.querySelector(`[data-testid=${t}]`);return !!e&&_vs.tab==='tpl'}",t): await tap('[data-testid=vs-tab-tpl]'); await g.wait_for_timeout(1500)
        await tap(f'[data-testid={t}]'); await g.wait_for_timeout(5000); print(' applied',await g.evaluate("[_vs.p.ar,_vs.p.clips.length,_vs.p.clips.some(c=>c.kind==='audio')]"))
      await shot()
      await tap('[data-testid=vs-play]'); await g.wait_for_timeout(2500); print('playhead',await g.evaluate("[_vs.playing,_vs.t]")); await shot()
    except Exception as e: print('FAIL',str(e)[:400]); await shot()
    await b.close()
asyncio.run(main())
