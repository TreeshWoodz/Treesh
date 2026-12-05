import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
DB={"users":{"a@test.com":{"id":"ua1","email":"a@test.com","password":"secret123","confirmed":True}},"profiles":{"ua1":{"id":"ua1","username":"alice","display_name":"Alice A"}},"files":{}}
SES={"access_token":"tok_ua1","refresh_token":"ref_ua1","user":{"id":"ua1","email":"a@test.com"}}
async def run(p,mob):
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if mob else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT)
    await ctx.add_init_script("localStorage.setItem('__mock_sb_db',%s);localStorage.setItem('__mock_sb_session',%s);" % (json.dumps(json.dumps(DB)), json.dumps(json.dumps(SES))))
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(6500)
    sfx='m' if mob else 'd'
    await pg.evaluate("()=>{ stopWN(); state.wnIndex=0; renderView(); stopWN(); }"); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{ stopWN(); document.querySelector('[data-testid=whats-new]').scrollIntoView({block:'start'}); window.scrollBy(0,-90); }"); await pg.wait_for_timeout(900)
    print(sfx, await pg.evaluate("""()=>{ const s=document.querySelector('[data-testid=whats-new-replay]'), c=s.querySelector('.wnr-card'), o=document.querySelectorAll('.wn-slide')[1]; const cp=c.querySelector('.wnr-copy'); return {slide:s.getBoundingClientRect().height, card:c.getBoundingClientRect().height, other:o&&o.getBoundingClientRect().height, copyH:cp.scrollHeight, copyTop:cp.getBoundingClientRect().top-c.getBoundingClientRect().top}; }"""))
    await pg.screenshot(path=f'/tmp/rps_{sfx}.png')
    await pg.evaluate("()=>rpOpen()"); await pg.wait_for_timeout(2500)
    await pg.screenshot(path=f'/tmp/rpo_{sfx}.png')
    print('errs',errs[:4]); await b.close()
async def main():
  async with async_playwright() as p:
    for m in ([True] if 'm' in sys.argv[1:] else [False] if 'd' in sys.argv[1:] else [False,True]): await run(p,m)
asyncio.run(main())
