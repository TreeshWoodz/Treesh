import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            ctx,pg,errs=await open_ctx(p,b,mob)
            await pg.evaluate("()=>{ const s=SONGS.find(s=>(s.lyrics||[]).some(l=>l.sec))||SONGS[0]; playSong(s,SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>{ const s=curSong(); openPerfMenu(s.artist, (s.artistIds||[])[0]); }"); await pg.wait_for_timeout(900)
            await pg.locator('[data-testid=perf-song-facts]').first.click(); await pg.wait_for_timeout(1500)
            print(mob, await pg.evaluate("()=>{ const m=document.querySelector('#modal'), m2=document.querySelector('#modal2'); return [m&&m.innerText.slice(0,120), m2&&m2.innerText.slice(0,120)]; }"), [e for e in errs if 'PAGEERR' in e][:2])
            await pg.screenshot(path='shots/sf%d.jpg'%mob,quality=40,type='jpeg'); await ctx.close()
        await b.close()
asyncio.run(main())
