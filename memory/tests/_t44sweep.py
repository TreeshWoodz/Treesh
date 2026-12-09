# T1 iteration 44: mobile sweep of non-player popups: header/closes/dup titles/close-rows/overflow/swipe-right
import asyncio, sys, json
from _t43h import *
CL="()=>{try{closeModal();}catch(e){} try{sxClose()}catch(e){} try{ntcClose()}catch(e){} document.documentElement.classList.remove('mk-on');}"
F=[
 ('songmenu',"()=>navigate('home')",['[data-testid^=song-card-menu-button]']),
 ('songmenu-share',"()=>navigate('home')",['[data-testid^=song-card-menu-button]','.pm-panel button:has-text("Share")']),
 ('songmenu-addpl',"()=>navigate('home')",['[data-testid^=song-card-menu-button]','.pm-panel :text("Add to playlist")']),
 ('songmenu-credits',"()=>navigate('home')",['[data-testid^=song-card-menu-button]','.pm-panel :text-matches("Credits|Song info|Details","i")']),
 ('other-more',"()=>sxOpenProfile('chelly')",['#pfb [data-act=pfb-menu]','[data-testid=profile-options-modal] button:has-text("More")']),
 ('other-report',"()=>sxOpenProfile('chelly')",['#pfb [data-act=pfb-menu]','[data-testid=profile-options-modal] button:has-text("More")','.pm-panel button:has-text("Report")']),
 ('other-block',"()=>sxOpenProfile('chelly')",['#pfb [data-act=pfb-menu]','[data-testid=profile-options-modal] button:has-text("More")','.pm-panel button:has-text("Block")']),
 ('other-friends',"()=>sxOpenProfile('chelly')",['[data-act=sx-friends]']),
 ('own-friends',"()=>openProfile()",['#profile-panel :text-matches("\\\\d+ friends?","i")']),
 ('backdrops',"()=>openBackdrops()",[]),
 ('settings',"()=>navigate('home')",['header [aria-label*=ettings], [data-testid=header-settings-btn]']),
 ('wand',"()=>navigate('home')",['[data-testid=topbar-markup-button]']),
 ('voice',"()=>navigate('home')",['header [aria-label*=oice], header [aria-label*=ic], [data-testid*=voice]']),
]
only=sys.argv[1:]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for name,pre,clicks in F:
            if only and name not in only: continue
            e0=len(errs)
            try:
                await pg.evaluate(CL); await pg.wait_for_timeout(700); await pg.evaluate(pre); await pg.wait_for_timeout(1600)
                for c in clicks:
                    await pg.locator(c).locator('visible=true').first.click(timeout=4000); await pg.wait_for_timeout(1100)
                m=await measure(pg)
                rows=await pg.evaluate("()=>{const bd=[...document.querySelectorAll('.pm-bd')].pop();if(!bd)return [];return [...bd.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.closest('.msh-hide')&&!b.classList.contains('msh-hide')&&/^(close|cancel|done|back)$/i.test(b.textContent.trim())).map(b=>b.textContent.trim()+':'+(b.dataset.act||b.dataset.testid||''))}")
                print(name,'|',m.get('bdtid'),'|',m.get('title'),'| ntop',m.get('ntop'),'| closes',m.get('closes'),'| h:',m.get('titles'),'| over',m.get('over'),'| panel',m.get('panel'),'| closeRows',rows)
                await pg.screenshot(path=f'/tmp/t44s_{name}.jpg',quality=40,type='jpeg')
                if m.get('open') and m.get('msh'):
                    pr=m['panel']; await touch_swipe(pg,30,pr[0]+40,360,pr[0]+46)
                    print('   swipe-right(header) closes:',not await is_open(pg))
            except Exception as ex: print(name,'EXC',str(ex).split('\n')[0][:200])
            if errs[e0:]: print('   ERRS',errs[e0:])
        print('ALL ERRS',errs[:10])
asyncio.run(main())
