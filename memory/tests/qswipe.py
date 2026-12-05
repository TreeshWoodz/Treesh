# queue: header layout, swipe right to close (touch / mouse / trackpad), snap back, discovery sections
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT, GEO
R=[]
def ck(name,cond,info=''):
    R.append((name,bool(cond))); print(('PASS' if cond else 'FAIL'),name,info)
HEAD="""()=>{ const h=document.querySelector('#queue [data-testid="queue-header"]'), c=document.querySelector('#queue [data-testid="queue-close-button"]'), t=document.querySelector('#queue [data-testid="queue-title"]');
 if(!h||!c||!t) return null; const H=h.getBoundingClientRect(), C=c.getBoundingClientRect(), T=t.getBoundingClientRect();
 return {cl:Math.round(C.left-H.left), tr:Math.round(H.right-T.right), cBeforeT:C.right<T.left, icon:c.querySelector('svg')?c.querySelector('svg').getAttribute('class'):'', ta:getComputedStyle(t).textAlign}; }"""
SECS="""()=>{ const out={}; document.querySelectorAll('#queue .qx-sec').forEach(s=>{ out[s.dataset.sec]=[s.querySelector('h4 span').textContent,[...s.querySelectorAll('.dnp-card')].map(c=>c.dataset.id)]; }); return {for:(document.querySelector('#queue .qx-more')||{}).dataset?document.querySelector('#queue .qx-more').dataset.for:null, out}; }"""
async def touch_drag(pg,x0,y0,dx,dy,steps=10,dt=16):
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+dx*i/steps,'y':y0+dy*i/steps}]}); await pg.wait_for_timeout(dt)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
async def phone(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONGS.find(s=>s.artist==='PrettyBoyQuen'),SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    async def openq():
        await pg.locator('[data-testid="now-playing-queue-button"]').first.tap(); await pg.wait_for_timeout(1300)
    await openq()
    h=await pg.evaluate(HEAD); print('head',h)
    ck('phone close button on the left',h and h['cBeforeT'] and h['cl']<=24,h)
    ck('phone close button is a left arrow',h and 'arrow-left' in h['icon'],h)
    ck('phone Up Next title right aligned',h and h['tr']<=24 and h['ta']=='right',h)
    await pg.screenshot(path='/app/memory/tests/_qs_m_open.jpg',quality=45)
    sec=await pg.evaluate(SECS); print('secs',json.dumps(sec)[:900])
    ck('phone sections present',all(k in sec['out'] for k in ('more','similar','genre')),list(sec['out']))
    # short drag snaps back
    await touch_drag(pg,120,500,60,4,steps=6,dt=20); await pg.wait_for_timeout(700)
    g=await pg.evaluate(GEO); ck('phone short swipe snaps back',g['qOpen'] and g['open'],(g['qOpen'],g['open']))
    tr=await pg.evaluate("()=>{const p=document.querySelector('#queue .queue-panel'); return [p.style.transform,getComputedStyle(p).transform,getComputedStyle(document.querySelector('#np .np9-body')).opacity]}")
    ck('phone panel back in place',tr[0]=='' and tr[1] in ('none','matrix(1, 0, 0, 1, 0, 0)'),tr)
    # mid-drag: player content follows
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':100,'y':520}]})
    for i in range(1,9):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':100+25*i,'y':522}]}); await pg.wait_for_timeout(16)
    mid=await pg.evaluate("()=>{ const p=document.querySelector('#queue .queue-panel'), b=document.querySelector('#np .np9-body'); return [p.getBoundingClientRect().left|0, getComputedStyle(b).opacity, b.getBoundingClientRect().left|0]; }")
    print('mid',mid); await pg.screenshot(path='/app/memory/tests/_qs_m_mid.jpg',quality=45)
    ck('phone panel follows finger',mid[0]>120,mid)
    ck('phone player content comes back with the drag',0.2<float(mid[1])<0.9 and mid[2]<0,mid)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(1300)
    g=await pg.evaluate(GEO); ck('phone long swipe closes',not g['qOpen'] and not g['open'] and g['bodyT']=='none' and g['bodyO']=='1',(g['qOpen'],g['open'],g['bodyT'],g['bodyO']))
    inl=await pg.evaluate("()=>{const b=document.querySelector('#np .np9-body'); return [b.style.transform,b.style.opacity,b.style.transition,b.style.filter]}")
    ck('phone no inline leftovers on player',inl==['','','',''],inl)
    ck('phone still in player',await pg.evaluate("()=>state.npOpen"))
    # fast flick closes
    await openq(); await touch_drag(pg,120,500,90,2,steps=3,dt=12); await pg.wait_for_timeout(1200)
    g=await pg.evaluate(GEO); ck('phone quick flick closes',not g['qOpen'],g['qOpen'])
    # vertical scroll does not close
    await openq(); await touch_drag(pg,200,600,8,-220,steps=8,dt=16); await pg.wait_for_timeout(600)
    g=await pg.evaluate(GEO); ck('phone vertical scroll keeps queue open',g['qOpen'] and g['open'],g['qOpen'])
    # swipe that starts on a card does not play it
    cur=await pg.evaluate("()=>curSong().id")
    c=await pg.evaluate("()=>{ const c=document.querySelector('#queue .qx-sec .dnp-card'); c.scrollIntoView({block:'center'}); const r=c.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }")
    await pg.wait_for_timeout(300); await touch_drag(pg,c[0]-40,c[1],200,3,steps=8,dt=16); await pg.wait_for_timeout(1200)
    ck('phone swiping over a card does not play it',await pg.evaluate("()=>curSong().id")==cur and not await pg.evaluate("()=>state.queueOpen"))
    # back arrow still closes
    await openq(); await pg.locator('#queue [data-testid="queue-close-button"]').tap(); await pg.wait_for_timeout(1100)
    ck('phone back arrow closes',not await pg.evaluate("()=>state.queueOpen"))
    # song change refreshes the sections
    await openq(); s1=await pg.evaluate(SECS)
    await pg.evaluate("()=>{ const s=SONGS.find(x=>x.artist==='Samar Amani'); const i=state.queue.findIndex(x=>x.id===s.id); loadIndex(i,state.queue,true); }"); await pg.wait_for_timeout(1200)
    s2=await pg.evaluate(SECS); print('after change',json.dumps(s2)[:700])
    ck('phone sections follow the playing song',s1['for']!=s2['for'] and s2['for']==await pg.evaluate("()=>curSong().id"),(s1['for'],s2['for']))
    ck('phone no page errors',not errs,errs)
    await ctx.close()
async def desk(b):
    ctx=await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{ playSong(SONGS.find(s=>s.artist==='Chelly Banqz'),SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    async def openq():
        await pg.evaluate("()=>{ state.queueOpen=true; renderQueue(); }"); await pg.wait_for_timeout(1400)
    await openq(); g0=await pg.evaluate(GEO); print('d open',g0['qcls'],g0['open'],g0['bodyT'])
    h=await pg.evaluate(HEAD); print('d head',h)
    ck('desk close on the left, title right',h and h['cBeforeT'] and h['tr']<=24,h)
    await pg.screenshot(path='/app/memory/tests/_qs_d_open.jpg',quality=45)
    sec=await pg.evaluate(SECS); print('d secs',json.dumps(sec)[:1200])
    ck('desk queue has no discovery rows (they live in the player)',not sec['out'],list(sec['out']))
    # mouse drag
    p=g0['panel']; x0=p['l']+120; y0=p['t']+300
    await pg.mouse.move(x0,y0); await pg.mouse.down()
    for i in range(1,11): await pg.mouse.move(x0+20*i,y0+3); await pg.wait_for_timeout(16)
    mid=await pg.evaluate("()=>{ const p=document.querySelector('#queue .queue-panel'), b=document.querySelector('#np .np9-body'); return [p.getBoundingClientRect().left|0, getComputedStyle(b).transform]; }")
    print('d mid',mid,'open',g0['bodyT']); await pg.screenshot(path='/app/memory/tests/_qs_d_mid.jpg',quality=45)
    ck('desk panel follows the mouse',mid[0]>p['l']+100,mid)
    def tx(m):
        try: return float(m.split(',')[4])
        except Exception: return 0.0
    ck('desk player content slides back with the drag',abs(tx(mid[1]))<abs(tx(g0['bodyT']))-20,(mid[1],g0['bodyT']))
    await pg.mouse.up(); await pg.wait_for_timeout(1400)
    g=await pg.evaluate(GEO); ck('desk drag closes',not g['qOpen'] and not g['open'] and g['bodyT']=='none',(g['qOpen'],g['open'],g['bodyT']))
    ck('desk still in player, no selection',await pg.evaluate("()=>state.npOpen&&!String(getSelection()).length"))
    # short mouse drag snaps back
    await openq(); await pg.mouse.move(x0,y0); await pg.mouse.down()
    for i in range(1,5): await pg.mouse.move(x0+15*i,y0); await pg.wait_for_timeout(30)
    await pg.wait_for_timeout(150); await pg.mouse.up(); await pg.wait_for_timeout(800)
    g=await pg.evaluate(GEO); ck('desk short drag snaps back',g['qOpen'] and g['open'],(g['qOpen'],g['open']))
    # trackpad slide
    await pg.evaluate("([x,y])=>new Promise(res=>{ const el=document.elementFromPoint(x,y); let i=0; const t=setInterval(()=>{ el.dispatchEvent(new WheelEvent('wheel',{deltaX:-30,deltaY:0,bubbles:true,cancelable:true})); if(++i>=14){ clearInterval(t); res(); } },16); })",[x0,y0])
    await pg.wait_for_timeout(1300)
    g=await pg.evaluate(GEO); ck('desk trackpad slide right closes',not g['qOpen'],g['qOpen'])
    # discovery rows are in the docked player instead
    await pg.evaluate("()=>{ state.queueOpen=false; renderQueue(); state.showLyrics=false; renderNP(); }"); await pg.wait_for_timeout(1500)
    ps=await pg.evaluate("()=>[...document.querySelectorAll('#np [data-dnp-sec]')].map(e=>e.dataset.dnpSec)")
    ck('desk player shows discovery sections, no Up Next',('similar' in ps) and ('written' in ps) and ('queue' not in ps),ps)
    cid=await pg.evaluate("()=>{ const c=document.querySelector('#np [data-dnp-sec=\"written\"] .dnp-card'); return c&&c.dataset.id; }")
    if cid:
        await pg.evaluate("(id)=>{ document.querySelector(`#np [data-dnp-sec=\"written\"] [data-id=\"${id}\"]`).click(); }",cid); await pg.wait_for_timeout(900)
        ck('desk clicking a Written-by card plays it',await pg.evaluate("()=>curSong().id")==cid)
    await pg.locator('#np [data-testid="now-playing-queue-button"]').first.click(); await pg.wait_for_timeout(1300)
    ck('desk queue button opens the queue',await pg.evaluate("()=>state.queueOpen&&!!document.querySelector('#queue .queue-panel')"))
    ck('desk no page errors',not errs,errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await phone(b); await desk(b); await b.close()
    print('RESULT',sum(1 for _,c in R if c),'pass',sum(1 for _,c in R if not c),'fail')
if __name__=="__main__": asyncio.run(main())
