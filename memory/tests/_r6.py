import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def run(p,b,mob):
    ctx,pg,errs=await open_ctx(p,b,mob); tag='mob' if mob else 'desk'
    gk=await pg.evaluate("Object.values(GAME_BY_KEY).find(g=>g&&!g.soon&&(g.banner||g.logo)).key")
    await pg.evaluate(f"openGameInfo('{gk}')"); await pg.wait_for_timeout(1200)
    ck(tag+' game page banner', await pg.locator('[data-testid=game-banner]').is_visible())
    ck(tag+' game page not msh', await pg.evaluate("!document.querySelector('.gmp.msh')"))
    await pg.screenshot(path=f'/tmp/gmp_{tag}.jpg',type='jpeg',quality=30)
    await pg.evaluate("closeModal()"); await pg.wait_for_timeout(500)
    await pg.evaluate("openConfirm('Discard lyric changes?','x',()=>closeModal())"); await pg.wait_for_timeout(2500)
    h=await pg.evaluate("document.querySelector('[data-testid=confirm-title]').closest('[data-act=modal-stop]').getBoundingClientRect().height"); ck(tag+' confirm compact %d'%h, h<400)
    await pg.evaluate("closeModal()"); await pg.wait_for_timeout(400)
    await pg.evaluate("playSong(SONGS.find(s=>lysmParts(s).filter(p=>p.t!=null).length>=3),SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("lysmOpen()"); await pg.wait_for_timeout(700); await pg.locator('[data-testid=lyt-loop-1]').click(); await pg.wait_for_timeout(500)
    await pg.evaluate("closeNP()"); await pg.wait_for_timeout(1500)
    ck(tag+' chip docked', await pg.evaluate("document.getElementById('lyl-chip').classList.contains('is-dock')"))
    await pg.screenshot(path=f'/tmp/dock_{tag}.jpg',type='jpeg',quality=30)
    ck(tag+' no errors %s'%errs[:3], not errs); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); await run(p,b,False); await run(p,b,True)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
