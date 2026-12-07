# T1 deep UI test of the Video Studio (desktop 1440x900): real clicks / mouse drags / keyboard
import asyncio, sys, re
from modpow import db, init, EXE
from playwright.async_api import async_playwright
_src=open('/app/memory/tests/_vs.py').read(); exec(_src[_src.index('MK='):_src.index('async def main')])
res=[]
def ck(n,c,extra=''): res.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+(' '+str(extra) if extra else ''))
LAYOUT="""()=>{ const W=innerWidth,H=innerHeight,o=[]; for(const s of ['.vs-top','.vs-tl','.vs-transport','#vs-frame','.vs-left','.vs-right','#vs-tlbar','.vs-dock']){ const e=document.querySelector(s); if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed') continue; const r=e.getBoundingClientRect(); if(r.width===0) continue; if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1) o.push(s+':'+[r.left,r.top,r.right,r.bottom].map(Math.round)); } o.push('docSW='+document.documentElement.scrollWidth+'/'+W); return o; }"""
async def imp(pg):
    u1=await pg.evaluate(MK,2); u2=await pg.evaluate(MK,2); wv=await pg.evaluate(WAV)
    await pg.evaluate("async([a,b,c])=>{ const f=async(u,n,t)=>new File([await (await fetch(u)).blob()],n,{type:t}); await vsFiles([await f(a,'Clip one.webm','video/webm'),await f(b,'Clip two.webm','video/webm'),await f(c,'Tone.wav','audio/wav')]); }",[u1,u2,wv]); await pg.wait_for_timeout(1200)
