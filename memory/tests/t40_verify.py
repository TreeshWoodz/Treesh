# iteration_40 independent checks: replay visuals, weather full width, profile/mobile nav, zodiac, photocap undo/layers, cards in fresh context, MM redo keys
import asyncio, json, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
SB='http://localhost:3000/_sbtest.html'
DB={"users":{"a@test.com":{"id":"ua1","email":"a@test.com","password":"secret123","confirmed":True},"b@test.com":{"id":"ub1","email":"b@test.com","password":"secret123","confirmed":True},"s@test.com":{"id":"us1","email":"s@test.com","password":"secret123","confirmed":True}},
    "profiles":{"ua1":{"id":"ua1","username":"alice","display_name":"Alice A"},"ub1":{"id":"ub1","username":"bobby","display_name":"Bobby B"},"us1":{"id":"us1","username":"staffy","display_name":"Staff S"}},"files":{},"mod":{"us1":{"role":"admin"}}}
SES={"access_token":"tok_ua1","refresh_token":"ref_ua1","user":{"id":"ua1","email":"a@test.com"}}
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, x if not c else '')
SEED="if(!sessionStorage.getItem('sbseed')){sessionStorage.setItem('sbseed','1');localStorage.setItem('__mock_sb_db',%s);localStorage.setItem('__mock_sb_session',%s);localStorage.setItem('treesh_replay_preview','1');}" % (json.dumps(json.dumps(DB)), json.dumps(json.dumps(SES)))
async def mk(b,mob,signed=True):
  ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if mob else await b.new_context(viewport={'width':1440,'height':900})
  await ctx.add_init_script(INIT)
  if signed: await ctx.add_init_script(SEED)
  pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
  return ctx,pg,errs

async def replay(b,mob):
  s='m' if mob else 'd'
  ctx,pg,errs=await mk(b,mob)
  await pg.goto(SB); await pg.wait_for_timeout(6500)
  await pg.evaluate("()=>{ try{localStorage.removeItem('treesh_whatsnew_off'); state.whatsNewOff=false;}catch(e){} stopWN(); state.wnIndex=0; renderView(); stopWN(); }"); await pg.wait_for_timeout(800)
  n=await pg.locator('[data-testid=whats-new-replay]').count()
  ck(f'{s} replay slide present',n>=1,n)
  if not n: await ctx.close(); return
  await pg.evaluate("()=>{ document.querySelector('[data-testid=whats-new]').scrollIntoView({block:'start'}); window.scrollBy(0,-90); }"); await pg.wait_for_timeout(900)
  g=await pg.evaluate("""()=>{ const s=document.querySelector('[data-testid=whats-new-replay]'), c=s.querySelector('.wnr-card')||s.firstElementChild; const a=s.getBoundingClientRect(), r=c.getBoundingClientRect(); const first=document.querySelector('.wn-slide'); return {sh:a.height,ch:r.height,st:a.top,ct:r.top,first:first&&first.dataset.testid}; }""")
  ck(f'{s} replay is first slide',g['first']=='whats-new-replay',g)
  ck(f'{s} card fills slide height',abs(g['sh']-g['ch'])<=4,g)
  await pg.screenshot(path=f'/app/memory/tests/_t40_rp_slide_{s}.jpg',quality=40)
  await pg.locator('[data-testid=whats-new-replay-open]').first.click(force=True); await pg.wait_for_timeout(3000)
  ck(f'{s} replay intro shown',await pg.locator('[data-testid=replay-intro]').count()==1)
  tl=await pg.evaluate("""()=>{ const W=innerWidth,H=innerHeight; return [...document.querySelectorAll('svg.lucide, i[data-lucide]')].filter(e=>{ const r=e.getBoundingClientRect(); if(r.width<2) return false; const st=getComputedStyle(e); if(st.visibility==='hidden'||+st.opacity===0) return false; return r.left<W*0.35&&r.top<H*0.3&&e.closest('[data-testid=replay-intro]'); }).map(e=>e.getAttribute('class')||e.dataset.lucide).slice(0,6); }""")
  ck(f'{s} no music icons top-left of intro',not any('music' in (x or '') for x in tl),tl)
  await pg.screenshot(path=f'/app/memory/tests/_t40_rp_intro_{s}.jpg',quality=40)
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
  await pg.evaluate("()=>{ const c=document.querySelector('[data-testid=replay-close]'); if(c) c.click(); }"); await pg.wait_for_timeout(500)
  await pg.reload(); await pg.wait_for_timeout(6500)
  await pg.evaluate("()=>{ stopWN(); state.wnIndex=0; renderView(); stopWN(); }"); await pg.wait_for_timeout(700)
  ck(f'{s} replay slide still there after view+reload',await pg.locator('[data-testid=whats-new-replay]').count()>=1)
  ck(f'{s} replay no errors',not errs,errs[:3]); await ctx.close()

