# lyrics slide transition, in-player sheets (details / add to playlist), lyrics spotlight header
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT, GEO
from qswipe import touch_drag
R=[]
def ck(name,cond,info=''):
    R.append((name,bool(cond))); print(('PASS' if cond else 'FAIL'),name,info)
SONG='savionce-talk-about-me'
BODY="""()=>{ const b=document.querySelector('#np .np9-body'), d=[...b.querySelectorAll('[data-testid="np-dock"]')].filter(e=>e.getClientRects().length)[0], a=[...b.querySelectorAll('[data-testid="np-actions"]')][0], g=document.querySelector('#np .npl-ghost');
 const parts=[...b.querySelectorAll('.npl-part')]; const gd=g&&g.querySelector('.np9-dock');
 return {t:getComputedStyle(b).transform,cls:b.className,ghost:document.querySelectorAll('#np .npl-ghost').length,parts:parts.length,partCls:parts.map(p=>p.className.split(' ')[0]).slice(0,5), partL:parts.length?Math.round(parts[0].getBoundingClientRect().left):null,
  dock:d?[Math.round(d.getBoundingClientRect().left),Math.round(d.getBoundingClientRect().top),getComputedStyle(d).opacity]:null, dockInParts:parts.some(p=>p.contains(d)), ghostDock:gd?getComputedStyle(gd).visibility:'none', lines:document.querySelectorAll('#np #np-lyrics .np-line.npl-line').length, upParts:[...b.querySelectorAll('.npl-in-up')].length}; }"""
SHEET="""()=>{ const h=document.getElementById('npx'), p=h&&h.querySelector('.npx-panel'), r=document.querySelector('#np .np9'); if(!p) return null; const P=p.getBoundingClientRect();
  const c=p.querySelector('[data-testid="np-sheet-close"]'), t=p.querySelector('[data-testid="np-sheet-title"]'), C=c.getBoundingClientRect(), T=t.getBoundingClientRect();
  return {tid:p.dataset.testid, l:Math.round(P.left), w:Math.round(P.width), open:r.classList.contains('nq-open'), closeLeft:C.left<T.left, title:t.textContent.trim(), modal:document.querySelector('#modal').children.length, x:!!p.querySelector('[data-act="modal-close"]')}; }"""
CAST="""()=>{ const r=document.querySelector('#np .np9'), c=r.querySelector('.lyh-cast'), ly=r.querySelector('#np-lyric-region'), tt=r.querySelector('.np-side button[data-act="toggle-lyrics"] .min-w-0 > p'), side=r.querySelector('.np-side'), top=r.querySelector('.np9-top');
  if(!c) return null; const cs=getComputedStyle(c), C=c.getBoundingClientRect(), L=ly.getBoundingClientRect(), S=side.getBoundingClientRect();
  return {lyh:r.classList.contains('lyh'), disp:cs.display, pills:[...c.querySelectorAll('.lyh-pill')].map(p=>[p.dataset.testid,!!p.querySelector('img')]), sec:(c.querySelector('.lyh-sec')||{}).textContent||'',
   castB:Math.round(C.bottom), lyT:Math.round(L.top), sideT:Math.round(S.top), titleFull:tt.scrollWidth<=tt.clientWidth+1&&tt.scrollHeight<=tt.clientHeight+1, titleH:Math.round(tt.getBoundingClientRect().height), perf:getComputedStyle(document.getElementById('np-performer')).display,
   topVis:top?getComputedStyle(top).display:'', idle:r.classList.contains('np-idle')}; }"""
