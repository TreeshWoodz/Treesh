# iteration_39: (A) THE REPLAY first slide in What's New, (B) mobile bottom-nav sliding pill, (C) PhotoCap Photoshop-style layers
import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
URL="https://note-highlight-2--8lmnqh0o.preview.emergentagent.com/"
INIT="if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print('PASS' if c else 'FAIL',n,i)
WN="""()=>({view:state.view, built:(state._wnBuilt||[]).map(x=>x&&(x.kind||x.id||x.type||'?')).slice(0,4), slide:!!document.querySelector('[data-testid=whats-new-replay]'),
 firstSlide:(()=>{ const s=document.querySelector('.wn-slide'); return s?s.dataset.testid||s.className:null; })(), dot0:!!document.querySelector('[data-testid=whats-new-dot-0]'), wnIndex:state.wnIndex,
 avail:rpAvail(), rpOpen:RP.open, wnr:(()=>{ const e=document.querySelector('[data-testid=whats-new-replay-open]'); if(!e) return null; const r=e.getBoundingClientRect(); return {l:Math.round(r.left),w:Math.round(r.width),h:Math.round(r.height)}; })()})"""

async def replay(b):
    for vp,mob in (({'width':1440,'height':900},False),({'width':390,'height':844},True)):
        tag='M' if mob else 'D'
        ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(800)
        g=await pg.evaluate(WN); print(tag,'signed-out',g); ck(f'{tag} signed out: no replay slide',not g['slide'] and not g['avail'],g)
        for rnd in (1,2):
            await pg.evaluate("()=>{ state.sbUser={id:'u1',created_at:new Date().toISOString()}; }")
            t=None
            for k in range(8):
                await pg.wait_for_timeout(500)
                if (await pg.evaluate(WN))['slide']: t=(k+1)*0.5; break
            g=await pg.evaluate(WN); print(tag,'signin',rnd,t,g)
            ck(f'{tag} signin#{rnd} new acct: slide within 4s',g['slide'] and t is not None and t<=3.5,t)
            ck(f'{tag} signin#{rnd} _wnBuilt[0]==replay & first rendered',g['built'] and g['built'][0]=='replay' and g['firstSlide']=='whats-new-replay',(g['built'],g['firstSlide']))
            ck(f'{tag} signin#{rnd} card visible',g['wnr'] and g['wnr']['w']>200 and 0<=g['wnr']['l']<vp['width'],g['wnr'])
            if rnd==1:
                await pg.screenshot(path=f'/app/memory/tests/_t39_replay_{tag}.jpg',quality=40)
                try:
                    await pg.click('[data-testid=whats-new-replay-open]',timeout=4000); await pg.wait_for_timeout(1000)
                    g=await pg.evaluate(WN); ck(f'{tag} click opens THE REPLAY',g['rpOpen'] is True,g['rpOpen'])
                    await pg.screenshot(path=f'/app/memory/tests/_t39_replay_open_{tag}.jpg',quality=40)
                    await pg.locator('[data-testid=replay-close]').first.click(timeout=3000); await pg.wait_for_timeout(800)
                except Exception as e: ck(f'{tag} click opens THE REPLAY',False,str(e)[:200])
            await pg.evaluate("()=>{ state.sbUser=null; }")
            t=None
            for k in range(8):
                await pg.wait_for_timeout(500)
                if not (await pg.evaluate(WN))['slide']: t=(k+1)*0.5; break
            g=await pg.evaluate(WN); print(tag,'signout',rnd,t,g)
            ck(f'{tag} signout#{rnd}: slide removed within 4s',not g['slide'] and t is not None and t<=3.5 and 'replay' not in (g['built'] or []),(t,g['built']))
        # banned user should not qualify
        await pg.evaluate("()=>{ state.sbUser={id:'u9',created_at:new Date().toISOString(),banned_until:'2099-01-01'}; }"); await pg.wait_for_timeout(3200)
        g=await pg.evaluate(WN); ck(f'{tag} banned user: no slide',not g['slide'] and not g['avail'],g)
        ck(f'{tag} replay: no page errors',not errs,errs[:3]); await ctx.close()

NB="""()=>{ const n=document.getElementById('mobile-nav'); const ps=n?[...n.querySelectorAll('.gnp-pill')]:[]; const p=ps[0]; const a=n&&n.querySelector('.gl-bnav-item.is-active');
 const rc=e=>e?(x=>({l:+x.left.toFixed(1),t:+x.top.toFixed(1),w:+x.width.toFixed(1),h:+x.height.toFixed(1)}))(e.getBoundingClientRect()):null;
 const acts=n?[...n.querySelectorAll('.gl-bnav-item')].filter(e=>{ const cs=getComputedStyle(e); return (cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent')||cs.backgroundImage!=='none'; }).length:0;
 return {tid:p?p.dataset.testid:null, bnp:document.querySelectorAll('[data-testid=bottom-nav-active-pill]').length, sbp:[...document.querySelectorAll('[data-testid=sidebar-active-pill]')].filter(e=>e.closest('#mobile-nav')).length, pill:rc(p), act:rc(a), actId:a?a.dataset.testid:null, pills:ps.length, bgItems:acts, tr:p?getComputedStyle(p).transitionDuration:null}; }"""
