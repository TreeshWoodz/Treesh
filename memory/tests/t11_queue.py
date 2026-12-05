# iteration_37: (A) queue inside the Now Playing player - phone 390x844 + desktop 1440x900
import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
URL="http://localhost:3000/"
INIT="if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"
R=[]
def ck(name,cond,info=''):
    R.append((name,bool(cond))); print(('PASS' if cond else 'FAIL'),name,info)
GEO="""()=>{ const q=document.getElementById('queue'), p=document.querySelector('#queue .queue-panel'), b=document.querySelector('#np .np9-body'), r=document.querySelector('#np .np9'), t=document.querySelector('#np .np9-top');
 const rc=e=>e?(x=>({l:Math.round(x.left),t:Math.round(x.top),r:Math.round(x.right),b:Math.round(x.bottom),w:Math.round(x.width),h:Math.round(x.height)}))(e.getBoundingClientRect()):null;
 const bd=document.querySelector('#queue .queue-backdrop');
 return {qcls:q?q.className:null, open:!!(r&&r.classList.contains('nq-open')), panel:rc(p), panelBg:p?getComputedStyle(p).backgroundColor:null, backdrop:bd?getComputedStyle(bd).display:'none-el',
  body:rc(b), bodyT:b?getComputedStyle(b).transform:null, bodyO:b?getComputedStyle(b).opacity:null, root:rc(r), top:rc(t), qOpen:state.queueOpen, npOpen:state.npOpen}; }"""