async def phone(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    await ctx.add_init_script(INIT+"localStorage.setItem('treesh_np_idle','true');"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("(id)=>{ playSong(SONG_BY_ID[id],SONGS); state.npOpen=true; renderNP(); }",SONG); await pg.wait_for_timeout(1500)
    # lyrics slide in from the right
    await pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first.tap(); await pg.wait_for_timeout(120)
    m=await pg.evaluate(BODY); print('lyr mid',m); await pg.screenshot(path='/app/memory/tests/_lt_m_in.jpg',quality=40)
    ck('phone lyric lines cascade up into view',m['ghost']==1 and m['lines']>=4 and 'npl' not in m['cls'],m)
    ck('phone controls stay on screen while lyrics come in',m['dock'] and abs(m['dock'][0]-20)<=2 and 600<=m['dock'][1]<=640 and m['dock'][2]=='1' and not m['dockInParts'] and m['ghostDock']=='hidden',m)
    await pg.wait_for_timeout(1700); m=await pg.evaluate(BODY)
    ck('phone lyrics settle, ghost gone, no leftover classes',m['ghost']==0 and m['parts']==0 and m['lines']==0 and 'np-content-in' not in m['cls'] and m['t'] in ('none','matrix(1, 0, 0, 1, 0, 0)'),m)
    ck('phone lyric ids unique after transition',await pg.evaluate("()=>document.querySelectorAll('#np-lyrics').length")==1)
    await pg.evaluate("()=>{ const e=[...document.querySelectorAll('#np [data-testid=\"now-playing-lyrics-tab\"]')].filter(e=>e.getClientRects().length)[0]; e.click(); }"); await pg.wait_for_timeout(120)
    m=await pg.evaluate(BODY); print('back mid',m); ck('phone closing lyrics: content rises back, controls stay',m['upParts']>=1 and m['ghost']==1 and m['dock'] and m['dock'][2]=='1' and not m['dockInParts'],m)
    await pg.wait_for_timeout(1200)
    # queue after lyrics closed: content moves out of the way (bug)
    await pg.locator('#np [data-testid="now-playing-queue-button"]').first.tap(); await pg.wait_for_timeout(1500)
    g=await pg.evaluate(GEO); ck('phone queue after lyrics: content moves aside',g['open'] and g['bodyO']=='0' and g['bodyT']!='none',(g['bodyT'],g['bodyO']))
    await pg.locator('#queue [data-testid="queue-close-button"]').tap(); await pg.wait_for_timeout(1100)
    # details sheet
    await pg.locator('#np [data-testid="now-playing-info-button"]').first.tap(); await pg.wait_for_timeout(1300)
    sh=await pg.evaluate(SHEET); print('meta',sh); await pg.screenshot(path='/app/memory/tests/_sh_m_meta.jpg',quality=45)
    ck('phone details open inside the player',sh and sh['tid']=='np-sheet-meta' and sh['open'] and sh['modal']==0 and sh['l']==0,sh)
    ck('phone details header: back arrow left, title right, no X',sh and sh['closeLeft'] and sh['title']=='Song details' and not sh['x'],sh)
    g=await pg.evaluate(GEO); ck('phone details pushes the player content aside',g['bodyO']=='0',g['bodyO'])
    ck('phone details shows credits',await pg.locator('#npx [data-testid="metadata-stats"]').count()==1)
    await touch_drag(pg,100,520,240,4,steps=10,dt=16); await pg.wait_for_timeout(1200)
    ck('phone details swipe right closes',await pg.evaluate("()=>!NPX.kind&&!document.querySelector('#npx .npx-panel')&&!document.querySelector('#np .np9').classList.contains('nq-open')"))
    g=await pg.evaluate(GEO); ck('phone content back after details',g['bodyT']=='none' and g['bodyO']=='1',(g['bodyT'],g['bodyO']))
    # add to playlist sheet
    await pg.evaluate("()=>{ if(!state.playlists.length){ createPlaylist('Road trip',[]); } }"); await pg.wait_for_timeout(300)
    await pg.locator('#np [data-testid="np-add-button"]').first.tap(); await pg.wait_for_timeout(1300)
    sh=await pg.evaluate(SHEET); print('atp',sh); await pg.screenshot(path='/app/memory/tests/_sh_m_atp.jpg',quality=45)
    ck('phone add to playlist opens inside the player',sh and sh['tid']=='np-sheet-atp' and sh['title']=='Add to playlist' and sh['modal']==0,sh)
    pid=await pg.evaluate("()=>state.playlists[0].id")
    await pg.locator(f'#npx [data-testid="atp-pl-{pid}"]').tap(); await pg.wait_for_timeout(600)
    ck('phone adding keeps the sheet open and ticks the playlist',await pg.evaluate("(p)=>!!NPX.kind&&state.playlists[0].songIds.includes(curSong().id)&&!!document.querySelector(`#npx [data-testid=\"atp-pl-${p}\"].on`)",pid))
    await pg.locator('#npx [data-testid="np-sheet-close"]').tap(); await pg.wait_for_timeout(900)
    ck('phone back arrow closes add to playlist',await pg.evaluate("()=>!NPX.kind"))
    # switching from queue to details swaps panels
    await pg.locator('#np [data-testid="now-playing-queue-button"]').first.tap(); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>openMetadata(curSong().id)"); await pg.wait_for_timeout(1000)
    g=await pg.evaluate(GEO); ck('phone queue -> details swap keeps content aside',not g['qOpen'] and g['open'] and g['bodyO']=='0',(g['qOpen'],g['open'],g['bodyO']))
    await pg.evaluate("()=>npxClose()"); await pg.wait_for_timeout(900)
    # spotlight header via setting
    await pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first.tap(); await pg.wait_for_timeout(1500)
    c=await pg.evaluate(CAST); ck('phone compact header by default',c and not c['lyh'] and c['disp']=='none',c)
    await pg.evaluate("()=>{ state.npsOpen=true; renderNP(); }"); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>lyhToggle()"); await pg.wait_for_timeout(900)
    c=await pg.evaluate(CAST); print('lyh',c); await pg.screenshot(path='/app/memory/tests/_lyh_m_on.jpg',quality=45)
    ck('phone spotlight header on with setting',c['lyh'] and c['disp']=='flex' and c['perf']=='none',c)
    ck('phone pills have artist photos',len(c['pills'])>=1 and all(p[1] for p in c['pills']),c['pills'])
    ck('phone pills sit above the lyrics, not over them',c['castB']<=c['lyT']+1,(c['castB'],c['lyT']))
    ck('phone whole title shown',c['titleFull'],c)
    ck('phone controls still showing with the setting',await pg.evaluate("()=>getComputedStyle(document.querySelector('#np .np9-dock')).opacity")=='1')
    ck('phone setting persisted',await pg.evaluate("()=>localStorage.getItem('treesh_ly_head')")=='true')
    # idle: top row goes, header moves to top
    await pg.evaluate("()=>{ state.npsOpen=false; renderNP(); npiSleep(); }"); await pg.wait_for_timeout(2200)
    c=await pg.evaluate(CAST); print('idle',c); await pg.screenshot(path='/app/memory/tests/_lyh_m_idle.jpg',quality=45)
    ck('phone idle: top row gone, header at the top',c['idle'] and c['topVis']=='none' and c['sideT']<=40,c)
    ck('phone idle: pills above lyrics',c['castB']<=c['lyT']+1,c)
    await pg.evaluate("()=>npiWake(true)"); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>lyhToggle()"); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{ npiSleep(); }"); await pg.wait_for_timeout(2000)
    c=await pg.evaluate(CAST); ck('phone idle without setting still uses spotlight header',c['idle'] and not c['lyh'] and c['disp']=='flex' and c['sideT']<=40,c)
    await pg.screenshot(path='/app/memory/tests/_lyh_m_idle2.jpg',quality=45)
    ck('phone no page errors',not errs,errs)
    await ctx.close()
async def desk(b):
    ctx=await b.new_context(viewport={'width':1440,'height':900})
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    await pg.evaluate("(id)=>{ playSong(SONG_BY_ID[id],SONGS); state.npOpen=true; renderNP(); }",SONG); await pg.wait_for_timeout(1500)
    d0=await pg.evaluate(BODY); await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(60)
    m=await pg.evaluate(BODY); print('d lyr mid',d0['dock'],m)
    ck('desk controls glide (not slide out) into the lyrics layout',m['dock'] and m['dock'][2]=='1' and not m['dockInParts'] and m['ghostDock']=='hidden',m)
    await pg.wait_for_timeout(1700); m2=await pg.evaluate(BODY); ck('desk controls settle, no inline leftovers',m2['parts']==0 and m2['ghost']==0 and await pg.evaluate("()=>{ const d=document.querySelector('#np [data-testid=\"np-dock\"]'); return !d.style.transform; }"),m2)
    await pg.evaluate("()=>openAddToPlaylist(curSong().id)"); await pg.wait_for_timeout(1300)
    sh=await pg.evaluate(SHEET); print('d atp',sh); await pg.screenshot(path='/app/memory/tests/_sh_d_atp.jpg',quality=45)
    ck('desk add to playlist opens on the right of the player',sh and sh['tid']=='np-sheet-atp' and sh['l']>900 and sh['open'],sh)
    p=await pg.evaluate("()=>{const r=document.querySelector('#npx .npx-panel').getBoundingClientRect(); return [r.left,r.top]}")
    x0=p[0]+120; y0=p[1]+260; await pg.mouse.move(x0,y0); await pg.mouse.down()
    for i in range(1,12): await pg.mouse.move(x0+22*i,y0+2); await pg.wait_for_timeout(16)
    await pg.mouse.up(); await pg.wait_for_timeout(1300)
    ck('desk drag right closes the sheet',await pg.evaluate("()=>!NPX.kind&&!document.querySelector('#np .np9').classList.contains('nq-open')"))
    await pg.evaluate("()=>lyhToggle()"); await pg.wait_for_timeout(900)
    c=await pg.evaluate(CAST); print('d lyh',c); await pg.screenshot(path='/app/memory/tests/_lyh_d_on.jpg',quality=45)
    ck('desk spotlight: pills under title, photos',c['disp']=='flex' and all(x[1] for x in c['pills']) and c['perf']=='none',c)
    await pg.evaluate("()=>lyhToggle()"); await pg.wait_for_timeout(300)
    ck('desk no page errors',not errs,errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await phone(b); await desk(b); await b.close()
    print('RESULT',sum(1 for _,c in R if c),'pass',sum(1 for _,c in R if not c),'fail')
if __name__=="__main__": asyncio.run(main())
