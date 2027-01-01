import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user'); g.on('console',lambda m:print('  LOG',m.type,m.text[:200]) if m.type in('warning','error') else None)
      await g.evaluate("navigate('mymusic')"); await g.wait_for_timeout(1000); print(w,await g.locator('#view').evaluate("e=>[...e.querySelectorAll('[data-testid]')].map(x=>x.dataset.testid).slice(0,40)")); await g.screenshot(path=f'/tmp/mm0_{w}.png')
      print('file inputs',await g.locator('#view input[type=file]').evaluate_all("e=>e.map(x=>[x.id,x.accept,x.dataset.testid,x.multiple])"))
      dz=g.locator('#view [data-testid*=drop], #view [data-testid*=choose], #view label:has(input[type=file])'); print('dz',await dz.evaluate_all("e=>e.map(x=>[x.tagName,x.dataset.testid,x.dataset.act])"))
      try:
        async with g.expect_file_chooser(timeout=3000) as f: await dz.first.click()
        await (await f.value).set_files('/tmp/t.wav'); print('chooser ok')
      except Exception as e: print('NO CHOOSER',str(e)[:120])
      await g.wait_for_timeout(2500); await g.screenshot(path=f'/tmp/mm1_{w}.png'); print('after',await g.locator('#view').evaluate("e=>[...e.querySelectorAll('[data-testid*=um-]')].map(x=>x.dataset.testid).slice(0,40)"))
      s=g.locator('#view [data-testid*=save]'); print('save btns',await s.evaluate_all("e=>e.map(x=>[x.dataset.testid,x.disabled,x.textContent.trim().slice(0,30)])"))
      if await s.count(): await s.last.click(); await g.wait_for_timeout(2500)
      await g.screenshot(path=f'/tmp/mm2_{w}.png'); print('user songs',await g.evaluate("USER_SONGS.length"),g.er); await c.close()
    await b.close()
asyncio.run(main())
