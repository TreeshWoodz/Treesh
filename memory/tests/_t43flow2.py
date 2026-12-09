# T1 iteration 43: popup flows, fresh page per flow (mobile default; 'desk' for desktop)
import asyncio, sys, json
from _t43h import *
MOB='desk' not in sys.argv; S='m' if MOB else 'd'
X=lambda x,y:('xy',x,y)
FLOWS=[
 ('other-more',"()=>sxOpenProfile('chelly')",[X(340,45),'text="More" >> visible=true']),
 ('own-editprofile',"()=>openProfile()",[X(340,45),'text="Edit profile" >> visible=true']),
 ('status-add',"()=>openProfile()",['[data-testid=profile-status-add] >> visible=true']),
 ('studios-image',"()=>navigate('studios')",['[data-testid=studios-open-image] >> visible=true']),
 ('studios-instrum',"()=>navigate('studios')",['[data-testid=studios-open-instrum] >> visible=true']),
 ('search',"()=>navigate('home')",['header [aria-label=Search] >> visible=true']),
 ('song-share',"()=>openSongMenu(SONGS[0].id)",['.pm-panel button:has-text("Share") >> visible=true']),
 ('song-info',"()=>openSongMenu(SONGS[0].id)",['.pm-panel :text("Song info") >> visible=true']),
 ('notif-more',"()=>navigate('home')",['[data-testid=header-notifications-bell-btn] >> visible=true','[data-testid=notifications-center-drawer] button[aria-label*=ore] >> visible=true']),
 ('lib-pl-create',"()=>libPlMenuOpen()",['.pm-panel button:has-text("New") >> visible=true']),
 ('nav-more-item',"()=>openNavMore()",[]),
 ('theme-profile',"()=>{state.settingsEditProfile=true; openProfile();}",['text="Change theme" >> visible=true']),
]
only=[a for a in sys.argv[1:] if a!='desk']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for name,pre,clicks in FLOWS:
            if only and name not in only: continue
            ctx,pg,errs=await open_ctx(p,b,MOB)
            try:
                await pg.evaluate(pre); await pg.wait_for_timeout(1500)
                for c in clicks:
                    if isinstance(c,tuple): await pg.mouse.click(c[1] if MOB else c[1]+1050,c[2])
                    else: await pg.locator(c).first.click(timeout=4000)
                    await pg.wait_for_timeout(1100)
                m=await measure(pg)
                ex=await pg.evaluate("""()=>{ const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'; const hd=document.querySelector('#app .gl-main > header'), nv=document.getElementById('mobile-nav');
                  const cov=(el)=>{ if(!vis(el)) return 'hidden'; const r=el.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return t&&el.contains(t)?'ok':'covered-by:'+(t&&(t.id||t.dataset.testid||t.className.toString().slice(0,40))); };
                  const big=[...document.querySelectorAll('body *')].filter(e=>{ const cs=getComputedStyle(e); if(cs.position!=='fixed'||!vis(e)) return false; const r=e.getBoundingClientRect(); return r.width>=innerWidth*.9&&r.height>=innerHeight*.8&&+cs.zIndex>50; }).map(e=>e.id||e.dataset.testid||e.className.toString().slice(0,30)).slice(0,5);
                  return {header:cov(hd), nav:cov(nv), fullscreenLayers:big}; }""")
                print(name,json.dumps(m)[:700]); print('   bars',ex)
                await pg.screenshot(path=f'/tmp/t43g_{name}_{S}.jpg',quality=40,type='jpeg')
            except Exception as e: print(name,'EXC',str(e)[:200])
            if errs: print('   ERRS',errs[:5])
            await ctx.close()
asyncio.run(main())