async def weather(b):
  ctx,pg,errs=await mk(b,False,False)
  await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
  await pg.evaluate("()=>{ navigate('library'); }"); await pg.wait_for_timeout(800)
  await pg.evaluate("()=>{ mkStart(); }"); await pg.wait_for_timeout(800)
  await pg.evaluate("()=>{ mkAddWidget('weather'); }"); await pg.wait_for_timeout(800)
  ok=await pg.evaluate("""()=>{ const P=mkPage(mkCurPage()); const w=P.widgets.find(x=>x.type==='weather'); if(!w) return 'no widget'; const B=P.blocks||P.b||null; const blk=document.querySelector('[data-mk-id="'+w.id+'"]'); return {id:w.id,keys:Object.keys(P), cls:blk&&blk.className}; }""")
  print('wx',ok)
  # set width full via the same mechanism the width chip uses
  await pg.evaluate("""(id)=>{ const P=mkPage(mkCurPage()); const L=(P.layout||P.blocks||{}); state.mkSel=id; }""", ok.get('id') if isinstance(ok,dict) else None)
  chips=await pg.evaluate("()=>[...document.querySelectorAll('[data-act^=mk-w], [data-testid*=width]')].map(x=>x.dataset.testid||x.dataset.act).slice(0,12)")
  print('width chips',chips)
  if isinstance(ok,dict):
    await pg.locator('[data-testid="mk-width-full"]').first.click(force=True); await pg.wait_for_timeout(800)
    await pg.evaluate("(id)=>{ const P=mkPage(mkCurPage()); const w=P.widgets.find(x=>x.id===id); mkSetEdit(false); const W=wxS(); W.loc={name:'New York',sub:'USA',lat:40.71,lon:-74.0,auto:false}; W.mode=null; wxFetch(true); }",ok['id']); await pg.wait_for_timeout(6000)
    g=await pg.evaluate("""(id)=>{ const blk=document.querySelector('[data-mk-id="'+id+'"]'); const w=blk&&blk.querySelector('[data-testid=mk-widget-weather]'); if(!w) return null; const inner=w.querySelector(':scope > .relative.flex'); const cs=getComputedStyle(inner); const kids=[...inner.children].map(k=>{const r=k.getBoundingClientRect(); return [k.className.slice(0,30),Math.round(r.left),Math.round(r.width),Math.round(r.height)];}); return {blk:blk.className, ww:Math.round(w.getBoundingClientRect().width), wh:Math.round(w.getBoundingClientRect().height), disp:cs.display, cols:cs.gridTemplateColumns, kids}; }""",ok['id'])
    print('wx geo',json.dumps(g))
    ck('weather full width block',g and 'mk-w-full' in g['blk'],g and g['blk'])
    ck('weather two columns at full width',g and g['disp']=='grid' and len(g['cols'].split())==2,g and (g['disp'],g['cols']))
    if g: ck('weather nothing stretched (no child taller than 600)',all(k[3]<600 for k in g['kids']),g['kids'])
    await pg.locator(f'[data-mk-id="{ok["id"]}"]').first.scroll_into_view_if_needed(); await pg.wait_for_timeout(400)
    await pg.screenshot(path='/app/memory/tests/_t40_wx.jpg',quality=40)
  ck('weather no errors',not errs,errs[:3]); await ctx.close()

