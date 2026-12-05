import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
R={'pass':0,'fail':0}
def ck(n,c,x=''):
    R['pass' if c else 'fail']+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
BAR="""()=>{ const b=document.querySelector('#np .np9-top .dlt'); if(!b) return null; const r=b.getBoundingClientRect(); const kids=[...b.children];
  return {w:Math.round(r.width), x:Math.round(r.left), wide:b.classList.contains('is-wide'), n:kids.length, last:kids[kids.length-1].dataset.testid, ids:kids.map(k=>k.dataset.testid), vis:kids.filter(k=>k.getBoundingClientRect().width>30&&getComputedStyle(k).opacity>0.9).length, titles:kids.filter(k=>k.hasAttribute('title')).length, labels:kids.filter(k=>!k.getAttribute('aria-label')).length,
   style:(e=>e?Math.round(e.getBoundingClientRect().left):null)(document.querySelector('#np [data-testid=np-style-btn]'))}; }"""
TIP="(id)=>{ const b=document.querySelector(`#np .dlt [data-testid=\"${id}\"]`); const cs=getComputedStyle(b,'::after'); return [cs.content, cs.opacity]; }"
IDLE="""()=>{ const r=document.querySelector('#np .np9'), f=r.querySelector('.np9-lyr-foot'), ln=r.querySelector('#np-lyrics .np-line'), cv=r.querySelector('.np-side [data-act=toggle-lyrics] > div:first-child'), t=r.querySelector('.np9-top'), tt=r.querySelector('.np-side [data-act=toggle-lyrics] p');
  const g=e=>e?(x=>[Math.round(x.left),Math.round(x.top),Math.round(x.width),Math.round(x.height)])(e.getBoundingClientRect()):null;
  return {cls:(r.className.match(/np-idle|npi-ly|dly\\S*/g)||[]), foot:f?getComputedStyle(f).display:null, fs:ln?getComputedStyle(ln).fontSize:null, cover:g(cv), title:tt?[tt.textContent, getComputedStyle(tt).visibility, getComputedStyle(tt).opacity]:null, top:t?getComputedStyle(t).opacity:null, lyr:g(document.getElementById('np-lyrics')), shield:!!r.querySelector('.npi-shield')}; }"""
