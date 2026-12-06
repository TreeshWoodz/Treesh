import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1400,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"})); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{ state.view='settings'; renderView(); }"); await pg.wait_for_timeout(1500)
        tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=settings-tabs] [data-testid]')].map(b=>[b.dataset.testid,b.textContent.trim(),b.dataset.val||b.dataset.tab||''])")
        print(tabs)
        for t in tabs:
          await pg.locator(f'[data-testid={t[0]}]').click(); await pg.wait_for_timeout(700)
          print('==',t[1], await pg.evaluate("""()=>{ const p=document.querySelector('[data-testid^=settings-panel-]'); return [...p.children].filter(c=>c.offsetHeight).map(c=>{ const h=c.querySelector('h2,h3'); const subs=[...c.querySelectorAll('h4,.set-row-t,[class*=label] > b,p.text-sm.font-semibold,p.font-semibold')].filter(x=>x.offsetHeight).map(x=>x.textContent.trim().slice(0,28)).slice(0,14); return (c.dataset.testid||c.className.toString().slice(0,30))+' :: '+(h?h.textContent.trim().slice(0,40):'')+' >> '+subs.join(' | '); }); }"""))
        await pg.screenshot(path='/tmp/set1.png', full_page=True)
        await b.close()
asyncio.run(main())
