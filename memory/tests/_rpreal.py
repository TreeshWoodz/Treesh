import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
DB={"users":{"a@test.com":{"id":"ua1","email":"a@test.com","password":"secret123","confirmed":True}},"profiles":{"ua1":{"id":"ua1","username":"alice","display_name":"Alice A"}},"files":{}}
SES={"access_token":"tok_ua1","refresh_token":"ref_ua1","user":{"id":"ua1","email":"a@test.com"}}
SIGNED = len(sys.argv) < 2 or sys.argv[1] != 'out'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT)
    await ctx.add_init_script("localStorage.setItem('__mock_sb_db',%s);%s" % (json.dumps(json.dumps(DB)), ("localStorage.setItem('__mock_sb_session',%s);" % json.dumps(json.dumps(SES))) if SIGNED else ''))
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(6000)
    for i in range(3):
      r=await pg.evaluate("""()=>({view:state.view, user:!!(state.sbUser), created:state.sbUser&&state.sbUser.created_at, avail:rpAvail(), elig:rpEligible(), built:(state._wnBuilt||[]).map(x=>x.kind).slice(0,4), slide:!!document.querySelector('[data-testid=whats-new-replay]'), wn:!!document.querySelector('[data-testid=whats-new]'), month:new Date().getMonth(), banner:!!document.querySelector('.rp-entry')})""")
      print(r); await pg.wait_for_timeout(2500)
    print('vis', await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=whats-new-replay]'); const r=e.getBoundingClientRect(); const tr=e.parentElement; return [r.x,r.y,r.width,r.height, state.wnIndex, tr.className.slice(0,80), tr.style.transform, getComputedStyle(e).display, document.querySelector('[data-testid=whats-new]').getBoundingClientRect().y]; }"))
    await pg.screenshot(path='/tmp/rp_real0.png')
    await pg.evaluate("()=>document.querySelector('[data-testid=whats-new-replay-open]').click()"); await pg.wait_for_timeout(2500); print('opened', await pg.evaluate('()=>RP.open'))
    await pg.evaluate("()=>{ const c=document.querySelector('[data-testid=replay-close]'); if(c) c.click(); }"); await pg.wait_for_timeout(1500)
    print('after view', await pg.evaluate("()=>[RP.open, !!document.querySelector('[data-testid=whats-new-replay]'), (state._wnBuilt||[])[0]&&state._wnBuilt[0].kind]"))
    await pg.reload(); await pg.wait_for_timeout(7000)
    print('after reload', await pg.evaluate("()=>[!!document.querySelector('[data-testid=whats-new-replay]'), state.wnIndex, document.querySelectorAll('.wn-slide')[0]&&document.querySelectorAll('.wn-slide')[0].dataset.testid]"))
    await pg.screenshot(path='/tmp/rp_real.png')
    print('errs',errs[:5])
    await b.close()
asyncio.run(main())
