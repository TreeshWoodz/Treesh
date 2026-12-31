import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=40000); await g.wait_for_timeout(1500)
    await g.evaluate("closeModal();wnOpen('player')"); await g.wait_for_timeout(900); await g.evaluate("document.querySelector('.wnm-f').scrollIntoView({block:'end'})"); await g.evaluate("document.querySelectorAll('#modal *').forEach(e=>{if(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTop=99999})"); await g.wait_for_timeout(400); await g.screenshot(path='shots/w.png')
    print(await g.evaluate("(()=>{const r=document.querySelector('[data-testid=wn-ack]').getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.bottom,h&&h.dataset.testid]})()")); await b.close()
asyncio.run(main())
