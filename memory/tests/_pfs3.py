import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
M="""()=>{ const r=e=>e&&e.offsetHeight?[Math.round(e.getBoundingClientRect().top),Math.round(e.getBoundingClientRect().bottom),getComputedStyle(e).top]:null; return {bar:r(document.getElementById('pfb')), tabs:r(document.querySelector('#sx-scroll > .pfp-tabs')), sub:r(document.querySelector('#sx-scroll > .sx-tabs')), pg:_sxV&&_sxV.pg}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'us1','s@test.com',{"nickname":"Staff S","username":"staffy","usernameSynced":"staffy","birthday":"1990-01-01"})); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(2000)
        await pg.evaluate("()=>sxpFull(true,'stats')"); await pg.wait_for_timeout(1500)
        for pgn in ('stats','activity'):
          await pg.evaluate(f"()=>sxpGo('{pgn}')"); await pg.wait_for_timeout(1200)
          await pg.evaluate("()=>{const s=document.getElementById('sx-scroll'); const x=document.createElement('div'); x.style.height='2400px'; s.appendChild(x); s.scrollTop=600;}"); await pg.wait_for_timeout(900)
          print(pgn, await pg.evaluate(M)); await pg.screenshot(path=f'/tmp/pfs3_{pgn}.png')
        await b.close()
asyncio.run(main())