async def profile_nav(b):
  ctx,pg,errs=await mk(b,True)
  await pg.goto(SB); await pg.wait_for_timeout(6500)
  await pg.evaluate("()=>sxOpenProfile('bobby')"); await pg.wait_for_timeout(2500)
  v=await pg.evaluate("()=>{ const n=document.getElementById('mobile-nav'); if(!n) return null; const r=n.getBoundingClientRect(), cs=getComputedStyle(n); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {top:Math.round(r.top),h:Math.round(r.height),vis:cs.visibility,op:cs.opacity,disp:cs.display,tr:cs.transform,hit:!!(h&&n.contains(h)),hitEl:h&&h.className}; }")
  ck('mobile nav visible while viewing a profile',v and v['disp']!='none' and v['top']<844 and v['top']>600 and v['hit'],v)
  await pg.screenshot(path='/app/memory/tests/_t40_profile_m.jpg',quality=40)
  ck('profile nav no errors',not errs,errs[:3]); await ctx.close()

async def zodiac(b):
  ctx,pg,errs=await mk(b,False,False)
  await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
  await pg.evaluate("()=>zhOpen()"); await pg.wait_for_timeout(1200)
  z=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=zodiac-hub]'); return e&&e.getAttribute('style'); }")
  ck('zodiac uses accent by default',z and 'var(--treesh-purple)' in z,z)
  await pg.locator('[data-testid=zh-color-toggle]').first.click(); await pg.wait_for_timeout(800)
  z2=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=zodiac-hub]'); return e&&e.getAttribute('style'); }")
  ck('zodiac toggle -> sign color',z2 and 'var(--treesh-purple)' not in z2,z2)
  await pg.screenshot(path='/app/memory/tests/_t40_zh.jpg',quality=40)
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
  await pg.evaluate("()=>{ try{ zhClose&&zhClose(); }catch(e){} navigate('game'); }"); await pg.wait_for_timeout(1500)
  t=await pg.evaluate("()=>document.getElementById('view').innerText")
  ck('Treesh Mystic text gone from Things',('Treesh Mystic' not in t),'found')
  ck('Stars by Treesh present on Things page','Stars' in t,t[:200])
  ck('zodiac no errors',not errs,errs[:3]); await ctx.close()

