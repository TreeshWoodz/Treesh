import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':1366,'height':800}); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"keep\",\"keep\":\"pride\"}')"); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=40000)
    await g.evaluate("()=>{playSong(SONGS.find(s=>/Still I Rise/.test(s.title)));state.npOpen=true;renderNP()}"); await g.wait_for_timeout(1800)
    print(await g.evaluate("[document.querySelector('#np .np9').className,document.querySelectorAll('#np [data-testid=np-holiday-frame]').length]"),er[:3]); await g.screenshot(path='shots/dk.jpg',type='jpeg',quality=60); await b.close()
asyncio.run(main())
