import asyncio, sys
from modpow import db, init, EXE
from playwright.async_api import async_playwright
from _vs import MK
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
        mob='mob' in sys.argv; vp=p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}}
        ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>openImageStudioFree()"); await pg.wait_for_timeout(800); await pg.locator('[data-testid=is-mode-video]').click(); await pg.wait_for_timeout(700)
        ck('launcher template card', await pg.locator('[data-testid=vs-launch-tpl-reel]').is_visible())
        mt=await pg.evaluate("()=>[...document.querySelectorAll('.isa-pane .isa-sec')].map(e=>getComputedStyle(e).marginTop)"); ck('recent section margin '+str(mt), all(x=='30px' for x in mt) and mt)
        await pg.screenshot(path='/tmp/vst0.png')
        async with pg.expect_file_chooser() as fc: await pg.locator('[data-testid=vs-launch-tpl-reel]').click()
        await pg.wait_for_timeout(800); ck('studio opens on templates', await pg.evaluate("()=>_vs&&_vs.tab==='tpl'&&_vs.tplPend==='reel'&&_vs.p.ar==='9:16'"))
        u1=await pg.evaluate(MK,2); u2=await pg.evaluate(MK,1)
        await pg.evaluate("async([a,b])=>{ const f=async(u,n)=>new File([await (await fetch(u)).blob()],n,{type:'video/webm'}); await vsFiles([await f(a,'A.webm'),await f(b,'B.webm')]); }",[u1,u2]); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("()=>{ const v=_vs.p.clips.filter(c=>c.track==='v1').sort((a,b)=>a.start-b.start); return [v.length, vsDur(), _vs.p.clips.filter(c=>c.kind==='text').length, v.slice(1).every(c=>c.tr&&c.tr.type==='zoom'), v.every(c=>c.look==='vivid'&&c.fit==='fill'), v.every((c,i)=>!i||Math.abs(c.start-vsEnd(v[i-1]))<.02)]; }"); print('  reel',r)
        ck('reel auto-built', r[0]>=3 and r[1]>=5.9 and r[2]==2 and r[3] and r[4] and r[5])
        n0=await pg.evaluate("()=>_vs.p.clips.length"); await pg.evaluate("()=>vsUR(true)"); ck('undo template', await pg.evaluate("()=>_vs.p.clips.length")!=n0); await pg.evaluate("()=>vsUR(false)")
        # lyric template with a lyric song
        sid=await pg.evaluate("()=>{ const s=vsSongs().find(x=>vsLyr(x).length); return s&&s.id; }"); print('  lyric song',sid)
        if sid:
            await pg.evaluate("(id)=>{ _vs.tsong=id; }",sid); await pg.evaluate("()=>vsTplApply('lyric')"); await pg.wait_for_timeout(6000)
            r=await pg.evaluate("()=>{ const T=_vs.p.clips.filter(c=>c.kind==='text').sort((a,b)=>a.start-b.start), A=_vs.p.clips.filter(c=>c.track==='a1'); return [_vs.p.ar, T.length, A.length, A[0]&&+(vsEnd(A[0])-A[0].start).toFixed(1), +vsDur().toFixed(1), T.every((c,i)=>!i||c.start>=vsEnd(T[i-1])-.01)]; }"); print('  lyric',r)
            ck('lyric video built', r[0]=='16:9' and r[1]>=2 and r[2]==1 and r[5])
            await pg.evaluate("()=>vsTplApply('teaser')"); await pg.wait_for_timeout(5000)
            r=await pg.evaluate("()=>[_vs.p.ar, +vsDur().toFixed(1), _vs.p.clips.filter(c=>c.kind==='text').map(c=>c.text.str)]"); print('  teaser',r)
            ck('album teaser built', r[0]=='1:1' and r[1]<=15.05 and 'OUT NOW' in r[2])
        # polish
        await pg.evaluate("()=>{ _vs.loop=true; }"); 
        await pg.evaluate("()=>vsDo(()=>{ const [w,h]=VS_AR['1:1']; Object.assign(_vs.p,{ar:'4:5',w:1080,h:1350}); })"); await pg.evaluate("()=>vsUR(true)")
        ck('undo project shape', await pg.evaluate("()=>_vs.p.ar")=='1:1')
        mid=await pg.evaluate("()=>{ const m=_vs.p.media.find(x=>x.kind==='video'); return m.id; }")
        await pg.evaluate("(id)=>{ _vs.tab='media'; vsPane(); document.querySelector(`[data-v=m-del][data-val=\"${id}\"]`).click(); }",mid); await pg.wait_for_timeout(300)
        gone=await pg.evaluate("(id)=>!_vs.p.media.some(m=>m.id===id)",mid); await pg.evaluate("()=>vsUR(true)"); await pg.wait_for_timeout(300)
        ck('media remove undo restores', gone and await pg.evaluate("(id)=>_vs.p.media.some(m=>m.id===id)&&!!_vs.mp[id].url",mid))
        ck('timecode format', await pg.evaluate("()=>vsTC(3.9)")=='00:03.26')
        await pg.evaluate("()=>vsAddText('title')"); ck('title opens text tab', await pg.evaluate("()=>_vs.itab==='text'"))
        # song trim
        await pg.evaluate("()=>{ _vs.p.clips=_vs.p.clips.filter(c=>c.kind!=='audio'); vsAfter(); }"); s2=await pg.evaluate("()=>vsSongs()[0].id")
        await pg.evaluate("(id)=>vsAddSong(id)",s2); await pg.wait_for_timeout(5000)
        ck('song trimmed to video', await pg.evaluate("()=>{ const a=_vs.p.clips.find(c=>c.track==='a1'); return a&&vsEnd(a)<=vsVisEnd()+.06; }"))
        # export keeps loop & first frames not frozen-check skip; loop restore
        await pg.evaluate("()=>{ _vs.loop=true; _vs.eq=720; vsExpOpen(); vsExpStart(); }"); await pg.wait_for_timeout(1500); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        ck('escape cancels export + loop kept', await pg.evaluate("()=>!_vs.exp&&_vs.loop===true&&!document.getElementById('vs-ov').innerHTML"))
        await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape'); ck('escape does not close studio', await pg.evaluate("()=>!!_vs"))
        if mob:
            vis=await pg.evaluate("()=>{ const sc=document.getElementById('vs-scroll').getBoundingClientRect(); return [...document.querySelectorAll('#vs-inner .vs-row')].map(r=>{ const b=r.getBoundingClientRect(); return b.bottom<=sc.bottom+1; }); }")
            print('  geo',await pg.evaluate("()=>[document.getElementById('vs-scroll').getBoundingClientRect().toJSON(), [...document.querySelectorAll('#vs-inner .vs-row, #vs-inner > *')].map(r=>r.className.slice(0,20)+':'+Math.round(r.getBoundingClientRect().top)+'/'+Math.round(r.getBoundingClientRect().height))]")); ck('mobile all tracks visible '+str(vis), all(vis))
            await pg.evaluate("()=>vsTab('media')"); await pg.wait_for_timeout(600); ck('mobile template shortcut', await pg.locator('[data-testid=vs-open-templates]').is_visible())
            fr=await pg.evaluate("()=>[document.getElementById('vs-frame').getBoundingClientRect().bottom, document.getElementById('vs-left').getBoundingClientRect().top]"); print('  frame/sheet',fr)
        await pg.screenshot(path='/tmp/vst1.png')
        await pg.locator('[data-testid=vs-close]').click(); await pg.wait_for_timeout(900)
        ck('close returns to launcher', await pg.locator('[data-testid=vs-new-project]').is_visible())
        ck('no errors '+str(errs[:3]), not errs)
        print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
