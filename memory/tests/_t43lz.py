# T1 iteration 43: lazy chunk loading - which real browsing step loads photocap/instrum
import asyncio, sys, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            ctx,pg,errs=await open_ctx(p,b,mob)
            L="()=>JSON.stringify([__LZ.done,__LZ.why||null])"
            print('mob' if mob else 'desk','boot',await pg.evaluate(L))
            steps=[('openProfile',"()=>openProfile()"),('scroll profile',"()=>{const s=document.querySelector('#profile-scroll'); if(s) s.scrollTop=2000;}"),
                   ('close profile',"()=>{ try{ closeProfile&&closeProfile(); }catch(e){} }"),('other profile',"()=>sxOpenProfile('chelly')"),
                   ('studios',"()=>{ try{closeAllSx&&closeAllSx();}catch(e){} navigate('studios'); }"),('icons',"()=>navigate('icons')"),('game',"()=>navigate('game')"),('settings',"()=>navigate('settings')"),
                   ('edit profile',"()=>{ state.settingsEditProfile=true; openProfile(); }"),('song menu',"()=>openSongMenu(SONGS[0].id)"),('home',"()=>{closeModal(); navigate('home');}")]
            for n,js in steps:
                try: await pg.evaluate(js); await pg.wait_for_timeout(1500)
                except Exception as e: print('  ',n,'EXC',str(e)[:120])
                print('  after',n,await pg.evaluate(L))
            # on-demand open paths
            for n,js,chk in [('photocap studio',"()=>openImageStudioFree()","()=>!!document.querySelector('[data-testid=is-launch-modal]')"),
                             ('instrum',"()=>{closeModal(); navigate('instrum');}","()=>!!document.querySelector('#view [data-testid^=instrum], #view [class*=instrum], [data-testid*=instrum]')")]:
                await pg.evaluate(js); await pg.wait_for_timeout(2500)
                print('  OPEN',n,await pg.evaluate(chk),await pg.evaluate(L))
            await pg.screenshot(path=f'/tmp/t43lz_instrum_{"m" if mob else "d"}.jpg',quality=40,type='jpeg')
            print('  errs',errs[:8]); await ctx.close()
asyncio.run(main())
