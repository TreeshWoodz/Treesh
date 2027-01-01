import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for u in ('https://treesh.app/hoop',):
      c=await b.new_context(viewport={'width':1280,'height':800}); g=await c.new_page(); g.on('requestfailed',lambda r:print('  F',r.url[:90],r.failure)); g.on('pageerror',lambda e:print('  E',(e.stack or '')[:420]))
      r=await g.goto(u,wait_until='domcontentloaded',timeout=40000); await g.wait_for_timeout(7000); print(u,r.status,await g.evaluate("[document.title,document.body.innerText.slice(0,160),document.querySelectorAll('iframe,canvas').length,document.body.children.length]")); await c.close()
    await b.close()
asyncio.run(main())