def al(g): return g['pill'] and g['act'] and all(abs(g['pill'][k]-g['act'][k])<=1.5 for k in 'ltwh')
async def mobnav(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    g=await pg.evaluate(NB); print('init',g); ck('mobile pill exists at load & aligned',al(g),g); ck('mobile pill testid bottom-nav-active-pill (unique, no sidebar id in mobile-nav)',g['tid']=='bottom-nav-active-pill' and g['bnp']==1 and g['sbp']==0,g)
    for t in ['nav-mobile-artists','nav-mobile-studios','nav-mobile-game','nav-mobile-library','nav-mobile-game','nav-mobile-artists']:
        await pg.locator(f'[data-testid="{t}"]').first.tap(); xs=[]
        for _ in range(11): xs.append((await pg.evaluate(NB))['pill']['l']); await pg.wait_for_timeout(45)
        await pg.wait_for_timeout(300); g=await pg.evaluate(NB); print(t,xs)
        ck(f'{t} animated (>=4 distinct x)',len(set(xs))>=4,len(set(xs)))
        ck(f'{t} aligned & active',al(g) and g['actId']==t,(g['pill'],g['act'],g['actId']))
        ck(f'{t} single highlight',g['pills']==1 and g['bgItems']==0,(g['pills'],g['bgItems']))
    for t in ['nav-mobile-library','nav-mobile-game','nav-mobile-studios','nav-mobile-artists']:
        await pg.locator(f'[data-testid="{t}"]').first.tap(); await pg.wait_for_timeout(70)
    await pg.wait_for_timeout(900); g=await pg.evaluate(NB); ck('rapid taps aligned',al(g) and g['actId']=='nav-mobile-artists',(g['pill'],g['act'],g['actId']))
    await pg.screenshot(path='/app/memory/tests/_t39_nav_m.jpg',quality=40)
    ctx2=await b.new_context(viewport={'width':1440,'height':900}); await ctx2.add_init_script(INIT); p2=await ctx2.new_page(); await p2.goto(URL); await p2.wait_for_timeout(3500)
    await p2.evaluate("()=>navigate('artists')"); await p2.wait_for_timeout(900)
    d=await p2.evaluate("()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); const a=document.querySelector('aside .gl-nav-item.is-active, nav .gl-nav-item.is-active'); const r=e=>e?e.getBoundingClientRect():null; const x=r(p),y=r(a); return {has:!!p, ok:!!(x&&y&&Math.abs(x.top-y.top)<2&&Math.abs(x.height-y.height)<2), bn:document.querySelectorAll('[data-testid=bottom-nav-active-pill]').length}; }")
    ck('desktop sidebar-active-pill present & aligned',d['has'] and d['ok'],d); await ctx2.close()
    ck('mobnav no page errors',not errs,errs[:3]); await ctx.close()

LY="""()=>{ const rows=[...document.querySelectorAll('#ps-panel [data-testid^=isl-row-]')]; return {n:(_cv.layers||[]).length, ids:(_cv.layers||[]).map(l=>l.id+':'+(l.text||l.kind)+(l.hidden?':H':'')), sel:_cv.sel, rows:rows.length,
 thumbs:[...document.querySelectorAll('#ps-panel [data-testid^=isl-thumb-]')].map(e=>e.dataset.testid+'|'+(e.naturalWidth||0)), acts:!!document.querySelector('[data-testid=isl-actions]'),
 dis:Object.fromEntries(['dup','copy','paste','front','back','del'].map(a=>{ const b=document.querySelector('[data-testid=isl-'+a+']'); return [a,b?b.disabled:'missing']; })), tool:_cv.tool, dom:document.querySelectorAll('#modal2 [data-cvl-id]').length}; }"""
async def layers(b):
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=c.height=300; const x=c.getContext('2d'); x.fillStyle='#3366cc'; x.fillRect(0,0,300,300); openCoverStudio(c.toDataURL(),'T',true,{aspect:1}); }")
    await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ cvAddLayer({id:bgUID(),kind:'text',text:'Hi',x:50,y:50,size:10,rot:0,color:'#ff2d78',align:'center',font:''}); psTool('layers'); }")
    await pg.wait_for_timeout(900)
    g=await pg.evaluate(LY); print('init',json.dumps(g))
    ck('layers tool open w/ action bar',g['tool']=='layers' and g['acts'],g['tool'])
    ck('text layer has image thumb',len(g['thumbs'])>=1 and all(int(t.split('|')[1])>0 for t in g['thumbs']),g['thumbs'])
    ck('no-selection: dup/copy/del disabled',g['dis'].get('dup') is True and g['dis'].get('del') is True or g['sel'] is not None,g['dis'])
    await pg.screenshot(path='/app/memory/tests/_t39_layers0.jpg',quality=40)
    n0=g['n']
    await pg.click('[data-testid=isl-sel-0]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('select layer sets _cv.sel',g['sel'] is not None,g['sel'])
    ck('selected: buttons enabled',g['dis']['dup'] is False and g['dis']['del'] is False,g['dis'])
    await pg.click('[data-testid=isl-dup]'); await pg.wait_for_timeout(400); g=await pg.evaluate(LY); ck('Duplicate adds layer',g['n']==n0+1 and g['rows']>=g['n'] and g['dom']>=g['n'],g)
    await pg.click('[data-testid=isl-copy]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('Copy enables Paste',g['dis']['paste'] is False,g['dis'])
    await pg.click('[data-testid=isl-paste]'); await pg.wait_for_timeout(400); g=await pg.evaluate(LY); ck('Paste adds layer',g['n']==n0+2,g['n'])
    # different text to track ordering
    await pg.evaluate("()=>{ _cv.layers[0].text='First'; _cv.sel=_cv.layers[0].id; psTool('layers'); }"); await pg.wait_for_timeout(400)
    await pg.click('[data-testid=isl-front]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('To front moves selected to top',g['ids'][-1].split(':')[1]=='First',g['ids'])
    await pg.click('[data-testid=isl-back]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('To back moves selected to bottom',g['ids'][0].split(':')[1]=='First',g['ids'])
    # up/down by index of the row whose sel is First
    idx=await pg.evaluate("()=>{ const rows=[...document.querySelectorAll('#ps-panel [data-testid^=isl-sel-]')]; const r=rows.find(b=>b.dataset.id===_cv.layers[0].id); return r?r.dataset.testid.split('-').pop():null; }")
    print('row index for First',idx)
    if idx is not None:
        await pg.click(f'[data-testid=isl-up-{idx}]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('Up moves layer up the stack',g['ids'][1].split(':')[1]=='First',g['ids'])
        idx=await pg.evaluate("()=>{ const id=_cv.layers.find(l=>l.text==='First').id; const r=[...document.querySelectorAll('#ps-panel [data-testid^=isl-sel-]')].find(b=>b.dataset.id===id); return r.dataset.testid.split('-').pop(); }")
        await pg.click(f'[data-testid=isl-down-{idx}]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('Down moves layer down',g['ids'][0].split(':')[1]=='First',g['ids'])
        idx=await pg.evaluate("()=>{ const id=_cv.layers.find(l=>l.text==='First').id; const r=[...document.querySelectorAll('#ps-panel [data-testid^=isl-sel-]')].find(b=>b.dataset.id===id); return r.dataset.testid.split('-').pop(); }")
        await pg.click(f'[data-testid=isl-vis-{idx}]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('Visibility toggles hidden',g['ids'][0].endswith(':H'),g['ids'])
        await pg.click(f'[data-testid=isl-vis-{idx}]'); await pg.wait_for_timeout(300)
    else: ck('row index for up/down found',False)
    g=await pg.evaluate(LY); n1=g['n']
    await pg.click('[data-testid=isl-del]'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('Delete removes selected',g['n']==n1-1 and not any('First' in x for x in g['ids']),g['ids'])
    # thumbs after edits all have previews
    ck('all text rows have thumb previews',len(g['thumbs'])==g['n'],(len(g['thumbs']),g['n']))
    # keyboard shortcuts
    await pg.evaluate("()=>{ _cv.sel=_cv.layers[0].id; psTool('layers'); document.activeElement&&document.activeElement.blur&&document.activeElement.blur(); }"); await pg.wait_for_timeout(300)
    n2=(await pg.evaluate(LY))['n']; await pg.keyboard.press('Control+d'); await pg.wait_for_timeout(400); g=await pg.evaluate(LY); ck('Ctrl+D duplicates',g['n']==n2+1,(n2,g['n']))
    await pg.keyboard.press('Meta+d'); await pg.wait_for_timeout(400); g=await pg.evaluate(LY); ck('Cmd+D duplicates',g['n']==n2+2,(n2,g['n']))
    await pg.keyboard.press('Delete'); await pg.wait_for_timeout(400); g=await pg.evaluate(LY); ck('Delete key deletes selected',g['n']==n2+1,(n2,g['n']))
    # Delete key while typing in an input should NOT delete layer
    await pg.evaluate("()=>{ _cv.sel=_cv.layers[0].id; }")
    n3=(await pg.evaluate(LY))['n']
    await pg.evaluate("()=>{ const i=document.createElement('input'); i.id='__ti'; document.querySelector('#modal2').appendChild(i); i.focus(); }")
    await pg.keyboard.press('Backspace'); await pg.wait_for_timeout(300); g=await pg.evaluate(LY); ck('Backspace while typing does not delete layer',g['n']==n3,(n3,g['n']))
    await pg.evaluate("()=>document.getElementById('__ti').remove()")
    await pg.screenshot(path='/app/memory/tests/_t39_layers1.jpg',quality=40)
    ck('layers no page errors',not errs,errs[:3]); await ctx.close()

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--no-sandbox'])
        for f in (replay,mobnav,layers):
            try: await f(b)
            except Exception as e: ck(f.__name__+' crashed',False,str(e)[:300])
        await b.close()
    print('TOTAL',sum(1 for _,c in R if c),'/',len(R))
asyncio.run(main())
