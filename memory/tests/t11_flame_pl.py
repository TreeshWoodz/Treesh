# iteration_37: (C) most-played flame mark in grid + list; (D) playlist cover overlap checks across widths
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT, ck, R
SEED="""()=>{ const ids=SONGS.map(s=>s.id); state.playlists=[{id:'p1',name:'Late night drive with a really long playlist name',songIds:ids.slice(0,6)},{id:'p2',name:'Gym',songIds:ids.slice(6,9)},{id:'p3',name:'Chill',songIds:ids.slice(10,11)},{id:'p4',name:'Empty one',songIds:[]}];
 state.playCounts={}; state.playCounts[SONGS[2].id]=12; }"""
OVL="""(sel)=>{ const out=[]; const I=(a,b)=>!(a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1);
 document.querySelectorAll(sel).forEach(card=>{ const st=card.querySelector('.plx-stage'); if(!st||!st.getClientRects().length) return; const S=st.getBoundingClientRect();
   const texts=[...card.querySelectorAll('p,h3,h2,h4,span')].filter(e=>e.getClientRects().length&&!st.contains(e)&&e.textContent.trim()&&e.children.length===0);
   texts.forEach(t=>{ const T=t.getBoundingClientRect(); if(T.width&&I(S,T)) out.push([card.dataset.testid||card.className.slice(0,30), t.textContent.trim().slice(0,30), [Math.round(S.left),Math.round(S.top),Math.round(S.right),Math.round(S.bottom)],[Math.round(T.left),Math.round(T.top),Math.round(T.right),Math.round(T.bottom)]]); }); });
 return out; }"""
async def flame(b,vp,tag):
    ctx=await b.new_context(viewport=vp,has_touch=vp['width']<600); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500); await pg.evaluate(SEED)
    for mode in ('grid','list'):
        await pg.evaluate(f"()=>{{ state.libView='{mode}'; state.viewMode='{mode}'; try{{ LS.set('treesh_lib_view','{mode}'); }}catch(e){{}} navigate('library'); renderView(); }}"); await pg.wait_for_timeout(1500)
        # try toggle buttons if exist
        tb=await pg.evaluate(f"()=>{{ const e=[...document.querySelectorAll('[data-testid]')].find(x=>/view.*{mode}|{mode}.*view|{mode}-toggle|toggle-{mode}/i.test(x.dataset.testid)); return e?e.dataset.testid:null; }}")
        if tb:
            await pg.locator(f'[data-testid="{tb}"]').first.click(); await pg.wait_for_timeout(1000)
        info=await pg.evaluate("""(id)=>{ const bs=[...document.querySelectorAll(`[data-testid="most-played-badge-${id}"]`)].filter(e=>e.getClientRects().length); return bs.map(b=>{ b.scrollIntoView({block:'center'}); const r=b.getBoundingClientRect(); const card=b.closest('[data-testid^="song-card"],[data-testid^="song-row"],[data-sid],[data-id]')||b.parentElement.parentElement.parentElement;
           const C=card.getBoundingClientRect(); const ttl=b.previousElementSibling; const T=ttl?ttl.getBoundingClientRect():null;
           const over=[...card.querySelectorAll('button,span,p')].filter(e=>e.getClientRects().length&&!b.contains(e)&&e!==b).map(e=>[e,e.getBoundingClientRect()]).filter(([e,x])=>x.right>C.right+1||x.left<C.left-1).map(([e,x])=>(e.dataset.testid||e.className).slice(0,40));
           const wrapped=[...card.querySelectorAll('.flex')].filter(f=>getComputedStyle(f).flexWrap==='nowrap').length;
           const pills=[...card.querySelectorAll('span,button')].filter(e=>/genre/i.test((e.dataset.testid||'')+e.className)).map(e=>[e.scrollWidth,e.clientWidth,e.textContent.trim()]);
           return {cls:b.className, w:Math.round(r.width), h:Math.round(r.height), card:card.dataset.testid||card.className.slice(0,40), cardW:Math.round(C.width), afterTitle: !!(ttl&&ttl.tagName==='P'), ttlRight:T?Math.round(T.right):null, bLeft:Math.round(r.left), sameLine:T?Math.abs((T.top+T.bottom)/2-(r.top+r.bottom)/2)<6:null, inActions:!!b.closest('button')||/action|acts/i.test(b.parentElement.className), over, pills, bg:getComputedStyle(b).backgroundImage.slice(0,30)}; }); }""", await pg.evaluate("()=>SONGS[2].id"))
        print(tag,mode,json.dumps(info))
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'/app/memory/tests/_t11_fl_{tag}_{mode}.jpg',quality=40)
        ck(f'{tag} {mode} flame visible',len(info)>0)
        for i in info:
            ck(f'{tag} {mode} mark 18x18 mp-mark gradient',i['cls']=='mp-mark' and i['w']==18 and i['h']==18 and 'gradient' in i['bg'],i)
            ck(f'{tag} {mode} after title same line, not in actions',i['afterTitle'] and i['sameLine'] and not i['inActions'],i)
            ck(f'{tag} {mode} nothing overflows card',not i['over'],i['over'])
            ck(f'{tag} {mode} genre pill not truncated',all(p[0]<=p[1]+1 for p in i['pills']),i['pills'])
    ck(f'{tag} flame no errors',not errs,errs); await ctx.close()

