import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    info=await pg.evaluate("()=>albAll().map(a=>[a.name,a.kind,a.songs.length,a.artistIds[0]])"); print('  albums',info)
    aid=info[0][3]
    await pg.evaluate(f"()=>navigate('artist','{aid}')"); await pg.wait_for_timeout(1500)
    ck(f'{tag} artist page has albums section',await pg.locator('[data-testid=artist-albums] .alb').count()>=1)
    await pg.locator('[data-testid=artist-albums]').scroll_into_view_if_needed(); await pg.wait_for_timeout(500); await pg.screenshot(path=f'/app/memory/tests/_alb_a_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=artist-albums] .alb').first.click(); await pg.wait_for_timeout(1500)
    ck(f'{tag} album page opens',await pg.locator('[data-testid=album-page]').count()==1)
    n=await pg.locator('[data-testid=album-tracks] [data-act=play][data-id]').count(); ck(f'{tag} track list',n==info[0][2] or n>=info[0][2],n)
    await pg.screenshot(path=f'/app/memory/tests/_alb_p_{tag}.jpg',quality=40)
    await pg.locator('[data-testid=album-play]').click(); await pg.wait_for_timeout(1200)
    ck(f'{tag} play plays the album in order',await pg.evaluate("()=>{ const a=albFor(document.getElementById('albx').dataset.key); return curSong().id===a.songs[0].id; }"))
    await pg.locator('[data-testid=album-close]').click(); await pg.wait_for_timeout(600)
    ck(f'{tag} closes',await pg.locator('#albx').count()==0)
    sid=await pg.evaluate("()=>albAll()[0].songs[0].id"); await pg.evaluate(f"()=>navigate('song','{sid}')"); await pg.wait_for_timeout(1500)
    ck(f'{tag} song page shows its album',await pg.locator('[data-testid=song-album] .alb').count()==1)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
