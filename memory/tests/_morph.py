import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print(('PASS' if c else 'FAIL'),n,i)
Q="""(lyr)=>{ const b=document.querySelector('#np .np9-body'); const S=lyr?{cover:'.np-side button[data-act="toggle-lyrics"] > div:first-child',title:'.np-side button[data-act="toggle-lyrics"] .min-w-0 > p:nth-child(1)',artist:'.np-side button[data-act="toggle-lyrics"] .min-w-0 > p:nth-child(2)'}:{cover:'.np9-stage > .np9-art',title:'[data-testid="np-title"]',artist:'[data-testid="np-artist"]'};
 const o={}; for(const k in S){ const e=[...b.querySelectorAll(S[k])].filter(x=>x.getClientRects().length&&!x.closest('.npl-ghost'))[0]; if(!e){o[k]=null; continue;} const r=e.getBoundingClientRect(); o[k]={x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),tf:e.style.transform?1:0,part:!!e.closest('.npl-part')}; }
 o.ghostVisCover=(()=>{ const g=document.querySelector('#np .npl-ghost'); if(!g) return 'none'; const c=g.querySelector(lyr?'.np9-stage > .np9-art':'.np-side button > div:first-child'); return c?getComputedStyle(c).visibility:'nocover'; })(); return o; }"""
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['savionce-talk-about-me'],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    a=await pg.evaluate(Q,False)
    await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); m0=await pg.evaluate(Q,True)
    await pg.wait_for_timeout(150); m1=await pg.evaluate(Q,True); await pg.screenshot(path=f'/app/memory/tests/_mo_{tag}_1.jpg',quality=40)
    await pg.wait_for_timeout(1200); z=await pg.evaluate(Q,True); await pg.screenshot(path=f'/app/memory/tests/_mo_{tag}_2.jpg',quality=40)
    print(tag,'normal',a); print('start',m0); print('mid',m1); print('end',z)
    ck(f'{tag} cover starts at the big cover spot',abs(m0['cover']['x']-a['cover']['x'])<=6 and abs(m0['cover']['w']-a['cover']['w'])<=8,(m0['cover'],a['cover']))
    ck(f'{tag} cover is mid-way at 200ms',min(a['cover']['w'],z['cover']['w'])-2<=m1['cover']['w']<=max(a['cover']['w'],z['cover']['w'])+2 and m1['cover']['w']!=z['cover']['w'],(m1['cover'],z['cover']))
    ck(f'{tag} title starts at the old title spot',abs(m0['title']['y']-a['title']['y'])<=8,(m0['title'],a['title']))
    ck(f'{tag} shared items not sliding with the content',not m0['cover']['part'] and not m0['title']['part'] and not m0['artist']['part'])
    ck(f'{tag} ghost cover hidden (no double cover)',m0['ghostVisCover'] in ('hidden','nocover'),m0['ghostVisCover'])
    ck(f'{tag} settles, no inline transforms',not z['cover']['tf'] and not z['title']['tf'] and not z['artist']['tf'],z)
    # back
    await pg.evaluate("()=>{ state.showLyrics=false; renderNP(); }"); b0=await pg.evaluate(Q,False)
    await pg.wait_for_timeout(200); await pg.screenshot(path=f'/app/memory/tests/_mo_{tag}_3.jpg',quality=40)
    ck(f'{tag} closing: cover starts at the small lyrics cover',abs(b0['cover']['w']-z['cover']['w'])<=8 and abs(b0['cover']['x']-z['cover']['x'])<=6,(b0['cover'],z['cover']))
    await pg.wait_for_timeout(1200); e=await pg.evaluate(Q,False)
    ck(f'{tag} closing settles at the big cover',abs(e['cover']['w']-a['cover']['w'])<=4 and not e['cover']['tf'],(e['cover'],a['cover']))
    ck(f'{tag} overflow restored',await pg.evaluate("()=>![...document.querySelectorAll('#np *')].some(e=>e.style.overflow==='visible')"))
    ck(f'{tag} no errors',not errs,errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
    print('RESULT',sum(1 for _,c in R if c),'pass',sum(1 for _,c in R if not c),'fail')
asyncio.run(main())
