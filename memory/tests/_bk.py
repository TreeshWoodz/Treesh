import asyncio
from _t43h import *
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1200)
        st=lambda: pg.evaluate("()=>[state.view, !!document.querySelector('#modal > .pm-bd'), !!state.ntOpen, !!document.getElementById('vs-root'), !!document.querySelector('#modal2 > *')]")
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(800)
        await pg.go_back(); await pg.wait_for_timeout(900); r=await st(); ck('back closes song menu, stays on studios '+str(r), r[0]=='studios' and not r[1])
        await pg.locator('[data-testid=header-notifications-bell-btn] >> visible=true').first.tap(); await pg.wait_for_timeout(900)
        await pg.go_back(); await pg.wait_for_timeout(900); r=await st(); ck('back closes notifications '+str(r), r[0]=='studios' and not r[2])
        await pg.locator('[data-testid=studios-open-image] >> visible=true').first.tap(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-testid=is-mode-video] >> visible=true').first.tap(); await pg.wait_for_timeout(300)
        await pg.locator('[data-testid=vs-new-project] >> visible=true').first.tap(); await pg.wait_for_timeout(1200)
        await pg.go_back(); await pg.wait_for_timeout(1200); r=await st(); ck('back closes video studio '+str(r), r[0]=='studios' and not r[3])
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(700); await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>navigate('game')"); await pg.wait_for_timeout(900); await pg.go_back(); await pg.wait_for_timeout(900); r=await st(); ck('closed-by-button leaves no dead back step '+str(r), r[0]=='studios')
        # pills
        await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).some(l=>l.sec)&&s.lyrics.length>8)||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>npsOpen()"); await pg.wait_for_timeout(800)
        ck('player theme has pill styles', await pg.locator('[data-testid=pps-opt-neon]').count()>0)
        await pg.evaluate("()=>document.querySelector('[data-testid=pps-opt-neon]').click()"); await pg.wait_for_timeout(500)
        ck('neon applied', await pg.evaluate("()=>perfOpts().skin==='neon'&&!!document.querySelector('[data-testid=pps-opt-neon].is-on')"))
        await pg.evaluate("()=>npsClose(true)"); await pg.wait_for_timeout(300)
        lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
        if await lt.count(): await lt.tap(); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ try{ seekTo((curSong().lyrics.find(l=>l.sec&&l.t>0)||{t:5}).t+0.5); }catch(e){ state.audio.currentTime=10; } }"); await pg.wait_for_timeout(1500)
        print('  perf', await pg.evaluate("()=>{ const b=document.getElementById('np-performer'); return b&&[b.dataset.pps, b.innerHTML.length, getComputedStyle(b).display]; }"))
        await pg.screenshot(path='shots/pps_np.jpg',quality=40,type='jpeg'); await pg.evaluate("()=>npsOpen()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='shots/pps_nps.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>document.querySelector('[data-testid=pps-opt-auto]').click()"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ npsClose(true); lytSetAll&&lytSetAll('chat'); }") if await pg.evaluate("()=>typeof lytSetAll==='function'") else None
        await pg.evaluate("()=>{ npsClose(true); state.npOpen=false; renderNP&&renderNP(); state.settingsTab='display'; navigate('settings'); }"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=settings-perf]'); e&&e.scrollIntoView(); }"); await pg.wait_for_timeout(400)
        ck('settings new pill panel', await pg.locator('[data-testid=settings-perf-panel]').count()>0)
        if await pg.locator('[data-testid=settings-pps-opt-comic]').count():
            await pg.locator('[data-testid=settings-pps-opt-comic]').click(); await pg.wait_for_timeout(400)
            await pg.locator('[data-testid=pps-size-lg]').click(); await pg.wait_for_timeout(400)
            ck('settings changes saved', await pg.evaluate("()=>perfOpts().skin==='comic'&&perfOpts().size==='lg'"))
        await pg.screenshot(path='shots/pps_set.jpg',quality=40,type='jpeg')
        ck('no errors '+str(errs[:3]), not errs); print('RESULT',sum(res),'pass',len(res)-sum(res),'fail')
asyncio.run(main())
