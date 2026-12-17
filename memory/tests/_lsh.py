import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def run(p,b,mob):
    ctx,pg,errs=await open_ctx(p,b,mob); tag='mob' if mob else 'desk'
    await pg.evaluate("playSong(SONGS.find(s=>lysmParts(s).filter(p=>p.t!=null).length>=3),SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(2000)
    await pg.evaluate("npsOpen()"); await pg.wait_for_timeout(800)
    ck(tag+' bg section', await pg.locator('[data-testid=np-style-background]').count()==1)
    ck(tag+' lyric show entry', await pg.locator('[data-testid=nps-lyric-show]').count()==1)
    for k in ['grad','blur','wave','solid']:
        await pg.locator(f'[data-testid=np-bg-{k}]').click(); await pg.wait_for_timeout(500)
        ck(f'{tag} bg {k} applied', await pg.evaluate(f"(document.querySelector('[data-np-root] .npbx')||{{dataset:{{}}}}).dataset.m==='{k}'"))
    await pg.screenshot(path=f'/tmp/nps_{tag}.jpg',type='jpeg',quality=30)
    await pg.locator('[data-testid=np-bg-swatch-0f2a3d]').click(); await pg.wait_for_timeout(300)
    ck(tag+' swatch', await pg.evaluate("state.npbx.c==='#0f2a3d'"))
    await pg.locator('[data-testid=np-bg-original]').click(); await pg.wait_for_timeout(300)
    ck(tag+' original removes layer', await pg.evaluate("!document.querySelector('[data-np-root] .npbx')"))
    ck(tag+' animated tiles in player theme', await pg.locator('[data-testid=nps-lyric-show-orbit]').count()==1)
    await pg.evaluate("npsClose(true)"); await pg.wait_for_timeout(500)
    await pg.evaluate("openLyricToolsMenu(document.body)"); await pg.wait_for_timeout(500)
    ck(tag+' lyrics menu item', await pg.locator('[data-testid=lyrictool-lsh-open]').count()==1)
    await pg.evaluate("document.getElementById('lyric-pop')&&document.getElementById('lyric-pop').remove(); typeof lytOpen==='function'&&lytOpen()"); await pg.wait_for_timeout(800)
    ck(tag+' animated inside lyrics theme section', await pg.locator('#nps-lyt-sec [data-testid=nps-animated], [data-testid=lyt-animated]').count()>=1)
    await pg.evaluate("npsClose(true)"); await pg.wait_for_timeout(400)
    await pg.evaluate("npsOpen()"); await pg.wait_for_timeout(700)
    await pg.locator('[data-testid=nps-lyric-show]').click(); await pg.wait_for_timeout(1500)
    ck(tag+' show open', await pg.locator('[data-testid=lyric-show]').count()==1)
    await pg.evaluate("audio.currentTime=lshLines(curSong())[2].t+0.6"); 
    for st in ['spotlight','poster','orbit','tunnel','kinetic','glitch']:
        await pg.mouse.move(100,100); await pg.locator(f'[data-testid=lsh-style-{st}]').click(); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'/tmp/lsh_{tag}_{st}.jpg',type='jpeg',quality=30)
    for bg in ['blur','wave','solid','grad']:
        await pg.mouse.move(120,120); await pg.locator(f'[data-testid=lsh-bg-{bg}]').click(); await pg.wait_for_timeout(400)
    await pg.mouse.move(140,140); ck(tag+' controls visible', await pg.locator('[data-testid=lsh-next]').is_visible() and await pg.locator('[data-testid=lsh-prev]').is_visible())
    sid=await pg.evaluate("curSong().id"); await pg.locator('[data-testid=lsh-next]').click(); await pg.wait_for_timeout(1500)
    ck(tag+' next skips song', await pg.evaluate(f"curSong().id!=='{sid}'"))
    await pg.locator('[data-testid=lsh-prev]').click(); await pg.wait_for_timeout(1200)
    await pg.evaluate("seekTo(lshLines(curSong())[2]?lshLines(curSong())[2].t+0.8:20)"); await pg.wait_for_timeout(900)
    for st in ['spotlight','poster','orbit']:
        await pg.mouse.move(150,150); await pg.locator(f'[data-testid=lsh-style-{st}]').click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'/tmp/lsh2_{tag}_{st}.jpg',type='jpeg',quality=30)
    await pg.locator('[data-testid=lsh-style-glitch]').click()
    ck(tag+' style saved', await pg.evaluate("LSH.style==='glitch'&&LSH.bg==='grad'"))
    await pg.mouse.move(130,130); await pg.locator('[data-testid=lsh-record]').click(); await pg.wait_for_timeout(300)
    ck(tag+' record menu', await pg.locator('[data-testid=lsh-record-menu]').is_visible())
    if not mob:
        await pg.locator('[data-testid=lsh-record-30]').click(); await pg.wait_for_timeout(2500)
        ck('recording started', await pg.evaluate("!!LSH.rec"))
        async with pg.expect_download(timeout=15000) as dl:
            await pg.locator('[data-testid=lsh-record-stop]').click()
        d=await dl.value; ck('video downloaded '+d.suggested_filename, d.suggested_filename.endswith(('.webm','.mp4')))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
    ck(tag+' show closed', await pg.evaluate("!LSH.on"))
    ck(tag+' no errors %s'%errs[:3], not errs); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
    await run(p,b,False); await run(p,b,True)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
