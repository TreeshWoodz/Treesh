import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx = await b.new_context(viewport={'width':1400,'height':850})
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); localStorage.setItem('treesh_stars',JSON.stringify({points:1234567,log:[]}));")
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        f = await pg.evaluate("()=>[0,999,1000,1500,1999,12345,999999,1000000,1234567,1e9,2.5e12,-1500].map(fmtNum)")
        chk('short numbers', f==['0','999','1K','1.5K','1.9K','12.3K','999K','1M','1.2M','1B','2.5T','-1.5K'], f)
        await pg.evaluate("()=>{ state.stars.points=1234567; openProfile('stats'); }"); await pg.wait_for_timeout(1200)
        el = pg.locator('[data-testid=stats-starlites] [data-star-count]').first
        chk('Stats shows 1.2M', (await el.text_content()).strip()=='1.2M', await el.text_content())
        await el.click(); await pg.wait_for_timeout(300)
        chk('tap shows the whole number', (await el.text_content()).strip()=='1,234,567', await el.text_content())
        await el.click(); await pg.wait_for_timeout(300)
        chk('tap again goes back', (await el.text_content()).strip()=='1.2M')
        await pg.evaluate("()=>{ state.stars.points=1234999; updateStarDisplays(); }"); await pg.wait_for_timeout(200)
        chk('live update keeps short form', (await el.text_content()).strip()=='1.2M')
        await pg.evaluate("()=>closeProfile(true)"); await pg.wait_for_timeout(500)
        # wheel on horizontal rows inside modals
        found = await pg.evaluate("""async()=>{ const out=[]; const probe=(tag)=>{ document.querySelectorAll('#modal *, #modal2 *, #ps-panel *, .lsx *').forEach(el=>{ const cs=getComputedStyle(el); if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+4&&el.getBoundingClientRect().width>0) out.push(tag+': '+(el.dataset.testid||el.className.toString().slice(0,50))); }); };
          openEqualizer(); await new Promise(r=>setTimeout(r,800)); probe('eq'); return out; }""")
        print('candidates', found[:6])
        res = await pg.evaluate("""async()=>{ const m=document.getElementById('modal'); const el0=document.getElementById('eq-preset-row'); if(el0){ el0.style.pointerEvents='auto'; } const el=[...m.querySelectorAll('*')].find(e=>{ const cs=getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+4&&e.getBoundingClientRect().width>0; }); if(!el) return null; el.scrollLeft=0; const r=el.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, el.scrollWidth-el.clientWidth]; }""")
        if res:
            await pg.mouse.move(res[0], res[1]); await pg.mouse.wheel(0, 300); await pg.wait_for_timeout(700)
            sl = await pg.evaluate("()=>{ const m=document.getElementById('modal'); const el=[...m.querySelectorAll('*')].find(e=>{ const cs=getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+4&&e.getBoundingClientRect().width>0; }); return el.scrollLeft; }")
            chk('mouse wheel scrolls a sideways row in a modal', sl>0, [sl, res])
        else: chk('found a sideways row in a modal', False)
        # synthetic: a sideways row in a modal and a tall modal body
        r = await pg.evaluate("""async()=>{ closeModal(); await new Promise(r=>setTimeout(r,400)); const m=document.createElement('div'); m.style.cssText='position:fixed;inset:60px;z-index:9999;overflow-y:auto;background:#222'; m.id='__t';
          m.innerHTML='<div id="__row" style="display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;width:300px">'+Array.from({length:30},(_,i)=>'<button style="flex:none;width:80px;height:40px">'+i+'</button>').join('')+'</div><div style="height:3000px"></div>'; document.body.appendChild(m); return true; }""")
        bx = await pg.locator('#__row').bounding_box(); await pg.mouse.move(bx['x']+150, bx['y']+20)
        await pg.mouse.wheel(0, 200); await pg.wait_for_timeout(300)
        v = await pg.evaluate("()=>[document.getElementById('__row').scrollLeft, document.getElementById('__t').scrollTop]")
        chk('wheel over row scrolls it sideways, not the modal', v[0]>0 and v[1]==0, v)
        await pg.evaluate("()=>{ const r=document.getElementById('__row'); r.scrollLeft=r.scrollWidth; }")
        await pg.mouse.wheel(0, 200); await pg.wait_for_timeout(300)
        v2 = await pg.evaluate("()=>[document.getElementById('__t').scrollTop]")
        chk('at the end the modal scrolls down again', v2[0]>0, v2)
        await pg.mouse.move(bx['x']+150, bx['y']+400); await pg.mouse.wheel(0, 200); await pg.wait_for_timeout(300)
        chk('wheel elsewhere = normal vertical scroll', await pg.evaluate("()=>document.getElementById('__t').scrollTop")>200)
        chk('no page errors', not errs, errs[:3])
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