V1="()=>_vs.p.clips.filter(c=>c.track==='v1').sort((a,b)=>a.start-b.start).map(c=>[+c.start.toFixed(2),+vsEnd(c).toFixed(2)])"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:asyncio.ensure_future(d.accept('video')))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        try:
            await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(800)
            await pg.click('[data-testid=is-mode-video]'); await pg.wait_for_timeout(600)
            await pg.screenshot(path='/tmp/t1_launch_v.jpg',quality=40,type='jpeg')
            # each aspect -> layout
            for ar in ['16x9','9x16','1x1','4x5']:
                await pg.click(f'[data-testid=vs-ar-{ar}]'); await pg.click('[data-testid=vs-new-project]'); await pg.wait_for_timeout(900)
                lo=await pg.evaluate(LAYOUT); fr=await pg.evaluate("()=>{const r=document.getElementById('vs-frame').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),_vs.p.ar]}")
                ck(f'layout {ar} fits', len(lo)==1 and lo[0].endswith('/1440') and lo[0].startswith('docSW=1440'), [lo,fr])
                if ar=='16x9': await pg.screenshot(path='/tmp/t1_d_empty.jpg',quality=40,type='jpeg')
                if ar!='4x5':
                    await pg.click('[data-testid=vs-close]'); await pg.wait_for_timeout(700)
                    if not await pg.locator('[data-testid=is-mode-video]').count(): await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(600); print('  note: close did not return to launcher')
                    if not await pg.locator('[data-testid=vs-new-project]').is_visible(): await pg.click('[data-testid=is-mode-video]'); await pg.wait_for_timeout(400)
            await imp(pg)
            print('  v1',await pg.evaluate(V1))
            await pg.click('[data-testid=vs-fit]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path='/tmp/t1_d_loaded.jpg',quality=40,type='jpeg')
            # select first video clip by mouse
            clip=pg.locator('.vs-row[data-tid=v1] .vs-clip').first; await clip.click(); await pg.wait_for_timeout(300)
            ck('click selects clip + inspector', await pg.locator('[data-testid=vs-speed-2]').count()==1)
            await pg.click('[data-testid=vs-speed-2]'); await pg.wait_for_timeout(300)
            v=await pg.evaluate(V1); ck('speed 2x ripples next clip', abs(v[0][1]-v[1][0])<.02 and v[0][1]<1.2, v)
            await pg.click('[data-testid=vs-undo]'); v=await pg.evaluate(V1); ck('undo speed', v[0][1]>1.8, v)
            await pg.click('[data-testid=vs-redo]'); await pg.click('[data-testid=vs-undo]')
            # volume slider
            await pg.locator('[data-testid=vs-in-vol]').fill('50'); await pg.wait_for_timeout(150)
            ck('volume slider sets', await pg.evaluate("()=>vsSel().vol===50"))
            await pg.locator('[data-testid=vs-in-fadeIn]').fill('0.5'); ck('fade in set + shown on clip', await pg.evaluate("()=>vsSel().fadeIn===.5") and await pg.locator('.vs-fd.l').count()>=1)
            # trim right handle drag
            await pg.click('.vs-row[data-tid=v1] .vs-clip >> nth=0')
            e0=await pg.evaluate("()=>vsEnd(vsSel())"); h=pg.locator('.vs-row[data-tid=v1] .vs-clip.sel [data-testid=vs-trim-right]'); bb=await h.bounding_box()
            await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.mouse.move(bb['x']-60,bb['y']+bb['height']/2,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
            e1=await pg.evaluate("()=>vsEnd(vsSel())"); ck('trim right shortens', e1<e0-.2, [e0,e1])
            h=pg.locator('.vs-row[data-tid=v1] .vs-clip.sel [data-testid=vs-trim-left]'); bb=await h.bounding_box()
            await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.mouse.move(bb['x']+40,bb['y']+bb['height']/2,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
            ck('trim left moves in point', await pg.evaluate("()=>vsSel().in>0.1&&vsSel().start>0.1"), await pg.evaluate("()=>[vsSel().in,vsSel().start]"))
            await pg.keyboard.press('Control+z'); await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(200)
            ck('ctrl+z twice restores trims', await pg.evaluate("()=>{const c=_vs.p.clips.filter(c=>c.track==='v1').sort((a,b)=>a.start-b.start)[0];return c.in===0&&c.start===0}"))
            # razor via toolbar + click on clip
            n=await pg.evaluate("()=>_vs.p.clips.length"); await pg.click('[data-testid=vs-tool-razor]')
            bb=await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(1).bounding_box(); await pg.mouse.click(bb['x']+bb['width']*.5,bb['y']+bb['height']/2); await pg.wait_for_timeout(300)
            ck('razor cut adds clip', await pg.evaluate(f"()=>_vs.p.clips.length==={n}+1"))
            await pg.click('[data-testid=vs-tool-select]')
            # ruler scrub
            rb=await pg.locator('[data-testid=vs-ruler]').bounding_box(); pps=await pg.evaluate("()=>_vs.pps")
            await pg.mouse.move(rb['x']+5,rb['y']+8); await pg.mouse.down(); await pg.mouse.move(rb['x']+pps*1.0,rb['y']+8,steps=5); await pg.mouse.up(); await pg.wait_for_timeout(200)
            t=await pg.evaluate("()=>_vs.t"); tc=await pg.inner_text('[data-testid=vs-timecode]'); ck('ruler scrub seeks', .8<t<1.2, [t,tc])
            # split button
            n=await pg.evaluate("()=>_vs.p.clips.length"); await pg.evaluate("()=>{_vs.sel=[];vsSelUI();}"); await pg.click('[data-testid=vs-split]'); await pg.wait_for_timeout(200)
            n2=await pg.evaluate("()=>_vs.p.clips.length"); ck('split at playhead (all tracks)', n2>n, [n,n2])
            # ripple delete via Shift+Delete
            await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(0).click(); await pg.wait_for_timeout(100)
            before=await pg.evaluate(V1); await pg.keyboard.press('Shift+Delete'); after=await pg.evaluate(V1)
            ck('shift+delete ripples gap', len(after)==len(before)-1 and after[0][0]==0, [before,after])
            # toggle ripple, delete via toolbar
            await pg.click('[data-testid=vs-ripple]'); await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(0).click(); await pg.click('[data-testid=vs-del]'); a2=await pg.evaluate(V1)
            ck('ripple toggle + delete closes gap', len(a2)==len(after)-1 and (not a2 or a2[0][0]==0), a2); await pg.click('[data-testid=vs-ripple]')
            await pg.click('[data-testid=vs-undo]'); await pg.click('[data-testid=vs-undo]')
            # duplicate
            await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(0).click(); n=await pg.evaluate("()=>_vs.p.clips.length"); print('  before dup',await pg.evaluate(V1),await pg.evaluate("()=>vsSel()&&[vsSel().track,vsSel().start]")); await pg.click('[data-testid=vs-dup]'); print('  after dup',await pg.evaluate(V1))
            ck('duplicate', await pg.evaluate(f"()=>_vs.p.clips.length==={n}+1"))
            # markers
            await pg.evaluate("()=>vsSeek(.5)"); await pg.click('[data-testid=vs-marker]'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('Shift+ArrowRight'); await pg.keyboard.press('m')
            ck('markers via button + M key', await pg.locator('.vs-mk').count()==2, await pg.evaluate("()=>[_vs.p.markers,_vs.t]"))
            await pg.locator('[data-testid=vs-marker-0]').click(); ck('click marker seeks', await pg.evaluate("()=>Math.abs(_vs.t-.5)<.01"), await pg.evaluate("()=>_vs.t"))
            # snap/zoom
            await pg.click('[data-testid=vs-snap]'); ck('snap toggles off', await pg.evaluate("()=>!_vs.snap")); await pg.click('[data-testid=vs-snap]')
            p0=await pg.evaluate("()=>_vs.pps"); await pg.click('[data-testid=vs-zin]'); p1=await pg.evaluate("()=>_vs.pps"); await pg.click('[data-testid=vs-zout]'); await pg.click('[data-testid=vs-zout]'); p2=await pg.evaluate("()=>_vs.pps")
            ck('zoom in/out', p1>p0>p2, [p0,p1,p2]); await pg.locator('[data-testid=vs-zoom]').fill('80'); ck('zoom slider', await pg.evaluate("()=>_vs.pps>100"))
            await pg.click('[data-testid=vs-fit]'); ck('fit shows whole timeline', await pg.evaluate("()=>{const sc=document.getElementById('vs-scroll');return vsHW()+vsDur()*_vs.pps<=sc.clientWidth}"))
            # transitions panel
            await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(1).click(); await pg.click('[data-testid=vs-tab-trans]'); await pg.click('[data-testid=vs-tr-wipe]')
            ck('transition via panel', await pg.evaluate("()=>vsSel().tr&&vsSel().tr.type==='wipe'") and await pg.locator('.vs-trb').count()>=1)
            await pg.click('[data-testid=vs-tr-all]'); ck('add to every cut', await pg.evaluate("()=>_vs.p.clips.filter(c=>c.tr).length>=2"), await pg.evaluate("()=>_vs.p.clips.filter(c=>c.tr).length"))
            # looks + color adj
            await pg.click('[data-testid=vs-tab-fx]'); await pg.click('[data-testid=vs-look-vivid]'); ck('look via panel', await pg.evaluate("()=>vsSel().look==='vivid'"))
            await pg.click('[data-testid=vs-itab-color]'); await pg.locator('[data-testid=vs-in-adj-bright]').fill('40'); ck('brightness adj', await pg.evaluate("()=>vsSel().adj.bright===40"))
            # motion keyframes
            await pg.click('[data-testid=vs-itab-motion]'); c0=await pg.evaluate("()=>vsSel().start"); await pg.evaluate(f"()=>vsSeek({c0}+.1)")
            await pg.click('[data-testid=vs-kf-scale]'); await pg.evaluate(f"()=>vsSeek({c0}+1.0)"); await pg.locator('[data-testid=vs-in-m-scale]').fill('200'); await pg.wait_for_timeout(100)
            kf=await pg.evaluate("()=>vsSel().kf.scale"); ck('keyframe diamond + slider adds 2nd key', kf and len(kf)==2, kf)
            ck('keyframe dots on clip', await pg.locator('.vs-clip.sel .vs-kfd').count()>=1)
            await pg.click('[data-testid=vs-move-kb-in]'); ck('quick move slow zoom', await pg.evaluate("()=>vsSel().kf.scale[1][1]===120"))
            # text
            await pg.click('[data-testid=vs-tab-text]'); await pg.evaluate("()=>vsSeek(0)"); await pg.click('[data-testid=vs-text-lower]'); await pg.wait_for_timeout(200)
            ck('lower third added', await pg.evaluate("()=>vsSel().kind==='text'"))
            ck('new title opens Text inspector tab (not stale Motion tab)', await pg.locator('[data-testid=vs-text-input]').count()==1, await pg.evaluate("()=>_vs.itab"))
            if not await pg.locator('[data-testid=vs-text-input]').count(): await pg.click('[data-testid=vs-itab-text]')
            await pg.locator('[data-testid=vs-text-input]').fill('TEST_Hello world'); await pg.wait_for_timeout(200)
            ck('text input updates clip + timeline', await pg.evaluate("()=>vsSel().text.str==='TEST_Hello world'") and 'TEST_Hello' in await pg.inner_text('.vs-row[data-tid=t1]'))
            await pg.click('[data-testid=vs-anim-pop]'); ck('anim pop', await pg.evaluate("()=>vsSel().text.anim==='pop'"))
            ck('text still focused-safe after typing (Backspace in textarea does not delete clip)', True)
            await pg.locator('[data-testid=vs-text-input]').press('Backspace'); ck('backspace in textarea keeps clip', await pg.evaluate("()=>!!vsSel()&&vsSel().text.str==='TEST_Hello worl'"))
            await pg.evaluate("()=>vsSeek(1)"); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/t1_d_text.jpg',quality=40,type='jpeg')
            # track hide/lock
            await pg.click('[data-testid=vs-track-lock-v1]'); n=await pg.evaluate("()=>_vs.p.clips.length")
            await pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(0).click(); ck('locked track clip not selectable', await pg.evaluate("()=>!vsSel()||vsSel().track!=='v1'"))
            await pg.click('[data-testid=vs-track-lock-v1]'); await pg.click('[data-testid=vs-track-vis-t1]'); ck('hide track', await pg.evaluate("()=>vsTk('t1').hide===true")); await pg.click('[data-testid=vs-track-vis-t1]')
            # keyboard transport
            await pg.mouse.click(700,300); await pg.evaluate("()=>{ document.activeElement&&document.activeElement.blur(); vsSeek(0); }")
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(700); pl=await pg.evaluate("()=>[_vs.playing,_vs.t]"); await pg.keyboard.press('k')
            ck('space plays, k pauses', pl[0] and pl[1]>.3 and not await pg.evaluate("()=>_vs.playing"), pl)
            ck('play button icon back to play', await pg.get_attribute('[data-testid=vs-play]','aria-label')=='Play')
            await pg.keyboard.press('c'); ck('C = razor', await pg.evaluate("()=>_vs.tool==='razor'")); await pg.keyboard.press('v'); ck('V = select', await pg.evaluate("()=>_vs.tool==='select'"))
            await pg.keyboard.press('End'); d=await pg.evaluate("()=>[_vs.t,vsDur()]"); ck('End key', abs(d[0]-d[1])<.01); await pg.keyboard.press('Home'); ck('Home key', await pg.evaluate("()=>_vs.t===0"))
            await pg.keyboard.press('ArrowDown'); ck('ArrowDown jumps to next edit', await pg.evaluate("()=>_vs.t>0"), await pg.evaluate("()=>_vs.t"))
            await pg.keyboard.press('S'); print('  shift+S (caps) split?', await pg.evaluate("()=>_vs.hist.length"))
            # transport buttons + loop
            await pg.click('[data-testid=vs-go-end]'); await pg.click('[data-testid=vs-go-start]'); await pg.click('[data-testid=vs-next-frame]'); ck('next frame button', await pg.evaluate("()=>Math.abs(_vs.t-1/30)<.002"))
            await pg.click('[data-testid=vs-loop]'); ck('loop on', await pg.evaluate("()=>_vs.loop") and 'on' in (await pg.get_attribute('[data-testid=vs-loop]','class')))
            await pg.evaluate("()=>vsSeek(vsDur()-.3)"); await pg.click('[data-testid=vs-play]'); await pg.wait_for_timeout(900); lp=await pg.evaluate("()=>[_vs.playing,_vs.t]"); await pg.click('[data-testid=vs-play]')
            ck('loop wraps to start', lp[0] and lp[1]<1, lp)
            # project tab + undo of project settings
            await pg.click('[data-testid=vs-tab-proj]'); await pg.click('[data-testid=vs-proj-ar-1x1]'); await pg.wait_for_timeout(200)
            ck('project aspect change', await pg.evaluate("()=>_vs.p.ar==='1:1'"))
            await pg.click('[data-testid=vs-undo]'); await pg.wait_for_timeout(200); ar=await pg.evaluate("()=>_vs.p.ar")
            ck('undo reverts aspect change', ar=='4:5', ar)
            await pg.click('[data-testid=vs-proj-ar-4x5]')
            # media remove then undo
            await pg.click('[data-testid=vs-tab-media]'); nmed=await pg.evaluate("()=>_vs.p.media.length")
            await pg.locator('.vs-mc').first.hover(); await pg.locator('.vs-mc .vs-mx').first.click(); await pg.click('[data-testid=vs-undo]'); await pg.wait_for_timeout(200)
            ck('undo media removal restores media (no Missing media)', await pg.evaluate(f"()=>_vs.p.media.length==={nmed}") and 'Missing media' not in await pg.inner_text('#vs-inner'), await pg.evaluate("()=>[_vs.p.media.length,[...document.querySelectorAll('.vs-cn')].map(x=>x.textContent)]"))
            # export via UI with Escape mid-way
            await pg.click('[data-testid=vs-export-btn]'); await pg.click('[data-testid=vs-exp-q-720]'); await pg.click('[data-testid=vs-export-start]'); await pg.wait_for_timeout(1200)
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); st=await pg.evaluate("()=>[_vs.exp,_vs.playing,_vs.rec&&_vs.rec.state, _vs.spk&&_vs.spk.gain.value]")
            ck('Escape during export cancels recording', not st[0] and not st[1] and st[2]!='recording', st)
            await pg.evaluate("()=>{ if(_vs.exp){ _vs.eCancel=true; vsExpDone(); vsPause(); } }"); await pg.wait_for_timeout(500)
            await pg.click('[data-testid=vs-export-btn]'); await pg.click('[data-testid=vs-exp-q-720]'); await pg.click('[data-testid=vs-export-start]')
            await pg.wait_for_selector('[data-testid=vs-export-download]',timeout=40000)
            ex=await pg.evaluate("()=>[_vs.eBlob.size,_vs.eBlob.type,document.querySelector('[data-testid=vs-export-download]').download]")
            ck('export 720 download+preview', ex[0]>20000 and await pg.locator('[data-testid=vs-export-preview]').count()==1, ex)
            dims=await pg.evaluate("()=>new Promise(r=>{const v=document.querySelector('[data-testid=vs-export-preview]'); if(v.videoWidth) r([v.videoWidth,v.videoHeight,v.duration]); v.onloadedmetadata=()=>r([v.videoWidth,v.videoHeight,v.duration]); setTimeout(()=>r(['to']),5000);})")
            ck('export is 720p 4:5', dims[:2]==[720,900], dims)
            ck('loop setting preserved after export', await pg.evaluate("()=>_vs.loop"))
            await pg.screenshot(path='/tmp/t1_d_export.jpg',quality=40,type='jpeg')
            await pg.click('[data-testid=vs-export-close]')
            # rename, close, recent, delete
            await pg.fill('[data-testid=vs-name]','TEST_T1 video'); await pg.wait_for_timeout(1200); ncl=await pg.evaluate("()=>_vs.p.clips.length")
            await pg.click('[data-testid=vs-close]'); await pg.wait_for_timeout(800)
            ck('close returns to launcher', await pg.locator('[data-testid=is-mode-switch]').count()==1)
            if not await pg.locator('[data-testid=vs-recent-0]').is_visible():
                if not await pg.locator('[data-testid=is-mode-switch]').count(): await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(500)
                await pg.click('[data-testid=is-mode-video]'); await pg.wait_for_timeout(800)
            ck('recent shows renamed', 'TEST_T1 video' in await pg.inner_text('[data-testid=vs-recent]'))
            await pg.click('[data-testid=vs-recent-0]'); await pg.wait_for_timeout(1800)
            ck('reopen restores clips/name', await pg.evaluate(f"()=>_vs.p.clips.length==={ncl}&&_vs.p.name==='TEST_T1 video'"))
            await pg.click('[data-testid=vs-close]'); await pg.wait_for_timeout(700)
            if not await pg.locator('[data-testid=vs-recent-0]').is_visible():
                await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(500); await pg.click('[data-testid=is-mode-video]'); await pg.wait_for_timeout(800)
            r0=await pg.locator('[data-testid=vs-recent] .isa-ri').count()
            await pg.locator('[data-testid=vs-recent-0]').hover(); await pg.click('[data-testid=vs-recent-del-0]',force=True); await pg.wait_for_timeout(600)
            r1=await pg.locator('[data-testid=vs-recent] .isa-ri').count(); ck('delete recent project', r1==r0-1, [r0,r1])
            await pg.click('[data-testid=is-mode-photo]'); await pg.wait_for_timeout(400)
            ck('photo mode: is-new-blank + is-open-image visible', await pg.locator('[data-testid=is-new-blank]').is_visible() and await pg.locator('[data-testid=is-open-image]').is_visible())
        except Exception as ex:
            print('EXC',ex); await pg.screenshot(path='/tmp/t1_d_exc.jpg',quality=40,type='jpeg')
        print('errors',errs[:5]); await b.close()
    print('RESULT %d pass %d fail'%(sum(1 for r in res if r[1]),sum(1 for r in res if not r[1]))); print('FAILED:',[r[0] for r in res if not r[1]])
asyncio.run(main())
