import asyncio,re,sys
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736}); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(2000)
    print(await g.evaluate("[...document.querySelectorAll('style,link[rel=stylesheet]')].map((s,i)=>[i,s.parentNode.nodeName,s.id,s.href||'',(s.textContent||'').length,(s.textContent||'').slice(0,50)])"))
    print(await g.evaluate("JSON.stringify(tailwind.config,(k,v)=>typeof v==='function'?String(v):v)"))
    print(await g.evaluate("[...document.scripts].map(s=>s.src).filter(Boolean)")); await b.close()
asyncio.run(main())
