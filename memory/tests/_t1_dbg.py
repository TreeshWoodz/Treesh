import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: debug in-player Treesh Connect device row visibility + song menu over player
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl); playSong(l[0],l); }"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.locator('[data-testid=np-connect-button]').click()
        for t in [300,1500,3000]:
            await pg.wait_for_timeout(t if t==300 else t-300)
            r=await pg.evaluate("""()=>{ const d=document.querySelector('[data-testid=np-sheet-tc] [data-testid=tc-dev-local]'); if(!d) return 'none'; const cs=getComputedStyle(d); const r=d.getBoundingClientRect(); const l=d.parentElement; const lc=getComputedStyle(l);
              return {op:cs.opacity, vis:cs.visibility, disp:cs.display, anim:cs.animationName, r:[Math.round(r.top),Math.round(r.height),Math.round(r.width)], listOp:lc.opacity, listH:Math.round(l.getBoundingClientRect().height), tf:cs.transform, cls:d.className, bg:cs.backgroundColor, color:cs.color, txt:d.innerText.slice(0,40)}; }""")
            print(t, json.dumps(r))
        await pg.screenshot(path='/tmp/t1d_tc3s.jpg', quality=40)
        await b.close()
asyncio.run(main())
