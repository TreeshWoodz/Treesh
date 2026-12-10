# T1: Replay rewards, lyrics menu + Fix lyrics->LyricFlow, Song Facts, PhotoCap video import
import asyncio, base64, os
from _t43h import *
from _vs import MK
res=[]
def ck(n,c,x=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n, x)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            tag='mob' if mob else 'desk'
            ctx,pg,errs=await open_ctx(p,b,mob)
            # ---- Replay
            await pg.evaluate("()=>{ localStorage.setItem('treesh_replay_preview','force'); rpOpen(); }"); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>rpGo(RP.L.length-1,1)"); await pg.wait_for_timeout(1800)
            ck(tag+' gift slide', await pg.locator('[data-testid=replay-slide-gift]').count()>0)
            r=await pg.evaluate("()=>['replay-reward-banner','replay-reward-badge','replay-reward-decor'].map(t=>{const e=document.querySelector('[data-testid='+t+']'); return e?e.getClientRects().length>0:false})")
            ck(tag+' gift has banner/badge/decor visible', all(r), r)
            await pg.screenshot(path=f'shots/t1_rp_{tag}.jpg',quality=40,type='jpeg')
            for t in ('replay-decor-pf','replay-decor-nav'):
                l=pg.locator(f'[data-testid={t}]').first
                await (l.tap() if mob else l.click()); await pg.wait_for_timeout(400)
                ck(f'{tag} {t} toggled on', await l.get_attribute('aria-checked')=='true')
            l=pg.locator('[data-testid=replay-use-banner]').first; await (l.tap() if mob else l.click()); await pg.wait_for_timeout(900)
            ck(tag+' banner applied', await pg.evaluate("()=>/^data:image/.test(state.profileBanner||'')"))
            await pg.evaluate("()=>rpClose()"); await pg.wait_for_timeout(1000)
            sel='#mobile-nav .rpd' if mob else '[data-testid=sidebar-profile-button] .rpd'
            n=await pg.locator(sel).count()
            an=await pg.evaluate(f"()=>{{const e=document.querySelector('{sel}'); if(!e) return null; const all=[e,...e.querySelectorAll('*')]; return all.map(x=>getComputedStyle(x).animationName).filter(a=>a&&a!='none')}}")
            ck(f'{tag} nav/sidebar avatar animated ring', n>0 and an, an)
            await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(2000)
            an=await pg.evaluate("()=>{const e=document.querySelector('#profile-panel .rpd'); if(!e) return null; return [e,...e.querySelectorAll('*')].map(x=>getComputedStyle(x).animationName).filter(a=>a&&a!='none')}")
            ck(f'{tag} profile avatar animated ring', an, an)
            bn=await pg.evaluate("()=>{const p=document.getElementById('profile-panel'); return [...p.querySelectorAll('img,[style*=background]')].some(e=>(e.src||e.style.backgroundImage||'').includes('data:image'))}")
            ck(f'{tag} banner shown on profile', bn)
            await pg.screenshot(path=f'shots/t1_rp_prof_{tag}.jpg',quality=40,type='jpeg')
            await pg.evaluate("()=>closeProfile(true)"); await pg.wait_for_timeout(1500)
            # ---- lyrics menu + LyricFlow
            await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).some(l=>l.sec)&&s.lyrics.length>8)||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
            lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
            if await lt.count(): await (lt.tap() if mob else lt.click()); await pg.wait_for_timeout(1200)
            txt=await pg.evaluate("()=>document.body.innerText.includes('View Song Map')")
            if not txt:
                mb=pg.locator('[data-testid=lyrics-tools-menu-button] >> visible=true').first
                if await mb.count(): await (mb.tap() if mob else mb.click()); await pg.wait_for_timeout(800)
                txt=await pg.evaluate("()=>document.body.innerText.includes('View Song Map')")
            items=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=lyrictool-], [data-act=lyrics-edit]')].filter(e=>e.getClientRects().length).map(e=>(e.dataset.testid||e.dataset.act)+':'+e.textContent.trim().slice(0,25))")
            print('  lyric items', items)
            ck(tag+' menu has View Song Map', txt)
            fx=pg.locator('[data-act=lyrics-edit] >> visible=true').first
            if await fx.count():
                await (fx.tap() if mob else fx.click()); await pg.wait_for_timeout(1500)
                r=await pg.evaluate("()=>{const b=document.querySelector('[data-testid=ls-close]'); return [!!state.lsOpen, b&&b.getAttribute('aria-label'), b&&!!b.querySelector('[data-lucide=arrow-left], .lucide-arrow-left')]}")
                ck(tag+' Fix lyrics opens LyricFlow w/ Back arrow', r[0] and r[1]=='Back to player' and r[2], r)
                await pg.screenshot(path=f'shots/t1_lf_{tag}.jpg',quality=40,type='jpeg')
                cl=pg.locator('[data-testid=ls-close] >> visible=true').first
                await (cl.tap() if mob else cl.click()); await pg.wait_for_timeout(1500)
                r=await pg.evaluate("()=>[!!state.lsOpen, !!state.npOpen]")
                ck(tag+' closing LyricFlow returns to player', not r[0] and r[1], r)
            else: ck(tag+' Fix lyrics item visible', False, items)
            # ---- Song facts
            await pg.evaluate("()=>{ try{closeModal()}catch(e){}; const s=curSong(); openPerfMenu(s.artist, (s.artistIds||[])[0]); }"); await pg.wait_for_timeout(1000)
            sf=pg.locator('[data-testid=perf-song-facts] >> visible=true').first
            if await sf.count():
                await (sf.tap() if mob else sf.click()); await pg.wait_for_timeout(1500)
                t=await pg.evaluate("()=>{const m=[...document.querySelectorAll('#modal2, #modal')].map(e=>e.innerText).join(' | '); return m.slice(0,600)}")
                import re
                nums=re.findall(r'(\d+)\s*\n?\s*(verses?|words?|Verses?|Words?|VERSES?|WORDS?)',t)
                print('  facts', t.replace('\n',' / ')[:400])
                ck(tag+' song facts non-zero verses/words', nums and all(int(n)>0 for n,_ in nums), nums)
                await pg.screenshot(path=f'shots/t1_sf_{tag}.jpg',quality=40,type='jpeg')
            else: ck(tag+' perf-song-facts present', False)
            await pg.evaluate("()=>{try{closeModal()}catch(e){}; try{closeModal2&&closeModal2()}catch(e){}; state.npOpen=false; renderNP(); }"); await pg.wait_for_timeout(800)
            # ---- PhotoCap video
            if not os.path.exists('/tmp/clip.webm'):
                u=await pg.evaluate(MK,2); data=await pg.evaluate("async(u)=>{ const b=await (await fetch(u)).blob(); return await new Promise(r=>{ const f=new FileReader(); f.onload=()=>r(f.result.split(',')[1]); f.readAsDataURL(b); }); }",u)
                open('/tmp/clip.webm','wb').write(base64.b64decode(data))
            await pg.evaluate("()=>openImageStudioFree()"); await pg.wait_for_timeout(1000)
            l=pg.locator('[data-testid=is-mode-video] >> visible=true').first; await (l.tap() if mob else l.click()); await pg.wait_for_timeout(900)
            try:
                async with pg.expect_file_chooser(timeout=5000) as fc: await pg.locator('[data-testid=vs-new-import] >> visible=true').first.click()
                f=await fc.value; await f.set_files('/tmp/clip.webm'); await pg.wait_for_timeout(6000)
                r=await pg.evaluate("()=>[!!document.getElementById('vs-root'), _vs&&_vs.p.media.length, _vs&&_vs.p.clips.length, document.querySelectorAll('#vs-root .vs-clip, #vs-root [data-clip]').length]")
                ck(tag+' video imported into timeline', r[0] and r[2]>0 and r[3]>0, r)
                await pg.screenshot(path=f'shots/t1_vs_{tag}.jpg',quality=40,type='jpeg')
            except Exception as e: ck(tag+' video import', False, str(e)[:200])
            pe=[e for e in errs if 'PAGEERR' in e]; ck(tag+' no page errors', not pe, errs[:4])
            await ctx.close()
        print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
