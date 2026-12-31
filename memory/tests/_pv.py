import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image
S=Image.new('RGB',(5*420,900),'white'); n=0
async def main():
  async with async_playwright() as p:
    b=await p.webkit.launch(); d=p.devices['iPhone 11']; c=await b.new_context(**d); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}')"); g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    async def shot():
      global n; await g.wait_for_timeout(500); await g.screenshot(path='shots/z5.png'); S.paste(Image.open('shots/z5.png').convert('RGB').resize((414,int(414*1.7))),(n*420,0)); n+=1
    await g.goto('http://localhost:3000/'+(sys.argv[1] if len(sys.argv)>1 else 'index.html'),wait_until='commit'); await g.wait_for_timeout(7000)
    try:
      if len(sys.argv)<2: await g.evaluate("closeModal();openImageStudioFree()"); await g.wait_for_timeout(3000)
      await g.locator('[data-testid=is-mode-video]').tap(); await g.wait_for_timeout(700)
      print('songs',await g.evaluate("[typeof SONGS!=='undefined'?SONGS.length:'none',typeof SONGS!=='undefined'?SONGS.filter(s=>s.audioUrl).length:0,typeof vsSongs==='function'?vsSongs().length:'nofn']"), await g.evaluate("[...document.querySelectorAll('[data-testid^=vs-],[data-vsl]')].map(e=>e.dataset.testid||e.dataset.vsl).slice(0,20)")); await shot()
      t=g.locator('[data-testid^=vs-launch-tpl]').first; await t.scroll_into_view_if_needed(timeout=4000)
      async with g.expect_file_chooser(timeout=6000) as f0: await t.tap(timeout=4000)
      print('chooser from template'); await g.wait_for_timeout(1500); await shot()
      print('open',await g.evaluate("[!!_vs,_vs&&_vs.tab,_vs&&_vs.tplPend,[...document.querySelectorAll('#vs-root select')].map(s=>s.dataset.testid+':'+s.options.length+':'+getComputedStyle(s).display)]"))
      print('btns',await g.evaluate("[...document.querySelectorAll('#vs-root [data-testid]')].filter(e=>e.getClientRects().length&&/import|tpl|add/.test(e.dataset.testid)).map(e=>e.dataset.testid+'|'+e.dataset.v).slice(0,14)"))
      im=g.locator('#vs-root [data-v^=import], #vs-root [data-v=tpl-add]').first
      async with g.expect_file_chooser(timeout=5000) as fc: await im.tap(timeout=4000)
      await (await fc.value).set_files(['/tmp/IMG_1.MOV']); await g.wait_for_timeout(9000); print('toast',await g.evaluate("[...document.querySelectorAll('[class*=toast]')].map(e=>e.textContent.trim().slice(0,80)).filter(Boolean).slice(0,3)")); print('after import',await g.evaluate("[_vs.p.media.map(m=>[m.name,m.kind,m.dur,m.w,!!m.thumb]),_vs.p.clips.map(c=>[c.kind,c.start,c.out]),_vs.tplPend]")); await shot()
      sb=g.locator('#vs-root .pm-sel, #vs-root [data-testid=vs-tpl-song-trigger]').first; print('dd',await g.evaluate("[...document.querySelectorAll('.pm-dd')].map(e=>[e.children.length,getComputedStyle(e).zIndex])"))
    except Exception as e: print('FAIL',str(e)[:500]); await shot()
    S.save('shots/pv.png'); await b.close()
asyncio.run(main())