async def playlists(b,vp,tag):
    ctx=await b.new_context(viewport=vp,has_touch=vp['width']<600); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500); await pg.evaluate(SEED)
    await pg.evaluate("()=>navigate('playlists')"); await pg.wait_for_timeout(1800)
    o=await pg.evaluate(OVL,'[data-testid="playlists-grid"] > *'); ck(f'{tag} playlists grid no cover/name overlap',not o,o)
    await pg.screenshot(path=f'/app/memory/tests/_t11_pl_{tag}_grid.jpg',quality=40)
    if vp['width']>=1024:
        c=pg.locator('[data-testid="playlist-open-p1"]').first
        if await c.count():
            await c.hover(); await pg.wait_for_timeout(700)
            o=await pg.evaluate(OVL,'[data-testid="playlists-grid"] > *'); ck(f'{tag} grid hover no overlap',not o,o)
            await pg.screenshot(path=f'/app/memory/tests/_t11_pl_{tag}_hover.jpg',quality=40)
            await pg.mouse.move(5,5)
    # detail
    await pg.locator('[data-testid="playlist-open-p1"]').first.click(); await pg.wait_for_timeout(1800)
    d=await pg.evaluate("""()=>{ const rc=s=>{const e=document.querySelector(s); if(!e||!e.getClientRects().length) return null; const r=e.getBoundingClientRect(); return {l:r.left,t:r.top,r:r.right,b:r.bottom};};
      const hero=document.querySelector('[data-testid="playlist-detail-hero"]'); const lab=hero?[...hero.querySelectorAll('p,span,div')].find(e=>e.children.length===0&&/^playlist$/i.test(e.textContent.trim())):null; let L=null; if(lab){const r=lab.getBoundingClientRect(); L={l:r.left,t:r.top,r:r.right,b:r.bottom};}
      const cov=document.querySelector('[data-testid="playlist-detail-cover"]'); let C=null; if(cov){ const items=[cov,...cov.querySelectorAll('*')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect()).filter(r=>r.width>4); C={l:Math.min(...items.map(r=>r.left)),t:Math.min(...items.map(r=>r.top)),r:Math.max(...items.map(r=>r.right)),b:Math.max(...items.map(r=>r.bottom))}; }
      return {hero:rc('[data-testid="playlist-detail-hero"]'), cover:C, label:L, name:rc('[data-testid="playlist-detail-name"]'), count:rc('[data-testid="playlist-detail-count"]')}; }""")
    I=lambda a,b: a and b and not (a['r']<=b['l']+1 or b['r']<=a['l']+1 or a['b']<=b['t']+1 or b['b']<=a['t']+1)
    print(tag,'detail',json.dumps({k:(v and {kk:round(vv) for kk,vv in v.items()}) for k,v in d.items()}))
    ck(f'{tag} detail elems present',d['cover'] and d['name'] and d['count'],d)
    ck(f'{tag} detail cover clear of label/name/count',not any(I(d['cover'],d[k]) for k in ('label','name','count')),d)
    if vp['width']<600: ck(f'{tag} phone cover above name',d['cover'] and d['name'] and d['cover']['b']<=d['name']['t']+1)
    await pg.screenshot(path=f'/app/memory/tests/_t11_pl_{tag}_detail.jpg',quality=40)
    # home strip
    await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(1800)
    await pg.evaluate("()=>{const e=document.querySelector('[data-testid=lib-playlists-row]'); if(e) e.scrollIntoView({block:'center'});}"); await pg.wait_for_timeout(1200)
    has=await pg.locator('[data-testid="lib-playlists-row"]').count()
    o=await pg.evaluate(OVL,'[data-testid="lib-playlists-row"] [data-testid^="playlist-open"], [data-testid="lib-playlists-row"] > * > *')
    ck(f'{tag} home playlists strip present + no overlap',has and not o,(has,o))
    await pg.screenshot(path=f'/app/memory/tests/_t11_pl_{tag}_home.jpg',quality=40)
    ck(f'{tag} pl no errors',not errs,errs); await ctx.close()

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp,tag in (({'width':390,'height':844},'m'),({'width':1440,'height':900},'d')):
            try: await flame(b,vp,tag)
            except Exception as e: ck(f'flame {tag} crashed',False,str(e)[:300])
        for w,h in ((390,844),(768,1024),(1024,768),(1100,800),(1440,900),(1920,1080)):
            try: await playlists(b,{'width':w,'height':h},str(w))
            except Exception as e: ck(f'pl {w} crashed',False,str(e)[:300])
        await b.close()
    print('TOTAL',sum(1 for _,x in R if x),'/',len(R))
asyncio.run(main())