async def photocap(b):
  ctx,pg,errs=await mk(b,False)
  await pg.goto(SB); await pg.wait_for_timeout(6000)
  src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=400; c.height=400; const x=c.getContext('2d'); x.fillStyle='#3aa0ff'; x.fillRect(0,0,400,400); return c.toDataURL(); }""")
  await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1})",src); await pg.wait_for_timeout(1500)
  px=lambda: pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=4; c.height=4; const x=c.getContext('2d'); x.drawImage(_cvImg,0,0,4,4); return [...x.getImageData(1,1,1,1).data.slice(0,3)]; }")
  p0=await px()
  for fid in ['noir','vivid','golden']:
    await pg.evaluate("()=>psTool('filters')"); await pg.wait_for_timeout(300)
    if await pg.locator(f'[data-testid=ps-filter-{fid}]').count()==0: continue
    await pg.locator(f'[data-testid=ps-filter-{fid}]').click(); await pg.wait_for_timeout(300)
    await pg.locator('[data-testid=ps-filter-set]').click(); await pg.wait_for_timeout(900)
  p1=await px(); ck('stacked filters not black',max(p1)>25,p1)
  for i in range(3):
    await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(700)
  p2=await px(); ck('undo restores original photo',all(abs(a-b2)<12 for a,b2 in zip(p0,p2)),(p0,p1,p2))
  # draw two layers then reorder/delete
  await pg.evaluate("()=>psTool('draw')"); await pg.wait_for_timeout(400)
  bb=await pg.locator('#cv-canvas').bounding_box(); cx,cy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
  async def stroke(dy):
    await pg.mouse.move(cx-60,cy+dy); await pg.mouse.down()
    for k in range(10): await pg.mouse.move(cx-60+k*12,cy+dy+(k%2)*6); await pg.wait_for_timeout(15)
    await pg.mouse.up(); await pg.wait_for_timeout(900)
  await pg.evaluate("()=>{ _cv.layers.push({id:'stk1',kind:'text',text:'HI',x:50,y:50,rot:0,size:20,color:'#fff',font:'Inter',align:'center'}); _cv.sel='stk1'; cvRenderLayers(); psTool('draw'); }"); await pg.wait_for_timeout(400)
  await stroke(0)
  await pg.evaluate("()=>psTool('layers')"); await pg.wait_for_timeout(500)
  await pg.locator('[data-testid=ps-layer-new]').first.click(); await pg.wait_for_timeout(500)
  await stroke(40)
  L=await pg.evaluate("()=>_cv.layers.map(l=>[l.id,!!l.draw])"); print('layers',L)
  ck('two drawing layers',sum(1 for l in L if l[1])>=2,L)
  await pg.evaluate("()=>psTool('layers')"); await pg.wait_for_timeout(500)
  acts=await pg.evaluate("()=>[...new Set([...document.querySelectorAll('[data-islx]')].map(x=>x.dataset.islx))]"); print('layer acts',acts)
  top=L[-1][0]
  for a in ['back','down']:
    if a in acts:
      await pg.evaluate("(id)=>{ _cv.sel=id; cvRenderLayers(); psTool('layers'); }",top); await pg.wait_for_timeout(400)
      await pg.locator(f'[data-islx={a}]').first.click(); await pg.wait_for_timeout(500); break
  L2=await pg.evaluate("()=>_cv.layers.map(l=>l.id)")
  ck('drawing layer reordered',L2[-1]!=top,L2)
  await pg.evaluate("(id)=>{ _cv.sel=id; cvRenderLayers(); psTool('layers'); }",top); await pg.wait_for_timeout(400)
  n=len(L2)
  if 'del' in acts: await pg.locator('[data-islx=del]').first.click(); await pg.wait_for_timeout(500)
  ck('drawing layer deleted',await pg.evaluate("(id)=>!_cv.layers.some(l=>l.id===id)",top) and await pg.evaluate("()=>_cv.layers.length")==n-1)
  await pg.screenshot(path='/app/memory/tests/_t40_ps.jpg',quality=40)
  ck('photocap no errors',not errs,errs[:3]); await ctx.close()

async def cards(b):
  ctx,pg,errs=await mk(b,False)
  await pg.goto(SB); await pg.wait_for_timeout(6000)
  src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=600; c.height=400; const x=c.getContext('2d'); x.fillStyle='#ff2d78'; x.fillRect(0,0,600,400); return c.toDataURL(); }""")
  await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1.5})",src); await pg.wait_for_timeout(1500)
  await pg.locator('[data-testid=ps-make-card]').first.click(); await pg.wait_for_timeout(1200)
  ck('card composer',await pg.locator('[data-testid=card-composer]').count()==1)
  await pg.fill('[data-testid=card-title]','TEST_ Card'); await pg.wait_for_timeout(200)
  ck('card-save-video button exists',await pg.locator('[data-testid=card-save-video]').count()>=1)
  al=pg.locator('[data-testid=card-audio-link]')
  ck('card-audio-link exists',await al.count()>=1)
  await pg.locator('[data-testid=card-ink-toggle]').click(); await pg.wait_for_timeout(300)
  bb=await pg.locator('#cdx-cv').bounding_box(); cx,cy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
  await pg.mouse.move(cx-80,cy); await pg.mouse.down()
  for k in range(15): await pg.mouse.move(cx-80+k*10,cy+(k%3)*8); await pg.wait_for_timeout(20)
  await pg.mouse.up(); await pg.locator('[data-testid=card-ink-done]').click(); await pg.wait_for_timeout(300)
  await pg.screenshot(path='/app/memory/tests/_t40_card_comp.jpg',quality=40)
  await pg.locator('[data-testid=card-share-link]').click(); await pg.wait_for_timeout(1500)
  cid=await pg.evaluate("()=>CDX.id"); ck('card shared id',bool(cid),cid)
  db=await pg.evaluate("()=>localStorage.getItem('__mock_sb_db')")
  # recipient: fresh context, signed out, same mock db
  ctx2=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  await ctx2.add_init_script(INIT)
  await ctx2.add_init_script("if(!sessionStorage.getItem('s2')){sessionStorage.setItem('s2','1');localStorage.setItem('__mock_sb_db',%s);}" % json.dumps(db))
  p2=await ctx2.new_page(); e2=[]; p2.on('pageerror',lambda e:e2.append(str(e)))
  await p2.goto(SB+'#/card/'+str(cid)); await p2.wait_for_timeout(6500)
  c=await p2.locator('[data-testid=card-viewer-open]').count()
  ck('signed-out recipient on phone sees card viewer from link',c==1,c)
  if c:
    await p2.locator('[data-testid=card-viewer-open]').click(); await p2.wait_for_timeout(2500)
    ck('recipient viewer plays',await p2.evaluate("()=>typeof CDV!=='undefined'&&CDV&&CDV.on===true"))
  await p2.screenshot(path='/app/memory/tests/_t40_card_view_m.jpg',quality=40)
  ck('recipient no errors',not e2,e2[:3]); ck('cards no errors',not errs,errs[:3]); await ctx2.close(); await ctx.close()

