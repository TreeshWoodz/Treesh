import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
    sid=await pg.evaluate("()=>{ const s=SONGS.find(s=>lysmParts(s).length); playSong(s,SONGS); state.npOpen=true; renderNP(); return s.id; }"); await pg.wait_for_timeout(1500)
    lt=pg.locator('#np [data-testid="now-playing-lyrics-tab"]').first
    await (lt.tap() if mob else lt.click()); await pg.wait_for_timeout(1500)
    if mob:
        await pg.locator('[data-testid=lyrics-tools-menu-button]').first.tap(); await pg.wait_for_timeout(700)
        it=pg.locator('[data-testid=lyrictool-lysm-open]'); ck(tag+' menu has All lyric tags', await it.count()>0)
        await it.first.tap()
    else:
        bt=pg.locator('[data-testid=dnp-lyrics-tags]'); ck(tag+' desktop tags button', await bt.count()>0); await bt.first.click()
    await pg.wait_for_timeout(900)
    ck(tag+' song map opens', await pg.evaluate("()=>!!document.getElementById('lyt')&&!document.getElementById('lyric-pop')"))
    await pg.screenshot(path=f'shots/lyt2_{tag}.jpg',quality=40)
    ck(tag+' no errors '+str(errs[:2]), not errs); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
        print('RESULT',sum(res),'pass',len(res)-sum(res),'fail')
asyncio.run(main())
