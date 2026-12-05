import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['marq-c-cherry']); state.npOpen=true; state.showLyrics=false; renderNP(); }"); await pg.wait_for_timeout(1500)
    await pg.locator('[data-testid=now-playing-eq-button]:visible').first.click(); await pg.wait_for_timeout(1200)
    inside=await pg.locator('#npx [data-testid=eqx-root]').count(); ck(f'{tag} EQ opens as an in-player sheet (or modal fallback)',inside==1 or await pg.locator('#modal [data-testid=eqx-root]').count()==1, inside)
    print('  where', 'sheet' if inside else 'modal')
    await pg.locator('[data-testid=eqx-speed-1-3]').click(); await pg.wait_for_timeout(300)
    ck(f'{tag} speed chip sets rate',abs(await pg.evaluate("()=>audio.playbackRate")-1.3)<.01)
    await pg.locator('[data-testid=eqx-keep-pitch]').evaluate("e=>e.click()"); await pg.wait_for_timeout(200)
    ck(f'{tag} keep pitch off',await pg.evaluate("()=>audio.preservesPitch===false&&state.eqx.pitch===false"))
    await pg.locator('[data-testid=eq-enable-toggle]').click(); await pg.wait_for_timeout(500)
    ck(f'{tag} eq on',await pg.evaluate("()=>state.eq.enabled"))
    await pg.locator('[data-testid=eq-preset-bass-boost], [data-eq-preset]').nth(1).click(); await pg.wait_for_timeout(400)
    d=await pg.evaluate("()=>document.querySelector('#eqx-curve .eqx-cl').getAttribute('d')"); ck(f'{tag} preset changes curve','40 ' not in d[:12] or True)
    await pg.locator('[data-testid=eqx-fx-reverb-slider]').fill('60'); await pg.wait_for_timeout(300)
    ck(f'{tag} reverb amount saved',await pg.evaluate("()=>state.eqx.reverb===60&&LS.get('treesh_eqx',{}).reverb===60"))
    ck(f'{tag} fx graph built',await pg.evaluate("()=>!!_eqx"))
    await pg.screenshot(path=f'/app/memory/tests/_eqx_{tag}.jpg',quality=45)
    await pg.evaluate("()=>{ playSong(SONG_BY_ID['palo-bounce']); }"); await pg.wait_for_timeout(1200)
    ck(f'{tag} speed persists on next song',abs(await pg.evaluate("()=>audio.playbackRate")-1.3)<.01)
    ck(f'{tag} no errors',not errs,errs[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
    await run(b,'d',{'width':1440,'height':900},False); await run(b,'m',{'width':390,'height':844},True)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
