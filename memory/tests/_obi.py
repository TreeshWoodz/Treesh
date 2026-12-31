import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); S=Image.new('RGB',(1660,896),'white')
    c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); g=await c.new_page(); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_selector('[data-act=ob-guest]',timeout=60000); await g.wait_for_timeout(3500)
    async def s(i): await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB'),(i*415,0))
    await s(0); await g.locator('[data-act=ob-guest]').first.click(); await g.wait_for_timeout(1300); await s(1)
    print('scroll',await g.evaluate("(()=>{const s=document.querySelector('[data-ob-shell]');return [s.scrollTop,s.scrollHeight,s.clientHeight,s.style.cssText,s.outerHTML.slice(0,200)]})()"))
    c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page()
    await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(1500); await g.evaluate("closeModal();navigate('game')"); await g.wait_for_timeout(700); await g.locator('[data-testid=game-tab-shop]').first.click(); await g.wait_for_timeout(1300); await g.locator('[data-testid=shop-pack-p10]').first.click(); await g.wait_for_timeout(900); await s(2)
    print('pay',await g.evaluate("""(()=>{const e=document.querySelector('[data-testid=shop-pay-cashapp]');const r=e.getBoundingClientRect(),o=[];for(let k=e;k&&k!==document.body;k=k.parentElement){const c=getComputedStyle(k);o.push([k.id||k.className.toString().slice(0,50),c.display,c.visibility,c.opacity,c.pointerEvents,c.zIndex,c.transform.slice(0,40)])}const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.toJSON(),h&&(h.id||h.className),o]})()"""))
    S.save('shots/obi.png'); await b.close()
asyncio.run(main())
