# T1 debug 2: cross-track drag, music song add, export has audio, escape-closes-studio
import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
_src=open('/app/memory/tests/_vs.py').read(); exec(_src[_src.index('MK='):_src.index('async def main')])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append('console:'+m.text[:150]))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(800)
        await pg.click('[data-testid=is-mode-video]'); await pg.click('[data-testid=vs-new-project]'); await pg.wait_for_timeout(900)
        u1=await pg.evaluate(MK,2); u2=await pg.evaluate(MK,2)
        await pg.evaluate("async([a,b])=>{ const f=async(u,n,t)=>new File([await (await fetch(u)).blob()],n,{type:t}); await vsFiles([await f(a,'A.webm','video/webm'),await f(b,'B.webm','video/webm')]); }",[u1,u2]); await pg.wait_for_timeout(800)
        # cross-track drag B onto V2 at 0.5
        cl=pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(1); await cl.click(); bb=await cl.bounding_box(); v2=await pg.locator('[data-testid=vs-track-v2] .vs-lane').bounding_box(); pps=await pg.evaluate("()=>_vs.pps")
        await pg.mouse.move(bb['x']+20,bb['y']+20); await pg.mouse.down(); await pg.mouse.move(bb['x']+20-1.4*pps,v2['y']+20,steps=10); await pg.mouse.up(); await pg.wait_for_timeout(300)
        print('cross-track', await pg.evaluate("()=>[vsSel().track,+vsSel().start.toFixed(2)]"))
        # music list
        await pg.click('[data-testid=vs-tab-audio]'); await pg.wait_for_timeout(300); n=await pg.locator('[data-testid^=vs-song-]').count(); print('songs listed',n-1)
        await pg.fill('[data-testid=vs-song-search]','zzzzqqq'); await pg.wait_for_timeout(200); print('search none ->', await pg.locator('.vs-songs .vs-hint').count()==1, 'focus kept', await pg.evaluate("()=>document.activeElement.dataset.testid"))
        await pg.fill('[data-testid=vs-song-search]',''); await pg.wait_for_timeout(200)
        sid=await pg.evaluate("()=>{const e=document.querySelector('.vs-song');return e&&e.dataset.testid}"); print('first song',sid, await pg.evaluate("()=>{const s=SONG_BY_ID[document.querySelector('.vs-song').dataset.val];return s&&s.audioUrl}"))
        if sid and 'nosong' not in sys.argv:
            await pg.click(f'[data-testid={sid}]'); await pg.wait_for_timeout(6000)
            print('song added', await pg.evaluate("()=>_vs.p.clips.filter(c=>c.track==='a1').map(c=>[vsMd(c.media).name,vsMd(c.media).remote||0,+(vsEnd(c)-c.start).toFixed(1)])"))
        # export w/ audio check
        await pg.evaluate("()=>{ _vs.eq=720; vsExpOpen(); }"); await pg.click('[data-testid=vs-export-start]')
        try:
            await pg.wait_for_selector('[data-testid=vs-export-download]',timeout=60000)
            print('export audio tracks', await pg.evaluate("async()=>{ try{ const ab=await _vs.eBlob.arrayBuffer(); const ac=new OfflineAudioContext(1,44100,44100); const buf=await ac.decodeAudioData(ab); const d=buf.getChannelData(0); let mx=0; for(let i=0;i<d.length;i+=50) mx=Math.max(mx,Math.abs(d[i])); return ['decoded',buf.duration,mx]; }catch(e){ return ['no audio',String(e)]; } }"))
        except Exception as e: print('export timeout',e)
        await pg.click('[data-testid=vs-export-close]')
        await pg.evaluate("()=>{_vs.sel=[];document.activeElement.blur()}"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        print('Escape with nothing selected closes studio:', await pg.locator('[data-testid=video-studio]').count()==0)
        print('errors',errs[:6]); await b.close()
asyncio.run(main())