async def phone(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.locator('[data-testid="now-playing-queue-button"]').first.tap(); await pg.wait_for_timeout(300)
    mid=await pg.evaluate(GEO); print('mid',json.dumps(mid))
    await pg.screenshot(path='/app/memory/tests/_t11_m_mid.jpg',quality=40)
    await pg.wait_for_timeout(1000)
    g=await pg.evaluate(GEO); print('open',json.dumps(g))
    await pg.screenshot(path='/app/memory/tests/_t11_m_open.jpg',quality=40)
    ck('phone #queue has nq','nq' in (g['qcls'] or ''))
    ck('phone panel transparent',g['panelBg']=='rgba(0, 0, 0, 0)',g['panelBg'])
    ck('phone backdrop hidden',g['backdrop'] in ('none','none-el'),g['backdrop'])
    ck('phone panel below top row',g['panel'] and g['top'] and g['panel']['t']>=g['top']['b']-2,(g['panel'],g['top']))
    ck('phone panel fills to bottom',g['panel'] and abs(g['panel']['b']-g['root']['b'])<=4 and g['panel']['w']>=g['root']['w']-4,(g['panel'],g['root']))
    ck('phone root nq-open',g['open'])
    ck('phone body slid off',g['bodyO'] in ('0',) and g['bodyT']!='none' and g['body']['r']<=10,(g['bodyT'],g['body'],g['bodyO']))
    # top row buttons visible & on top
    tb=await pg.evaluate("""()=>['now-playing-close-button','np-style-btn'].map(id=>{ const e=document.querySelector(`[data-testid="${id}"]`); if(!e) return [id,null]; const r=e.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [id,!!(h&&(h===e||e.contains(h)))]; })""")
    ck('phone top-row buttons hit-testable above queue',all(x[1] for x in tb),tb)
    # list scroll + current row near top
    ls=await pg.evaluate("""()=>{ const l=document.querySelector('#queue [data-reorder="queue"]'); const cs=curSong(); const row=l&&l.querySelector(`[data-rid="${CSS.escape(cs.id)}"]`); const lr=l.getBoundingClientRect(), rr=row?row.getBoundingClientRect():null;
      return {sh:l.scrollHeight,ch:l.clientHeight,ov:getComputedStyle(l).overflowY,st:l.scrollTop,rowTop:rr?Math.round(rr.top-lr.top):null, more:!!document.querySelector('#queue [data-testid="queue-sec-more"]'), sim:!!document.querySelector('#queue [data-testid="queue-sec-similar"]'), handles:document.querySelectorAll('#queue [data-reorder="queue"] [data-drag], #queue [data-reorder="queue"] [data-handle], #queue [data-reorder="queue"] .drag-handle, #queue [data-testid^="queue-drag"]').length, rows:l.querySelectorAll('[data-rid]').length}; }""")
    print('list',ls)
    ck('phone list scrollable',ls['sh']>ls['ch'] and ls['ov'] in ('auto','scroll'),ls)
    ck('phone current row near top',ls['rowTop'] is not None and -4<=ls['rowTop']<=80,ls['rowTop'])
    ck('phone more/similar sections present',ls['more'] or ls['sim'],ls)
    # touch scroll
    await pg.evaluate("()=>{document.querySelector('#queue [data-reorder=queue]').scrollTop+=300}"); await pg.wait_for_timeout(200)
    st2=await pg.evaluate("()=>document.querySelector('#queue [data-reorder=queue]').scrollTop"); ck('phone list scrolls',st2>ls['st'],(ls['st'],st2))
    # song change via row tap keeps queue open
    before=await pg.evaluate("()=>curSong().id")
    rid=await pg.evaluate("""()=>{ const cs=curSong().id; const rows=[...document.querySelectorAll('#queue [data-reorder="queue"] [data-rid]')].filter(r=>r.dataset.rid!==cs); const r=rows[rows.length>2?2:0]; r.scrollIntoView({block:'center'}); return r.dataset.rid; }""")
    await pg.wait_for_timeout(300)
    el=pg.locator(f'#queue [data-reorder="queue"] [data-rid="{rid}"]').first
    bb=await el.bounding_box(); await pg.touchscreen.tap(bb['x']+bb['width']*0.45,bb['y']+bb['height']/2); await pg.wait_for_timeout(1200)
    g2=await pg.evaluate(GEO); after=await pg.evaluate("()=>curSong().id")
    ck('phone song changed by row tap',after!=before,(before,after,rid))
    ck('phone queue stays open after song change',g2['qOpen'] and 'nq' in g2['qcls'] and g2['open'] and g2['panel']['t']==g['panel']['t'],(g2['qcls'],g2['open'],g2['panel']))
    # close via X
    await pg.locator('#queue .queue-panel [data-act="close-queue"]').first.tap(); await pg.wait_for_timeout(1100)
    g3=await pg.evaluate(GEO); print('closed',json.dumps(g3))
    ck('phone X closes queue',not g3['qOpen'] and not g3['open'] and 'nq' not in (g3['qcls'] or ''),g3['qcls'])
    ck('phone body back (transform none)',g3['bodyT']=='none' and g3['bodyO']=='1',(g3['bodyT'],g3['bodyO']))
    # reopen, close player while open
    await pg.locator('[data-testid="now-playing-queue-button"]').first.tap(); await pg.wait_for_timeout(1000)
    await pg.locator('[data-testid="now-playing-close-button"]').first.tap(); await pg.wait_for_timeout(1200)
    g4=await pg.evaluate(GEO); ck('phone closing player closes queue',not g4['qOpen'] and not g4['npOpen'],(g4['qOpen'],g4['npOpen'],g4['qcls']))
    vis=await pg.evaluate("()=>{const p=document.querySelector('#queue .queue-panel'); return p?p.getClientRects().length:0}")
    ck('phone queue panel gone after player close',vis==0 or 'nq' not in (g4['qcls'] or ''),vis)
    # reopen player -> no stale nq-open
    await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1000)
    g5=await pg.evaluate(GEO); ck('phone reopen player clean',not g5['open'] and g5['bodyT']=='none',(g5['open'],g5['bodyT']))
    ck('phone no page errors',not errs,errs)
    await ctx.close()