async def mkredo(b):
  ctx,pg,errs=await mk(b,False,False)
  await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
  await pg.evaluate("()=>{ navigate('library'); mkStart(); }"); await pg.wait_for_timeout(1200)
  ck('MM element mode off on start',await pg.evaluate("()=>!_mkd.on"))
  ck('MM coach',await pg.locator('[data-testid=mk-coach]').count()==1)
  ids=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-mk-id]')].map(e=>e.dataset.mkId)")
  bid=ids[1] if len(ids)>1 else ids[0]
  w0=await pg.evaluate("(id)=>document.querySelector('[data-mk-id=\"'+id+'\"]').className.match(/mk-w-\\w+/)[0]",bid)
  await pg.locator(f'[data-mk-id="{bid}"]').first.click(force=True,position={'x':20,'y':20}); await pg.wait_for_timeout(700)
  wch=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid]')].map(x=>x.dataset.testid).filter(t=>/^mk-(sheet-)?w(idth)?-/.test(t))")
  print('w chips',wch,w0)
  tgt=[c for c in wch if not c.endswith(w0.replace('mk-w-',''))]
  if tgt: await pg.locator(f'[data-testid="{tgt[0]}"]').first.click(force=True); await pg.wait_for_timeout(1500)
  w1=await pg.evaluate("(id)=>document.querySelector('[data-mk-id=\"'+id+'\"]').className.match(/mk-w-\\w+/)[0]",bid)
  ck('MM width changed',w1!=w0,(w0,w1,tgt[:1]))
  await pg.mouse.click(5,5); await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(900)
  w2=await pg.evaluate("(id)=>document.querySelector('[data-mk-id=\"'+id+'\"]').className.match(/mk-w-\\w+/)[0]",bid)
  ck('Ctrl+Z undo width',w2==w0,(w0,w2))
  await pg.keyboard.press('Control+Shift+z'); await pg.wait_for_timeout(900)
  w3=await pg.evaluate("(id)=>document.querySelector('[data-mk-id=\"'+id+'\"]').className.match(/mk-w-\\w+/)[0]",bid)
  ck('Ctrl+Shift+Z redo width',w3==w1,(w1,w3))
  await pg.locator(f'[data-mk-id="{bid}"]').first.click(force=True,position={'x':20,'y':20}); await pg.wait_for_timeout(700)
  ck('MM section selected',await pg.evaluate("()=>!!state.mkSel"))
  await pg.locator(f'[data-mk-id="{bid}"]').first.click(force=True,position={'x':60,'y':60}); await pg.wait_for_timeout(900)
  ck('MM second click -> element edit',await pg.evaluate("()=>!!_mkd.on"))
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
  st=await pg.evaluate("()=>[!!state.mkEdit,!!_mkd.on,state.mkSel]")
  ck('MM Esc steps back to section, stays on',st[0] and not st[1] and st[2],st)
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
  st=await pg.evaluate("()=>[!!state.mkEdit,state.mkSel]")
  ck('MM 2nd Esc clears section, stays on',st[0] and not st[1],st)
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
  print('MM after 3rd Esc (nothing selected) mkEdit=',await pg.evaluate("()=>!!state.mkEdit"))
  ck('MM no errors',not errs,errs[:3]); await ctx.close()

async def main():
  sel=sys.argv[1:] or ['replay','weather','profile','zodiac','photocap','cards','mkredo']
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for k in sel:
      try:
        if k=='replay': await replay(b,False); await replay(b,True)
        elif k=='weather': await weather(b)
        elif k=='profile': await profile_nav(b)
        elif k=='zodiac': await zodiac(b)
        elif k=='photocap': await photocap(b)
        elif k=='cards': await cards(b)
        elif k=='mkredo': await mkredo(b)
      except Exception as e: ck(f'{k} crashed',False,str(e)[:300])
    await b.close()
  print('RESULT',R[0],'pass',R[1],'fail')
if __name__=="__main__": asyncio.run(main())