async def open_lyrics(pg):
    await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ const s=SONGS.find(x=>x.lyrics&&x.lyrics.length>12); playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await open_lyrics(pg); await pg.mouse.move(700,500)
        g=await pg.evaluate(BAR); print('collapsed',g)
        ck('toolbar exists, folded to one button', g and not g['wide'] and g['vis']==1 and g['w']<=50, g)
        ck('fold button sits last (next to Style)', g and g['last']=='np-lyric-toolbar-toggle' and g['style']>g['x'], g)
        ck('no native title duplicates, every tool named', g and g['titles']==0 and g['labels']==0, g)
        await pg.screenshot(path='/app/memory/tests/_tb_0.jpg',quality=45)
        tb=await pg.evaluate("()=>{ const r=document.querySelector('#np .dlt-tg').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }")
        await pg.mouse.move(tb[0],tb[1]); await pg.wait_for_timeout(900)
        g=await pg.evaluate(BAR); print('hover',g)
        ck('hover opens the toolbar', g['wide'] and g['vis']==g['n'] and g['w']>300, g)
        k=await pg.evaluate("()=>{ const r=document.querySelector('#np .dlt [data-testid=toggle-karaoke-button-d]').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }")
        await pg.mouse.move(k[0],k[1],steps=4); await pg.wait_for_timeout(1000)
        t=await pg.evaluate(TIP,'toggle-karaoke-button-d'); print('tip',t, await pg.evaluate("()=>{ const h=[...document.querySelectorAll(':hover')]; return h.slice(-2).map(e=>e.tagName+'.'+(e.dataset.testid||e.className.baseVal||e.className).toString().slice(0,40)); }"))
        ck('hovered tool shows its name', 'Karaoke' in t[0] and float(t[1])>0.9, t)
        ck('still open while moving across tools', (await pg.evaluate(BAR))['wide'])
        await pg.screenshot(path='/app/memory/tests/_tb_1.jpg',quality=45)
        await pg.mouse.move(600,500,steps=3); await pg.wait_for_timeout(900)
        g=await pg.evaluate(BAR); ck('folds away after the pointer leaves', not g['wide'] and g['vis']==1, g)
        # layout toggle works from the toolbar
        await pg.mouse.move(tb[0],tb[1]); await pg.wait_for_timeout(700)
        d=await pg.evaluate("()=>{ const r=document.querySelector('#np .dlt [data-testid=dly-layout-toggle]').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }")
        await pg.mouse.move(d[0],d[1],steps=3); await pg.mouse.click(d[0],d[1]); await pg.wait_for_timeout(900)
        ck('lyrics-only switch from toolbar', 'dly-focus' in (await pg.evaluate("()=>document.querySelector('#np .np9').className")))
        print('before 2nd', await pg.evaluate(BAR), d, await pg.evaluate("()=>{ const r=document.querySelector('#np .dlt [data-testid=dly-layout-toggle]').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2, LS.get('treesh_dly','x')]; }"), await pg.evaluate("()=>{ const h=[...document.querySelectorAll(':hover')]; return h.slice(-2).map(e=>e.tagName+'.'+(e.dataset.testid||'')); }"))
        print('efp', await pg.evaluate("(d)=>{ const e=document.elementFromPoint(d[0],d[1]); return [e&&e.tagName, e&&(e.dataset.testid||e.className.baseVal||e.className).toString().slice(0,50), document.documentElement.className.match(/vx-\\S*|npi\\S*/g), !!document.querySelector('#np .npi-shield')]; }", d))
        await pg.mouse.click(d[0],d[1]); await pg.wait_for_timeout(900)
        print('after 2nd', await pg.evaluate("()=>LS.get('treesh_dly','x')"))
        ck('side-by-side back', 'dly-focus' not in (await pg.evaluate("()=>document.querySelector('#np .np9').className")))
        # idle in lyrics view (desktop split)
        await pg.mouse.move(600,500,steps=2)
        base=await pg.evaluate(IDLE); print('base',base)
        await pg.evaluate("()=>{ localStorage.setItem('treesh_np_idle','true'); state.npIdle=true; renderNP(); }")
        await pg.wait_for_timeout(7600); s=await pg.evaluate(IDLE); print('idle',s)
        ck('desk lyrics: goes idle', 'np-idle' in s['cls'] and 'npi-ly' in s['cls'], s['cls'])
        ck('desk lyrics: controls gone, space reclaimed', s['foot']=='none' and s['top']=='0', s)
        ck('desk lyrics: lyrics grow', float(s['fs'][:-2])>float(base['fs'][:-2])+3, (base['fs'],s['fs']))
        ck('desk lyrics: cover grows into the freed space', s['cover'][2]>base['cover'][2]+40, (base['cover'],s['cover']))
        ck('desk lyrics: title still shown', s['title'][1]=='visible' and float(s['title'][2])>0.9, s['title'])
        await pg.screenshot(path='/app/memory/tests/_tb_idle_d.jpg',quality=45)
        await pg.mouse.move(640,520,steps=4); await pg.wait_for_timeout(1300)
        w=await pg.evaluate(IDLE); ck('desk lyrics: mouse move brings controls back', 'np-idle' not in w['cls'] and w['foot']!='none' and w['fs']==base['fs'], w)
        # focus mode idle
        await pg.evaluate("()=>{ LS.set('treesh_dly','focus'); renderNP(); }"); await pg.wait_for_timeout(7600)
        s=await pg.evaluate(IDLE); print('focus idle',s)
        ck('desk lyrics-only: idle + small cover kept', 'npi-ly' in s['cls'] and s['cover'] and s['cover'][2]==64 and s['title'][1]=='visible', s)
        await pg.screenshot(path='/app/memory/tests/_tb_idle_df.jpg',quality=45)
        await pg.evaluate("()=>{ LS.set('treesh_dly','split'); }")
        ck('desk no page errors', not errs, errs[:3]); await ctx.close()
        # phone
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await open_lyrics(pg)
        base=await pg.evaluate(IDLE); print('m base',base)
        await pg.evaluate("()=>{ localStorage.setItem('treesh_np_idle','true'); state.npIdle=true; renderNP(); }")
        await pg.wait_for_timeout(7600); s=await pg.evaluate(IDLE); print('m idle',s)
        ck('phone lyrics: goes idle, controls gone', 'npi-ly' in s['cls'] and s['foot']=='none', s)
        ck('phone lyrics: lyrics fill the freed space', s['lyr'][3]>base['lyr'][3]+120, (base['lyr'],s['lyr']))
        ck('phone lyrics: lyrics grow', float(s['fs'][:-2])>float(base['fs'][:-2])+2, (base['fs'],s['fs']))
        ck('phone lyrics: cover + title still shown', s['cover'] and s['cover'][2]>30 and s['title'][1]=='visible', s)
        await pg.screenshot(path='/app/memory/tests/_tb_idle_m.jpg',quality=45)
        await pg.tap('#np .npi-shield'); await pg.wait_for_timeout(1200)
        w=await pg.evaluate(IDLE); ck('phone lyrics: tap brings everything back', 'npi-ly' not in w['cls'] and w['foot']!='none', w)
        ck('phone no page errors', not errs, errs[:3]); await ctx.close()
        await b.close()
    print('RESULT',R['pass'],'pass',R['fail'],'fail')
asyncio.run(main())
