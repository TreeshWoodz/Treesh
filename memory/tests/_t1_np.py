import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: popups launched from inside the open player on mobile
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl); playSong(l[0],l); }"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        btns=await pg.evaluate("()=>[...document.querySelectorAll('#np button, #np [data-act]')].filter(b=>b.getClientRects().length).map(b=>(b.dataset.testid||'')+'|'+(b.dataset.act||'')).slice(0,60)")
        print('np buttons', btns)
        for tid in ['np-share-button','now-playing-more-button','np-more','np-add-button','now-playing-info-button']:
            loc=pg.locator(f'#np [data-testid={tid}]')
            if not await loc.count(): print(tid,'absent'); continue
            await loc.first.click(); await pg.wait_for_timeout(1200)
            r=await pg.evaluate("""()=>{ const bd=[...document.querySelectorAll('.pm-bd')].pop(); const sh=document.querySelector('#npx .npx-panel'); const p=bd&&bd.querySelector('.pm-panel');
              const hb=document.querySelector('#np .np9-head, #np header, #np .np9-top'); const hr=hb&&hb.getBoundingClientRect();
              return {modal:bd&&(bd.dataset.testid||p.dataset.testid), title:(document.querySelector('[data-testid=popup-title]')||{}).textContent, ptop:p&&Math.round(p.getBoundingClientRect().top), npSheet:sh&&sh.dataset.testid, npHead:hr&&[Math.round(hr.top),Math.round(hr.bottom), getComputedStyle(hb).opacity]}; }""")
            print(tid, json.dumps(r)); await pg.screenshot(path=f'/tmp/t1np_{tid}.jpg', quality=40)
            await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){} try{ npxClose(); }catch(e){} }"); await pg.wait_for_timeout(800)
        print('errs', errs[:3])
        await b.close()
asyncio.run(main())
