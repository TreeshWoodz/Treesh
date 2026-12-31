import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.webkit.launch(); c=await b.new_context(**p.devices['iPhone 11']); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}')"); g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:160]))
    await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(8000)
    ck=lambda s:g.evaluate("s=>{const e=document.querySelector(s);if(!e)return 'missing '+s;e.click();return 'ok'}",s)
    st="[_vs.p.media.map(m=>[m.name,m.kind,m.dur,m.w,!!m.thumb]),_vs.p.clips.map(c=>c.kind+':'+c.track+':'+c.start.toFixed(1)+'-'+(c.start+c.out-c.in).toFixed(1)),_vs.tplPend]"
    async def pick(sel,f):
      try:
        async with g.expect_file_chooser(timeout=8000) as fc: print(sel,await ck(sel))
        await (await fc.value).set_files(f)
        for i in range(12):
          await g.wait_for_timeout(2000)
          if await g.evaluate("document.getElementById('vs-busy').hidden&&_vs.p.media.length>0"): break
        print(' waited',(i+1)*2,'s',await g.evaluate(st))
      except Exception as e: print(' FAIL',str(e)[:200])
    try:
      await g.evaluate("closeModal();openImageStudioFree()"); await g.wait_for_timeout(4000); await ck('[data-testid=is-mode-video]'); await g.wait_for_timeout(500)
      await pick('[data-testid=vs-launch-tpl-reel]',['/tmp/IMG_1.MOV'])
      print('toasts',await g.evaluate("[...document.querySelectorAll('.pm-toast,#toast,[data-testid*=toast]')].map(e=>[e.textContent.trim().slice(0,60),getComputedStyle(e).zIndex]).slice(0,3)"))
      print('tab',await g.evaluate("[_vs.tab,[...document.querySelectorAll('#vs-root .vs-tabs button, #vs-root [data-v=tab]')].map(e=>e.dataset.val)]"))
      print('open tpl tab',await g.evaluate("(()=>{vsTab('tpl');pmEnhance();const s=document.querySelector('[data-testid=vs-tpl-song]');const w=s.closest('.pm-sel-wrap')||s.parentElement;return [s.options.length,getComputedStyle(s).opacity,w.outerHTML.replace(/<option.*<\\/option>/s,'').slice(0,350)]})()"))
    except Exception as e: print('FAIL',str(e)[:400])
    await b.close()
asyncio.run(main())
