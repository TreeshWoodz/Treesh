# T1: back buttons, settings tabs, mini marquee, name fit, perf countdown
import asyncio
from _t43h import *
res=[]
def ck(n,c,x=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n, x)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        # ---- desktop
        ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>navigate('artists')"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>navigate('song',SONGS[2].id)"); await pg.wait_for_timeout(1200)
        await pg.locator('[data-testid=song-page-back-button] >> visible=true').first.click(); await pg.wait_for_timeout(1300)
        r=await pg.evaluate("()=>state.view"); ck('desk song back -> artists', r=='artists', r)
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>navigate('song',SONGS[2].id)"); await pg.wait_for_timeout(1200)
        await pg.locator('[data-testid=song-page-back-button] >> visible=true').first.dblclick(); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("()=>[state.view, mkHome()]"); ck('desk dbl back -> home', r[0]==r[1], r)
        # back via browser after dbl-back: should not jump weird
        # settings tabs
        await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("()=>{const t=document.querySelector('[data-testid=settings-tabs]'); if(!t) return null; const ks=[...t.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().top)); return [new Set(ks).size, ks.length, t.scrollWidth, t.clientWidth]}")
        ck('settings tabs single row', r and r[0]==1, r)
        await pg.mouse.move(900,500); await pg.mouse.wheel(0,1500); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>{const t=document.querySelector('[data-testid=settings-tabs]'); const cs=getComputedStyle(t); return [t.className.includes('is-stuck'), cs.backdropFilter||cs.webkitBackdropFilter, cs.backgroundColor, Math.round(t.getBoundingClientRect().top), scrollY, (document.scrollingElement||{}).scrollTop]}")
        ck('settings tabs stuck frosted after scroll', r[0] and r[1] and r[1]!='none', r)
        await pg.screenshot(path='shots/t1_set_stuck.jpg',quality=40,type='jpeg')
        # settings countdown
        r=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=settings-pps-cd-]')].map(e=>e.dataset.testid+':'+e.textContent.trim())")
        ck('settings pps countdown off/soon/on', len(r)==3 and 'Last 10s' in ' '.join(r), r)
        if r:
            await pg.evaluate("()=>document.querySelector('[data-testid=settings-pps-cd-on]').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300)
            await pg.locator('[data-testid=settings-pps-cd-on]').click(); await pg.wait_for_timeout(400)
            ck('settings cd=on saved', await pg.evaluate("()=>perfOpts().cd")=='on')
        ck('desk errors', not errs, errs[:3]); await ctx.close()
        # ---- mobile
        ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>navigate('artists')"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>navigate('song',SONGS[2].id)"); await pg.wait_for_timeout(1200)
        await pg.locator('[data-testid=song-page-back-button] >> visible=true').first.tap(); await pg.wait_for_timeout(1300)
        r=await pg.evaluate("()=>state.view"); ck('mob song back -> artists', r=='artists', r)
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(800)
        await pg.go_back(); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>[state.view, !!document.querySelector('#modal > .pm-bd')]"); ck('mob go_back closes song menu', r[0]=='artists' and not r[1], r)
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.tap(); await pg.wait_for_timeout(1000)
        tb=await pg.evaluate("()=>{const r=document.getElementById('nt-root'); if(!r) return null; const hd=r.querySelector('header, .nt-top, [class*=top]'); const bs=[...r.querySelectorAll('button')].filter(b=>{const q=b.getBoundingClientRect(); return q.width&&q.top<110&&q.bottom>0;}).map(b=>b.dataset.testid||b.getAttribute('aria-label')||b.textContent.trim().slice(0,15)); return bs}")
        print('  mob notif top buttons', tb)
        ck('mob notif top bar only back+menu', tb is not None and len(tb)==2, tb)
        await pg.screenshot(path='shots/t1_nt_mob.jpg',quality=40,type='jpeg')
        await pg.go_back(); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>[state.view, !!state.ntOpen, !!document.getElementById('nt-root')]"); ck('mob go_back closes notifications', r[0]=='artists' and not r[1], r)
        # mini marquee
        await pg.evaluate("()=>{ const s=SONGS.slice().sort((a,b)=>b.title.length-a.title.length)[0]; s._t=s.title; s.title='A Really Long Song Title That Will Not Fit In The Mini Player Bar'; playSong(s,SONGS); state.npOpen=false; renderNP&&renderNP(); }"); await pg.wait_for_timeout(2500)
        r=await pg.evaluate("()=>{const p=document.querySelector('p[data-testid=mini-title]'); if(!p) return null; const t=p.querySelector('.npmq-t'); return [p.className, t?getComputedStyle(t).animationName:'', p.textContent.slice(0,40)]}")
        ck('mini long title scrolls (mmq)', r and 'mmq' in r[0] and r[1] not in ('','none'), r)
        await pg.screenshot(path='shots/t1_mini.jpg',quality=40,type='jpeg')
        # name fit
        await pg.set_viewport_size({'width':390,'height':844})
        await pg.evaluate("()=>{ state.profile.nickname='PrettyBoyQuenTheGreatest'; openProfile(); }"); await pg.wait_for_timeout(2500)
        r=await pg.evaluate("""()=>{ const out=[]; document.querySelectorAll('#profile-panel h1, #profile-panel h2, #profile-panel [class*=name], #profile-panel b, #profile-panel p').forEach(e=>{ if(!e.getClientRects().length) return; if(!e.textContent.includes('PrettyBoyQuen')) return; if(e.children.length>2) return; const rs=e.getClientRects(); const rr=document.createRange(); rr.selectNodeContents(e); const lines=new Set([...rr.getClientRects()].map(q=>Math.round(q.top))).size; const q=e.getBoundingClientRect(); out.push([e.tagName, e.dataset.testid||e.className.toString().slice(0,30), lines, Math.round(q.left), Math.round(q.right), e.scrollWidth>e.clientWidth+1, e.style.zoom||getComputedStyle(e).zoom]); }); return out; }""")
        print('  name els', r)
        ck('long name not broken / not overflowing', r and all(x[2]==1 and not x[5] and x[3]>=0 and x[4]<=392 for x in r), r)
        await pg.screenshot(path='shots/t1_name.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>closeProfile(true)"); await pg.wait_for_timeout(1500)
        # What's New carousel names
        await pg.evaluate("()=>navigate(mkHome())"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""()=>[...document.querySelectorAll('.wn-viewport h3')].filter(e=>e.getClientRects().length).map(e=>{ const words=e.textContent.trim().split(/\\s+/); const rr=document.createRange(); rr.selectNodeContents(e); const lines=new Set([...rr.getClientRects()].map(q=>Math.round(q.top))).size; return [e.textContent.trim().slice(0,30), lines, words.length, e.scrollWidth>e.clientWidth+1]; })""")
        print('  wn names', r)
        ck('whats new names no mid-word break', r and all(x[1]<=x[2] and not x[3] for x in r), r)
        # perf countdown in player
        await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).some(l=>l.sec)&&s.lyrics.length>8)||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>npsOpen()"); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=nps-pps-cd-]')].map(e=>e.dataset.testid+':'+e.textContent.trim())")
        ck('nps countdown segment', len(r)==3, r)
        if r:
            await pg.evaluate("()=>document.querySelector('[data-testid=nps-pps-cd-on]').click()"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>npsClose(true)"); await pg.wait_for_timeout(400)
        lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
        if await lt.count(): await lt.tap(); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ const P=ppcParts(); const p=P.find(x=>x.end&&x.end-x.t>8)||P[0]; window.__pp=p; audio.currentTime=p.t+1; }"); await pg.wait_for_timeout(1800)
        r=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=perf-countdown]'); const p=window.__pp; return [e&&e.className, e&&e.textContent, p&&(p.end-audio.currentTime).toFixed(1), perfOpts().cd] }")
        print('  countdown', r)
        ok=False
        try: ok=r[0] and 'is-on' in r[0] and abs(int(r[1].rstrip('s'))-float(r[2]))<=1.5
        except Exception: pass
        ck('countdown chip shows seconds left', ok, r)
        await pg.screenshot(path='shots/t1_cd.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{ npsOpen(); }"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>document.querySelector('[data-testid=nps-pps-cd-soon]').click()"); await pg.wait_for_timeout(300); await pg.evaluate("()=>npsClose(true)"); await pg.wait_for_timeout(1200)
        r=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=perf-countdown]'); const p=window.__pp; return [e&&e.className, (p.end-audio.currentTime).toFixed(1)] }")
        ck('soon mode hidden when >10s left', (not r[0] or 'is-on' not in r[0]) if float(r[1])>10.5 else True, r)
        ck('mob errors', not errs, errs[:3])
        print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