async def desk(b):
    ctx=await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    btn=pg.locator('[data-testid="dnp-queue-edit"]').first
    cnt=await btn.count(); ck('desk dnp-queue-edit exists',cnt>0)
    if cnt:
        await btn.scroll_into_view_if_needed(); await pg.wait_for_timeout(500); await btn.click(); await pg.wait_for_timeout(1300)
    g=await pg.evaluate(GEO); print('d open',json.dumps(g))
    await pg.screenshot(path='/app/memory/tests/_t11_d_open.jpg',quality=40)
    ck('desk nq + nq-open','nq' in (g['qcls'] or '') and g['open'],g['qcls'])
    ck('desk panel right side inside card',g['panel'] and g['panel']['r']<=g['root']['r'] and g['panel']['l']>g['root']['l']+g['root']['w']*0.4 and 340<=g['panel']['w']<=460,(g['panel'],g['root']))
    ck('desk panel below top row',g['top'] and g['panel']['t']>=g['top']['b'],(g['panel'],g['top']))
    ck('desk panel glass bg',g['panelBg'].replace(' ','') in ('rgba(255,255,255,0.035)',),g['panelBg'])
    ck('desk backdrop hidden',g['backdrop'] in ('none','none-el'),g['backdrop'])
    ov=await pg.evaluate("""()=>{ const m=document.querySelector('#np .np9-body > .np9-main')||document.querySelector('#np .np9-body'); const p=document.querySelector('#queue .queue-panel').getBoundingClientRect();
      const parts=[...document.querySelectorAll('#np .np9-art, #np .np9-meta, #np .np9-dock, #np .np9-acts')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(); return [e.className.split(' ')[0],Math.round(r.left),Math.round(r.right),Math.round(r.top),Math.round(r.bottom)];});
      return {pl:Math.round(p.left), parts, t:getComputedStyle(document.querySelector('#np .np9-body')).transform}; }""")
    print('d parts',ov)
    ck('desk body transform translateX negative',ov['t'].startswith('matrix') and float(ov['t'].split(',')[4])<0,ov['t'])
    ck('desk content does not overlap panel',all(p[2]<=ov['pl'] for p in ov['parts'] if p[4]>g['panel']['t'] and p[3]<g['panel']['b']),ov)
    # pause works while queue open
    pp=await pg.evaluate("()=>{ const c=['np-play-button','now-playing-play-button','np-play-pause','now-playing-play-pause']; for(const id of c){ const e=document.querySelector(`#np [data-testid=\"${id}\"]`); if(e&&e.getClientRects().length) return id; } const e=[...document.querySelectorAll('#np [data-testid]')].find(e=>/play/i.test(e.dataset.testid)&&/pause|play-btn|play-button/i.test(e.dataset.testid)&&e.getClientRects().length); return e?e.dataset.testid:null; }")
    print('play btn',pp)
    if pp:
        was=await pg.evaluate("()=>state.isPlaying"); await pg.locator(f'#np [data-testid="{pp}"]').first.click(); await pg.wait_for_timeout(600)
        now=await pg.evaluate("()=>state.isPlaying"); ck('desk play/pause clickable while queue open',was!=now,(was,now))
    else: ck('desk play button found',False)
    await pg.locator('#queue .queue-panel [data-act="close-queue"]').first.click(); await pg.wait_for_timeout(1700)
    g3=await pg.evaluate(GEO); ck('desk close returns everything',not g3['open'] and g3['bodyT']=='none' and 'nq' not in g3['qcls'],(g3['qcls'],g3['bodyT']))
    # NP closed -> old drawer
    await pg.evaluate("()=>{ closeNP(); }"); await pg.wait_for_timeout(900)
    await pg.evaluate("()=>{ state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(900)
    g4=await pg.evaluate(GEO); print('drawer',json.dumps(g4))
    await pg.screenshot(path='/app/memory/tests/_t11_d_drawer.jpg',quality=40)
    ck('desk NP closed -> old drawer (no nq, backdrop shown)','nq' not in (g4['qcls'] or '') and g4['backdrop']!='none' and g4['panelBg']!='rgba(0, 0, 0, 0)',(g4['qcls'],g4['backdrop'],g4['panelBg']))
    await pg.evaluate("()=>closeQueue()"); await pg.wait_for_timeout(500)
    ck('desk no page errors',not errs,errs)
    await ctx.close()

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for f in (phone,desk):
            try: await f(b)
            except Exception as e: ck(f'{f.__name__} crashed',False,str(e)[:300])
        await b.close()
    print('TOTAL',sum(1 for _,x in R if x),'/',len(R))
if __name__=="__main__": asyncio.run(main())
