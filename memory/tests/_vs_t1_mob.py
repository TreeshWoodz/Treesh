# T1 mobile (iPhone 13) UI test of the Video Studio: dock tabs/sheets, tap-select + touch drag, edit tab, layout per aspect, export
import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
_src=open('/app/memory/tests/_vs.py').read(); exec(_src[_src.index('MK='):_src.index('async def main')])
res=[]
def ck(n,c,extra=''): res.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+(' '+str(extra) if extra else ''))
LAYOUT="""()=>{ const W=innerWidth,H=innerHeight,o=[]; for(const s of ['.vs-top','.vs-tl','.vs-transport','#vs-frame','#vs-tlbar','.vs-dock','.vs-left.open']){ const e=document.querySelector(s); if(!e) continue; const r=e.getBoundingClientRect(); if(r.width===0||r.height===0) continue; if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1) o.push(s+':'+[r.left,r.top,r.right,r.bottom].map(Math.round)); } const q=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom)];}; return {out:o,sw:document.documentElement.scrollWidth,W,H,top:q('.vs-top'),frame:q('#vs-frame'),tr:q('.vs-transport'),tl:q('.vs-tl'),dock:q('.vs-dock'),sheet:q('.vs-left')}; }"""
async def touch_drag(cdp,x0,y0,x1,y1,steps=8,hold=0):
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
    if hold: await asyncio.sleep(hold)
    for i in range(1,steps+1): await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/steps,'y':y0+(y1-y0)*i/steps}]}); await asyncio.sleep(.02)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); cdp=await ctx.new_cdp_session(pg); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        try:
            await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(800)
            await pg.tap('[data-testid=is-mode-video]'); await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/t1_m_launch.jpg',quality=40,type='jpeg')
            ck('launcher: all 4 aspect buttons tappable', all([await pg.locator(f'[data-testid=vs-ar-{a}]').is_visible() for a in ['16x9','9x16','1x1','4x5']]))
            for ar in ['16x9','1x1','4x5','9x16']:
                await pg.locator(f'[data-testid=vs-ar-{ar}]').scroll_into_view_if_needed(); await pg.tap(f'[data-testid=vs-ar-{ar}]'); await pg.tap('[data-testid=vs-new-project]'); await pg.wait_for_timeout(900)
                lo=await pg.evaluate(LAYOUT); ck(f'mobile layout {ar} fits', not lo['out'] and lo['sw']<=lo['W'], lo)
                if ar!='9x16':
                    await pg.evaluate("()=>vsClose()"); await pg.evaluate("()=>isLaunch()"); await pg.wait_for_timeout(600)
                    if not await pg.locator('[data-testid=vs-new-project]').is_visible(): await pg.tap('[data-testid=is-mode-video]'); await pg.wait_for_timeout(400)
            await pg.screenshot(path='/tmp/t1_m_empty.jpg',quality=40,type='jpeg')
            u1=await pg.evaluate(MK,2); u2=await pg.evaluate(MK,2); wv=await pg.evaluate(WAV)
            await pg.evaluate("async([a,b,c])=>{ const f=async(u,n,t)=>new File([await (await fetch(u)).blob()],n,{type:t}); await vsFiles([await f(a,'Clip one.webm','video/webm'),await f(b,'Clip two.webm','video/webm'),await f(c,'Tone.wav','audio/wav')]); }",[u1,u2,wv]); await pg.wait_for_timeout(1200)
            ck('import: 3 clips', await pg.locator('[data-testid=vs-clip]').count()==3)
            await pg.screenshot(path='/tmp/t1_m_loaded.jpg',quality=40,type='jpeg')
            # dock tabs open bottom sheets
            for t in ['media','text','trans','fx','audio','proj']:
                await pg.tap(f'[data-testid=vs-tab-{t}]'); await pg.wait_for_timeout(350)
                op=await pg.evaluate("()=>document.getElementById('vs-left').classList.contains('open')"); lo=await pg.evaluate(LAYOUT)
                ck(f'dock {t} opens sheet in viewport', op and not lo['out'], lo['sheet'])
                if t=='text': await pg.screenshot(path='/tmp/t1_m_sheet_text.jpg',quality=40,type='jpeg')
                await pg.tap('[data-testid=vs-sheet-close]'); await pg.wait_for_timeout(300)
                ck(f'sheet close ({t})', not await pg.evaluate("()=>document.getElementById('vs-left').classList.contains('open')"))
            # media bin thumbnails
            await pg.tap('[data-testid=vs-tab-media]'); await pg.wait_for_timeout(300); ck('media bin shows 3 items with thumbs', await pg.locator('.vs-mc').count()==3 and await pg.evaluate("()=>[...document.querySelectorAll('.vs-mt')].filter(x=>x.style.backgroundImage).length")>=2)
            await pg.tap('[data-testid=vs-sheet-close]'); await pg.wait_for_timeout(300)
            # tap to select video clip
            await pg.evaluate("()=>{_vs.sel=[];vsSelUI();vsTabs();}")
            cl=pg.locator('.vs-row[data-tid=v1] .vs-clip').nth(1); bb=await cl.bounding_box(); print('  clip box',bb)
            await pg.tap('.vs-row[data-tid=v1] .vs-clip >> nth=1'); await pg.wait_for_timeout(300)
            ck('tap selects clip', await pg.evaluate("()=>vsSel()&&vsSel().track==='v1'"))
            ck('edit tab dot shown', await pg.locator('[data-testid=vs-tab-edit] em').count()==1)
            s0=await pg.evaluate("()=>vsSel().start"); bb=await cl.bounding_box()
            await touch_drag(cdp,bb['x']+bb['width']/2,bb['y']+bb['height']/2,bb['x']+bb['width']/2+60,bb['y']+bb['height']/2); await pg.wait_for_timeout(400)
            s1=await pg.evaluate("()=>vsSel()&&vsSel().start"); ck('touch drag moves selected clip', s1 and s1>s0+.3, [s0,s1])
            # unselected clip drag should scroll not move
            a0=await pg.evaluate("()=>_vs.p.clips.find(c=>c.track==='a1').start"); ab=await pg.locator('.vs-row[data-tid=a1] .vs-clip').bounding_box()
            await touch_drag(cdp,ab['x']+30,ab['y']+ab['height']/2,ab['x']+120,ab['y']+ab['height']/2); await pg.wait_for_timeout(300)
            ck('touch drag on unselected clip does not move it', await pg.evaluate(f"()=>_vs.p.clips.find(c=>c.track==='a1').start==={a0}"))
            # trim handle on selected clip via touch
            await pg.tap('.vs-row[data-tid=v1] .vs-clip >> nth=0'); await pg.wait_for_timeout(200)
            e0=await pg.evaluate("()=>vsEnd(vsSel())"); hb=await pg.locator('.vs-clip.sel [data-testid=vs-trim-right]').bounding_box()
            await touch_drag(cdp,hb['x']+hb['width']/2,hb['y']+hb['height']/2,hb['x']-30,hb['y']+hb['height']/2); await pg.wait_for_timeout(300)
            ck('touch trim right', await pg.evaluate(f"()=>vsEnd(vsSel())<{e0}-.15"), await pg.evaluate("()=>vsEnd(vsSel())"))
            # edit tab inspector
            await pg.tap('[data-testid=vs-tab-edit]'); await pg.wait_for_timeout(400)
            ck('edit tab shows clip inspector', await pg.locator('#vs-pane [data-testid=vs-speed-2]').count()==1)
            await pg.screenshot(path='/tmp/t1_m_edit.jpg',quality=40,type='jpeg')
            await pg.tap('#vs-pane [data-testid="vs-speed-0.5"]'); ck('speed via edit sheet', await pg.evaluate("()=>vsSel().speed===.5"))
            await pg.tap('[data-testid=vs-itab-color]'); await pg.wait_for_timeout(200); ck('edit sheet color tab', await pg.locator('#vs-pane [data-testid=vs-in-adj-bright]').count()==1)
            lo=await pg.evaluate(LAYOUT); ck('edit sheet still leaves preview+timeline visible', lo['frame'] and lo['frame'][1]-lo['frame'][0]>80, lo)
            await pg.tap('[data-testid=vs-sheet-close]'); await pg.wait_for_timeout(200)
            # title from Titles sheet -> edit tab with text input
            await pg.tap('[data-testid=vs-tab-text]'); await pg.wait_for_timeout(300); await pg.tap('[data-testid=vs-text-big]'); await pg.wait_for_timeout(400)
            ck('adding title opens Edit tab with text input', await pg.evaluate("()=>_vs.tab==='edit'") and await pg.locator('[data-testid=vs-text-input]').count()==1, await pg.evaluate("()=>[_vs.tab,_vs.itab]"))
            if await pg.locator('[data-testid=vs-text-input]').count():
                await pg.fill('[data-testid=vs-text-input]','TEST_mobile'); ck('mobile text edit', await pg.evaluate("()=>vsSel().text.str==='TEST_mobile'"))
            await pg.tap('[data-testid=vs-sheet-close]'); await pg.wait_for_timeout(200)
            # toolbar on mobile: reachable (scrollable) buttons
            vis=await pg.evaluate("()=>{const b=document.getElementById('vs-tlbar'),r=b.getBoundingClientRect();return [...b.querySelectorAll('[data-testid]')].map(x=>{const q=x.getBoundingClientRect();return x.dataset.testid+':'+(q.right<=r.right+1?'v':'scroll')}).join(' ')+' | scrollW='+b.scrollWidth+'/'+b.clientWidth}"); print('  toolbar',vis)
            await pg.tap('[data-testid=vs-play]'); await pg.wait_for_timeout(900); pl=await pg.evaluate("()=>[_vs.playing,_vs.t]"); await pg.tap('[data-testid=vs-play]'); ck('mobile play/pause', pl[0] and pl[1]>.4, pl)
            # undo button on mobile
            n=await pg.evaluate("()=>_vs.hist.length"); await pg.tap('[data-testid=vs-undo]'); ck('mobile undo', await pg.evaluate(f"()=>_vs.hist.length==={n}-1"))
            # export
            await pg.tap('[data-testid=vs-export-btn]'); await pg.wait_for_timeout(300); await pg.tap('[data-testid=vs-exp-q-720]'); await pg.tap('[data-testid=vs-export-start]')
            await pg.wait_for_selector('[data-testid=vs-export-download]',timeout=40000); lo=await pg.evaluate("()=>{const r=document.querySelector('.vs-ec').getBoundingClientRect();return [r.top,r.bottom,innerHeight]}")
            ck('mobile export card fits', lo[0]>=0 and lo[1]<=lo[2]+1, lo); await pg.screenshot(path='/tmp/t1_m_export.jpg',quality=40,type='jpeg')
            await pg.tap('[data-testid=vs-export-close]')
            await pg.tap('[data-testid=vs-close]'); await pg.wait_for_timeout(600)
        except Exception as ex:
            print('EXC',ex); await pg.screenshot(path='/tmp/t1_m_exc.jpg',quality=40,type='jpeg')
        print('errors',errs[:5]); await b.close()
    print('RESULT %d pass %d fail'%(sum(1 for r in res if r[1]),sum(1 for r in res if not r[1]))); print('FAILED:',[r[0] for r in res if not r[1]])
asyncio.run(main())
