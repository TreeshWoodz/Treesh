import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).filter(l=>l.sec).length>1&&s.lyrics.some(l=>l.t>0))||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
        if await lt.count(): await lt.tap(); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>npsOpen()"); await pg.wait_for_timeout(800)
        ck('theme panel has countdown', await pg.locator('[data-testid=nps-pps-cd-on]').count()>0)
        await pg.evaluate("()=>document.querySelector('[data-testid=nps-pps-cd-on]').click()"); await pg.wait_for_timeout(400)
        ck('cd saved on', await pg.evaluate("()=>perfOpts().cd==='on' && !!document.querySelector('[data-testid=nps-pps-cd-on].on')"))
        await pg.evaluate("()=>npsClose(true)"); await pg.wait_for_timeout(300)
        info=await pg.evaluate("()=>{ const P=lysmParts(curSong()); const p=P.find(x=>x.t!=null&&x.end&&x.end-x.t>14); if(!p) return null; audio.currentTime=p.t+1; audio.pause&&audio.pause(); return [p.role,p.t,p.end]; }")
        print('  part', info); await pg.wait_for_timeout(1200)
        r=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=perf-countdown]'); return e&&[e.classList.contains('is-on'), e.querySelector('b').textContent, e.getAttribute('aria-label')]; }")
        print('  cd', r); ck('always mode shows time left', r and r[0] and r[1])
        await pg.screenshot(path='shots/ppc_on.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{ state.perfOpts=Object.assign({},perfOpts(),{cd:'soon'}); savePerfOpts(); }"); await pg.wait_for_timeout(800)
        r=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=perf-countdown]'); return !!(e&&e.classList.contains('is-on')); }")
        ck('last-10s hidden far from end', not r)
        await pg.evaluate("(i)=>{ audio.currentTime=i[2]-4; }", info); await pg.wait_for_timeout(900)
        r=await pg.evaluate("()=>{ const e=document.querySelector('[data-testid=perf-countdown]'); return e&&[e.classList.contains('is-on'), e.classList.contains('is-soon'), e.querySelector('b').textContent]; }")
        print('  soon', r); ck('last-10s shows near end', r and r[0] and r[1])
        await pg.screenshot(path='shots/ppc_soon.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{ state.perfOpts=Object.assign({},perfOpts(),{cd:'off'}); savePerfOpts(); }"); await pg.wait_for_timeout(600)
        ck('off removes', await pg.locator('[data-testid=perf-countdown]').count()==0)
        await pg.evaluate("()=>{ npsClose&&npsClose(true); state.npOpen=false; renderNP&&renderNP(); state.settingsTab='display'; navigate('settings'); }"); await pg.wait_for_timeout(1200)
        ck('settings has countdown', await pg.locator('[data-testid=settings-pps-cd-soon]').count()>0)
        ck('no errors '+str(errs[:3]), not errs)
        print('RESULT', sum(res),'pass', len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
