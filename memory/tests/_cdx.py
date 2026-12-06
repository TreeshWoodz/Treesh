import asyncio, sys
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
import json
from modpow import db, init
URL='http://localhost:3000/_sbtest.html'
MOB = len(sys.argv) > 1 and sys.argv[1] == 'm'
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
STUB="""()=>{ window.__cards={}; const q=(tb)=>{ const o={_t:tb,_f:null,_d:null,_u:null,
  insert(d){ this._d=d; return this; }, update(d){ this._u=d; return this; }, select(){ return this; }, eq(k,v){ this._f=v; if(this._u){ const c=__cards[v]; Object.assign(c,{data:this._u.data,updated_at:this._u.updated_at}); return Promise.resolve({error:null}); } return this; },
  single(){ const id='card'+Math.random().toString(36).slice(2,9); __cards[id]={data:this._d.data,updated_at:new Date().toISOString()}; return Promise.resolve({data:{id},error:null}); },
  maybeSingle(){ return Promise.resolve({data:__cards[this._f]||null,error:null}); } }; return o; };
  sb={from:q, auth:{}, rpc:()=>Promise.resolve({data:null})}; state.sbUser={id:'u1',created_at:new Date().toISOString()}; }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if MOB else await b.new_context(viewport={'width':1440,'height':900})
    await ctx.grant_permissions(['clipboard-read','clipboard-write'])
    await ctx.add_init_script(INIT); await ctx.add_init_script(init(db(),'ua1','a@test.com',{'nickname':'Alice A','username':'alice','usernameSynced':'alice','birthday':'1990-01-01'})); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000); s='m' if MOB else 'd'
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=600; c.height=400; const x=c.getContext('2d'); const g=x.createLinearGradient(0,0,600,400); g.addColorStop(0,'#3aa0ff'); g.addColorStop(1,'#ff2d78'); x.fillStyle=g; x.fillRect(0,0,600,400); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'T',true,{aspect:1.5})",src); await pg.wait_for_timeout(1500)
    ck('card button in photocap',await pg.locator('[data-testid=ps-make-card]').count()==1)
    await pg.locator('[data-testid=ps-make-card]').click(); await pg.wait_for_timeout(1500)
    ck('composer opens',await pg.locator('[data-testid=card-composer]').count()==1)
    await pg.fill('[data-testid=card-title]','Happy Birthday'); await pg.locator('[data-testid=card-text-wave]').click(); await pg.locator('[data-testid=card-fx-confetti]').click(); await pg.wait_for_timeout(300)
    await pg.locator('[data-testid=card-ink-toggle]').click(); await pg.wait_for_timeout(400)
    bb=await pg.locator('#cdx-cv').bounding_box(); cx,cy=bb['x']+bb['width']*.3,bb['y']+bb['height']*.3
    await pg.mouse.move(cx,cy); await pg.mouse.down()
    for k in range(14): await pg.mouse.move(cx+k*10,cy+(k%3)*8); await pg.wait_for_timeout(25)
    await pg.mouse.up(); await pg.locator('[data-testid=card-ink-done]').click(); await pg.wait_for_timeout(300)
    ink=await pg.evaluate("()=>[CDX.C.ink.length, CDX.C.ink[0].p.length, CDX.C.ink[0].p.slice(-1)[0][2]]")
    ck('magic ink recorded with timing',ink[0]==1 and ink[1]>8 and ink[2]>100,ink)
    sid=await pg.evaluate("()=>{ const s=vis(SONGS).find(x=>x.audioUrl); return s&&s.id; }")
    if sid:
      await pg.evaluate("()=>{ CDX.q=''; }"); await pg.locator(f'[data-testid=card-song-{sid}]').first.click(); await pg.wait_for_timeout(300)
      ck('song attached',await pg.locator('[data-testid=card-music-picked]').count()==1)
    await pg.wait_for_timeout(1800); await pg.screenshot(path=f'/tmp/cdx_{s}1.png')
    mid=await pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=300; c.height=200; cdxDraw(c.getContext('2d'),300,200,1.2+ (cdxInkEnd(CDX.C)/2),CDX.C,CDX.A); const full=document.createElement('canvas'); full.width=300; full.height=200; cdxDraw(full.getContext('2d'),300,200,30,CDX.C,CDX.A); return [c.toDataURL()!==full.toDataURL()]; }")
    ck('ink is drawn progressively (half-way frame differs from the end)',mid[0])
    await pg.locator('[data-testid=card-share-link]').click(); await pg.wait_for_timeout(1200)
    cid=await pg.evaluate("()=>CDX.id")
    ck('shared, got a link id',bool(cid),cid)
    await pg.evaluate("()=>cdxClose()"); await pg.wait_for_timeout(400)
    await pg.evaluate("(id)=>{ location.hash='#/card/'+id; }",cid); await pg.wait_for_timeout(1500)
    ck('viewer opens from link',await pg.locator('[data-testid=card-viewer-open]').count()==1)
    await pg.locator('[data-testid=card-viewer-open]').click(); await pg.wait_for_timeout(2500)
    await pg.screenshot(path=f'/tmp/cdx_{s}2.png')
    ck('viewer plays',await pg.evaluate("()=>CDV&&CDV.on===true"))
    await pg.evaluate("(id)=>{ const d=JSON.parse(localStorage.getItem('__mock_sb_db')); d.cards[id].data.title='Updated!'; d.cards[id].updated_at='x2'; localStorage.setItem('__mock_sb_db',JSON.stringify(d)); return cdvPoll(); }",cid); await pg.wait_for_timeout(800)
    ck('live update reaches the viewer',await pg.evaluate("()=>CDV.C.title")=='Updated!')
    await pg.locator('[data-testid=card-viewer-close]').click(); await pg.wait_for_timeout(500)
    ck('viewer closes',await pg.locator('#cdv').count()==0)
    ck('no errors',not errs,errs[:3]); await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
