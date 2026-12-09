import asyncio
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).some(l=>l.sec)&&s.lyrics.length>8)||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); npsOpen(); }"); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("()=>{ const e=document.getElementById('nps-pps-sec'); if(!e) return 'none'; e.scrollIntoView(); return [e.closest('.nps-scroll')?'in-scroll':'OUT', document.querySelectorAll('#nps-pps-sec .pps-tile').length]; }"))
        await pg.wait_for_timeout(500); await pg.screenshot(path='shots/ppn.jpg',quality=40,type='jpeg'); print(errs[:2])
asyncio.run(main())
