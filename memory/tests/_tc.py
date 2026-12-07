import asyncio
from modpow import db, init, EXE
from playwright.async_api import async_playwright
STUB=r"""
(()=>{ const L={}; const on=(t,f)=>{(L[t]=L[t]||[]).push(f)}; const fire=(t,e)=>(L[t]||[]).forEach(f=>f(e));
 const PL={}; const PF=(t)=>(PL[t]||[]).forEach(f=>f({}));
 window.__castLog=[];
 const player={isMediaLoaded:false,currentTime:0,duration:0,isPaused:true,volumeLevel:1,playerState:'IDLE'};
 let media=null, ses=null;
 const session={getSessionObj:()=>window.__castQueue?{queueLoad:(qr,ok,err)=>{ __castLog.push('queue:'+qr.items.length+':'+qr.items.map(i=>i.media.metadata.title).join('/')); media={media:qr.items[0].media,playerState:'PLAYING',idleReason:null}; player.isMediaLoaded=true; player.currentTime=qr.items[0].startTime||0; player.isPaused=false; player.playerState='PLAYING'; player.mediaInfo=qr.items[0].media; setTimeout(()=>{PF('isPausedChanged');PF('playerStateChanged');},20); window.__castItems=qr.items; ok(); }}:{},getCastDevice:()=>({friendlyName:'Living Room TV'}),getMediaSession:()=>media,setVolume:v=>{__castLog.push('vol:'+v); return Promise.resolve();},
   loadMedia:rq=>{ __castLog.push('load:'+rq.media.contentId.split('/').pop()+'@'+Math.round(rq.currentTime)+':'+rq.autoplay+':'+(rq.media.metadata.title||'')); if(window.__castFail) return Promise.reject('LOAD_FAILED'); media={media:rq.media,playerState:rq.autoplay?'PLAYING':'PAUSED',idleReason:null}; player.isMediaLoaded=true; player.currentTime=rq.currentTime; player.duration=200; player.isPaused=!rq.autoplay; player.playerState=media.playerState; setTimeout(()=>{PF('durationChanged');PF('isPausedChanged');PF('playerStateChanged');PF('currentTimeChanged');},20); return Promise.resolve(); }};
 window.__castFinish=()=>{ media.idleReason='FINISHED'; player.playerState='IDLE'; player.isMediaLoaded=false; PF('playerStateChanged'); };
 window.__castAdvance=()=>{ const it=window.__castItems[1]; player.mediaInfo=it.media; player.currentTime=0; PF('mediaInfoChanged'); };
 window.__castTick=(t)=>{ player.currentTime=t; PF('currentTimeChanged'); };
 window.__castRemotePause=()=>{ player.isPaused=true; player.playerState='PAUSED'; PF('isPausedChanged'); };
 const ctx={setOptions:o=>__castLog.push('opts:'+o.receiverApplicationId),addEventListener:on,getCastState:()=>window.__castNone?'NO_DEVICES_AVAILABLE':'NOT_CONNECTED',getCurrentSession:()=>ses,
   requestSession:()=>{ if(window.__castConnFail){ fire('sessionstatechanged',{sessionState:'SESSION_START_FAILED'}); return Promise.reject('session_error'); } ses=session; fire('caststatechanged',{castState:'CONNECTED'}); fire('sessionstatechanged',{sessionState:'SESSION_STARTED',session}); return Promise.resolve(); },
   endCurrentSession:stop=>{ __castLog.push('end:'+stop); ses=null; media=null; player.isMediaLoaded=false; fire('caststatechanged',{castState:'NOT_CONNECTED'}); fire('sessionstatechanged',{sessionState:'SESSION_ENDED'}); }};
 window.chrome=window.chrome||{}; chrome.cast={media:{DEFAULT_MEDIA_RECEIVER_APP_ID:'CC1AD845',MediaInfo:function(u,t){this.contentId=u;this.contentType=t},MusicTrackMediaMetadata:function(){},LoadRequest:function(mi){this.media=mi},StreamType:{BUFFERED:'BUFFERED'},IdleReason:{FINISHED:'FINISHED',ERROR:'ERROR'},QueueItem:function(m){this.media=m},QueueLoadRequest:function(items){this.items=items},RepeatMode:{OFF:'REPEAT_OFF'}},Image:function(u){this.url=u},AutoJoinPolicy:{ORIGIN_SCOPED:'origin_scoped'},ErrorCode:{CANCEL:'cancel'}};
 window.cast={framework:{CastContext:{getInstance:()=>ctx},CastContextEventType:{CAST_STATE_CHANGED:'caststatechanged',SESSION_STATE_CHANGED:'sessionstatechanged'},SessionState:{SESSION_STARTED:'SESSION_STARTED',SESSION_RESUMED:'SESSION_RESUMED',SESSION_ENDED:'SESSION_ENDED',SESSION_START_FAILED:'SESSION_START_FAILED'},
   RemotePlayer:function(){ return player; },RemotePlayerController:function(){ return {addEventListener:(t,f)=>{(PL[t]=PL[t]||[]).push(f)},playOrPause:()=>{ player.isPaused=!player.isPaused; player.playerState=player.isPaused?'PAUSED':'PLAYING'; __castLog.push(player.isPaused?'rpause':'rplay'); PF('isPausedChanged'); },seek:()=>{ __castLog.push('seek:'+Math.round(player.currentTime)); },setVolumeLevel:()=>__castLog.push('rvol:'+player.volumeLevel)}; },
   RemotePlayerEventType:{CURRENT_TIME_CHANGED:'currentTimeChanged',DURATION_CHANGED:'durationChanged',IS_PAUSED_CHANGED:'isPausedChanged',VOLUME_LEVEL_CHANGED:'volumeLevelChanged',PLAYER_STATE_CHANGED:'playerStateChanged',MEDIA_INFO_CHANGED:'mediaInfoChanged'}}};
})();
"""
res=[]
def ck(n,c): res.append(c); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        # 1) real headless Chromium, no stub: unsupported / no-cast state
        ctx=await b.new_context(viewport={'width':1280,'height':800}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        n=await pg.evaluate("()=>SONGS.filter(s=>s.audioUrl).length"); ck('songs available %d'%n, n>2)
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl).slice(0,4); playSong(l[0],l); }"); await pg.wait_for_timeout(1500)
        ck('mini connect button', await pg.locator('[data-testid=mini-connect-button]').count()>0)
        await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        ck('np connect button', await pg.locator('[data-testid=np-connect-button]').count()>0)
        await pg.locator('[data-testid=np-connect-button]').first.click(); await pg.wait_for_timeout(400)
        ck('sheet title', 'Connect to a device' in (await pg.locator('[data-testid=np-sheet-title], [data-testid=tc-sheet]').first.inner_text()))
        ck('searching state', 'Looking for devices' in (await pg.locator('#tc-body').inner_text()) or await pg.locator('[data-testid=tc-unsupported]').count()>0)
        ck('local destination', 'Listen on this device' in await pg.locator('[data-testid=tc-destination]').inner_text())
        await pg.wait_for_timeout(11000)
        t=await pg.locator('#tc-body').inner_text(); print('   headless state:', await pg.evaluate("()=>TC.cast+' '+TC.castState+' rp='+TC.rp"))
        ck('headless shows unsupported or empty help', await pg.locator('[data-testid=tc-unsupported]').count()>0 or await pg.locator('[data-testid=tc-empty]').count()>0 or 'Tap to search' in t)
        await pg.screenshot(path='/tmp/tc1.png'); ck('no errors 1', not errs); await ctx.close()
        # 2) Cast SDK stub: sync logic
        ctx=await b.new_context(viewport={'width':1280,'height':800}); await ctx.add_init_script(STUB); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl).slice(0,4); window.__L=l; playSong(l[0],l); }"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ try{ audio.currentTime=42; }catch(e){} }"); await pg.wait_for_timeout(600)
        lp=await pg.evaluate("()=>!audio.paused"); print('   local playing:',lp)
        ck('cast ready', await pg.evaluate("()=>TC.cast==='ready'"))
        await pg.evaluate("()=>tcOpen()"); await pg.wait_for_timeout(1900)
        ck('cast row devices available', 'Devices available' in await pg.locator('[data-testid=tc-dev-cast]').inner_text())
        await pg.locator('[data-testid=tc-cast-connect]').click(); await pg.wait_for_timeout(800)
        log=await pg.evaluate("()=>__castLog"); print('   log',log)
        ck('loaded current song at position', any(x.startswith('load:') and any('@%d'%k in x for k in range(42,48)) for x in log))
        ck('local audio silent', await pg.evaluate("()=>HTMLMediaElement.prototype.__lookupGetter__('paused').call(audio)"))
        ck('destination shows TV', 'Living Room TV' in await pg.locator('[data-testid=tc-destination]').inner_text())
        ck('ui playing state', await pg.evaluate("()=>state.isPlaying"))
        await pg.evaluate("()=>togglePlay()"); await pg.wait_for_timeout(300)
        ck('pause goes remote', 'rpause' in await pg.evaluate("()=>__castLog") and await pg.evaluate("()=>!state.isPlaying"))
        await pg.evaluate("()=>togglePlay()"); await pg.wait_for_timeout(300)
        ck('play goes remote', await pg.evaluate("()=>__castLog.includes('rplay')&&state.isPlaying"))
        await pg.evaluate("()=>__castTick(77)"); await pg.wait_for_timeout(200)
        ck('progress synced', await pg.evaluate("()=>Math.round(state.currentTime)===77"))
        await pg.evaluate("()=>nextTrack(true)"); await pg.wait_for_timeout(500)
        ck('next track loads on TV', await pg.evaluate("()=>__castLog.filter(x=>x.startsWith('load:')).length===2 && __castLog.filter(x=>x.startsWith('load:'))[1].includes(__L[1].title)"))
        await pg.evaluate("()=>__castFinish()"); await pg.wait_for_timeout(500)
        ck('queue continues after song ends', await pg.evaluate("()=>__castLog.filter(x=>x.startsWith('load:')).length===3 && state.index===2"))
        print("   pre", await pg.evaluate("()=>{ __castTick(20); const a=audio.currentTime, b=TC.rTime, c=TC.mode; prevTrack(); return [a,b,c,TC.player.currentTime]; }")); await pg.wait_for_timeout(400)
        print('   dbg', await pg.evaluate("()=>[TC.contentId.slice(-12),TC.player.isMediaLoaded,audio.currentTime,__castLog.slice(-4)]")); ck('prev restarts song (seek 0)', await pg.evaluate("()=>__castLog.includes('seek:0')"))
        await pg.evaluate("()=>setVolume(0.4)"); await pg.wait_for_timeout(200)
        ck('volume goes remote', await pg.evaluate("()=>__castLog.includes('rvol:0.4')"))
        ck('np banner', await pg.evaluate("()=>{ state.npOpen=true; renderNP(); return true }") is not None)
        await pg.wait_for_timeout(900); ck('np banner shows device', await pg.locator('[data-testid=tc-np-banner]').count()>0)
        await pg.evaluate("()=>__castTick(55)"); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{ closeModal(); tcOpen(); }"); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/tc2.png')
        await pg.locator('[data-testid=tc-disconnect]').click(); await pg.wait_for_timeout(1500)
        ck('end session stops receiver', 'end:true' in await pg.evaluate("()=>__castLog"))
        ck('local resumes at position', await pg.evaluate("()=>!audio.paused && Math.abs(audio.currentTime-55)<3 && !Object.prototype.hasOwnProperty.call(audio,'play')"))
        ck('back to local label', 'Listen on this device' in await pg.locator('[data-testid=tc-destination]').inner_text())
        await pg.evaluate("()=>{ window.__castConnFail=true; }"); await pg.locator('[data-testid=tc-cast-connect]').click(); await pg.wait_for_timeout(500)
        ck('failure message', "Couldn\u2019t connect" in await pg.locator('#tc-body').inner_text())
        await pg.screenshot(path='/tmp/tc3.png')
        await pg.evaluate("()=>{ window.__castConnFail=false; }"); await pg.locator('[data-testid=tc-retry]').click(); await pg.wait_for_timeout(700)
        ck('retry recovers', await pg.evaluate("()=>TC.mode==='cast'"))
        ck('no errors 2', not errs); print(errs[:3])
        await ctx.close()
        # 3) empty
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await ctx.add_init_script(STUB+";window.__castNone=true;"); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>tcOpen()"); await pg.wait_for_timeout(1900)
        ck('empty state', await pg.locator('[data-testid=tc-empty]').count()>0)
        r=await pg.evaluate("()=>{ const p=document.querySelector('[data-testid=tc-modal] .pm-panel, .pm-panel'); const b=p.getBoundingClientRect(); return b.bottom<=innerHeight+1 }"); ck('mobile sheet fits', r)
        await pg.screenshot(path='/tmp/tc4.png')
        await b.close()
    print('RESULT %d pass %d fail'%(res.count(True),res.count(False)))
asyncio.run(main())
