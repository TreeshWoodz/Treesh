import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT+";localStorage.setItem('treesh_dly',JSON.stringify('focus'));"); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500); print(errs[:2], await pg.evaluate("()=>[typeof SONGS, SONGS.length]"))
    await pg.evaluate("()=>{ const s=SONG_BY_ID['marq-c-cherry']; playSong(s); state.npOpen=true; state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ const l=curSong().lyrics.find(x=>/Chorus/.test(x.sec||'')); seekTo(l.t+0.5); }"); await pg.wait_for_timeout(1500)
    tg=pg.locator('#np-performer [data-act=lyt-open]')
    ck(f'{tag} part tag is clickable',await tg.count()==1)
    if tag=='d': ck(f'{tag} side header centred',await pg.evaluate("()=>{ const e=document.querySelector('#np .np-side [data-act=toggle-lyrics]').getBoundingClientRect(); return Math.abs((e.left+e.width/2)-innerWidth/2)<40; }"))
    await tg.first.click(); await pg.wait_for_timeout(1000)
    ck(f'{tag} song map opens',await pg.locator('[data-testid=lyt-panel]').is_visible())
    n=await pg.locator('.lyt-it').count(); ck(f'{tag} lists all parts',n==6,n)
    ck(f'{tag} current part highlighted',await pg.locator('.lyt-it.is-cur').count()==1 and 'Chorus' in (await pg.locator('.lyt-it.is-cur .lyt-role').inner_text()).title())
    ck(f'{tag} timeline + filters',await pg.locator('.lyt-seg').count()==6 and await pg.locator('[data-testid=lyt-filters] .lyt-chip').count()>=4)
    await pg.screenshot(path=f'/app/memory/tests/_lyt_{tag}.jpg',quality=45)
    await pg.locator('[data-testid=lyt-filter-verse]').click(); await pg.wait_for_timeout(400)
    ck(f'{tag} filter shows only verses',await pg.locator('.lyt-it').count()==2)
    await pg.locator('[data-testid=lyt-filter-all]').click(); await pg.wait_for_timeout(300)
    t=await pg.evaluate("()=>lytParts(curSong())[3].t")
    await pg.locator('[data-testid=lyt-part-3]').click(); await pg.wait_for_timeout(900)
    ck(f'{tag} jump seeks + closes',abs(await pg.evaluate("()=>audio.currentTime")-t)<1.5 and await pg.locator('#lyt').count()==0,[t,await pg.evaluate("()=>audio.currentTime")])
    await tg.first.click(); await pg.wait_for_timeout(700); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
    ck(f'{tag} escape closes map, player stays',await pg.locator('#lyt').count()==0 and await pg.evaluate("()=>state.npOpen"))
    await pg.locator('#np-performer [data-act=lyt-open]').first.click(); await pg.wait_for_timeout(600); await pg.locator('.lyt-bd').click(position={'x':5,'y':5}); await pg.wait_for_timeout(600)
    ck(f'{tag} backdrop closes',await pg.locator('#lyt').count()==0)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
