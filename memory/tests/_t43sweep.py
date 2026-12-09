# T1 iteration 43: mobile sweep of non-player popups (msh sheets)
import asyncio, sys, json
from _t43h import *
OPEN=[
 ('songmenu',"()=>openSongMenu(SONGS[0].id)"),
 ('addtopl',"()=>openAddToPlaylist(SONGS[0].id)"),
 ('plmenu',"()=>plMenuOpen((state.playlists||[])[0]&&state.playlists[0].id||'pl_x')"),
 ('libplmenu',"()=>libPlMenuOpen()"),
 ('notifmenu',"()=>ntcMoreMenu()"),
 ('navmore',"()=>openNavMore()"),
 ('backdrops',"()=>openBackdrops()"),
 ('perfmenu',"()=>openPerfMenu(SONGS[0].a||SONGS[0].artist,'x')"),
 ('songfacts',"()=>openSongFacts(SONGS[0].t||SONGS[0].title,SONGS[0].id)"),
 ('gameinfo',"()=>openGameInfo(Object.keys(window.GAMES||{})[0]||'snake')"),
 ('prompt',"()=>openPrompt('Rename','abc',()=>{})"),
 ('confirm',"()=>openConfirm('Delete?','Are you sure',()=>{})"),
 ('photocap',"()=>openImageStudioFree()"),
 ('mmmenu',"()=>mmMenuOpen()"),
 ('sxmenu',"()=>sxMenu()"),
 ('eq-ctrl-not-required',"()=>openMetadata&&openMetadata(SONGS[0].id)"),
 ('applock',"()=>openAppLock()"),
 ('findlyrics',"()=>openFindLyrics(SONGS[0].id)"),
]
only=[a for a in sys.argv[1:] if not a.startswith('-')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for name,js in OPEN:
            if only and name not in only: continue
            e0=len(errs)
            try:
                await pg.evaluate("()=>{try{closeModal();closeModal2&&closeModal2();}catch(e){}}"); await pg.wait_for_timeout(400)
                await pg.evaluate(js); await pg.wait_for_timeout(900)
                m=await measure(pg)
                if not m.get('open'): print(name,'NOT OPEN',errs[e0:]); continue
                await pg.screenshot(path=f'/tmp/t43_{name}.jpg',quality=40,type='jpeg')
                # scroll test
                st=await pg.evaluate("""()=>{ const p=[...document.querySelectorAll('.pm-panel.msh')].pop(); if(!p) return null; const sc=p.querySelector('.msh-scroll'), t=p.querySelector('.msh-top'); if(!sc||!t) return null; const a=t.getBoundingClientRect().top; const hd=document.querySelector('#app .gl-main > header'); const h0=hd&&hd.getBoundingClientRect().top; sc.scrollTop=400; return new Promise(r=>setTimeout(()=>r([Math.round(a),Math.round(t.getBoundingClientRect().top),sc.scrollTop,h0,hd&&hd.getBoundingClientRect().top]),300)); }""")
                m['scroll']=st
                print(name,json.dumps(m))
                # swipe down from header area
                pr=m['panel']; x=195; y=pr[0]+30
                await touch_swipe(pg,x,y,x,y+400)
                down=not await is_open(pg)
                if not down:
                    await touch_swipe(pg,60,pr[0]+120,360,pr[0]+130)
                right=not await is_open(pg)
                print('   swipe-down closes:',down,' swipe-right closes:',(None if down else right))
                if errs[e0:]: print('   ERRS',errs[e0:])
            except Exception as ex: print(name,'EXC',str(ex)[:200])
        print('ALL ERRS',errs)
if __name__=="__main__": asyncio.run(main())
