# T1 iteration 43: real-click popup flows (mobile default, 'desk' arg for desktop)
import asyncio, sys, json
from _t43h import *
MOB='desk' not in sys.argv; S='m' if MOB else 'd'
CL="()=>{try{closeModal();closeModal2&&closeModal2();}catch(e){} document.querySelectorAll('[data-testid=notifications-backdrop]').forEach(e=>e.click());}"
FLOWS=[
 ('bell',"()=>navigate('home')",['[data-testid=header-notifications-bell-btn]:visible']),
 ('markup',"()=>navigate('home')",['[data-testid=topbar-markup-button]:visible']),
 ('ownprof-menu',"()=>openProfile()",['#profile-panel [aria-label=More]:visible, #profile-panel [data-act=sx-menu]:visible, [data-testid=user-profile-menu]:visible']),
 ('otherprof-menu',"()=>sxOpenProfile('chelly')",['[data-act=sx-menu]:visible']),
 ('status-add',"()=>openProfile()",['[data-testid=profile-status-add]:visible']),
 ('studios-image',"()=>navigate('studios')",['[data-testid=studios-open-image]:visible']),
 ('studios-instrum',"()=>navigate('studios')",['[data-testid=studios-open-instrum]:visible']),
 ('songcard-menu',"()=>navigate('home')",['[data-testid^=song-card-menu-button]:visible']),
 ('songcard-menu-share',"()=>navigate('home')",['[data-testid^=song-card-menu-button]:visible','.pm-panel button:has-text("Share"):visible']),
 ('songmenu-addpl',"()=>navigate('home')",['[data-testid^=song-card-menu-button]:visible','.pm-panel :text("Add to playlist"):visible']),
 ('search',"()=>navigate('home')",['[data-testid=header-search-btn]:visible, header [aria-label*=earch]:visible']),
]
only=[a for a in sys.argv[1:] if a!='desk']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,MOB)
        for name,pre,clicks in FLOWS:
            if only and name not in only: continue
            e0=len(errs)
            try:
                await pg.evaluate(CL); await pg.wait_for_timeout(500); await pg.evaluate(pre); await pg.wait_for_timeout(1500)
                for c in clicks:
                    await pg.locator(c).first.click(timeout=4000); await pg.wait_for_timeout(1000)
                m=await measure(pg)
                extra=await pg.evaluate("()=>{ const d=document.querySelector('[data-testid=notifications-center-drawer]'); const vis=e=>e&&e.getClientRects().length; return {drawer: vis(d)?(r=>[r.top,r.bottom,r.left,r.right].map(Math.round))(d.getBoundingClientRect()):null, mkOn:document.documentElement.classList.contains('mk-on'), view: (document.querySelector('#view')||{}).dataset?.view||state.view}; }")
                print(name,json.dumps(m)[:900],extra)
                await pg.screenshot(path=f'/tmp/t43f_{name}_{S}.jpg',quality=40,type='jpeg')
                if MOB and m.get('open'):
                    sc=await pg.evaluate("()=>{const sc=[...document.querySelectorAll('.pm-panel.msh .msh-scroll')].pop(); return sc?[sc.scrollHeight,sc.clientHeight]:null}")
                    pr=m['panel']; await touch_swipe(pg,195,pr[0]+30,195,pr[0]+430)
                    print('   swipe-down closes:',not await is_open(pg))
            except Exception as ex: print(name,'EXC',str(ex)[:220])
            if errs[e0:]: print('   ERRS',errs[e0:])
        print('ALL ERRS',errs[:10])
asyncio.run(main())
