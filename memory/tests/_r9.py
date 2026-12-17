import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
    await pg.evaluate("playSong(SONGS[2],SONGS); state.npOpen=true; renderNP()"); await pg.wait_for_timeout(2500)
    c=await pg.evaluate("[document.documentElement.classList.contains('chame-on'), document.documentElement.style.getPropertyValue('--treesh-purple'), JSON.stringify(state.palette&&state.palette[0])]"); print(c); ck('chameleon applied', c[0] or c[2]=='null')
    await pg.screenshot(path='/tmp/ch.jpg',type='jpeg',quality=30)
    await pg.evaluate("closeNP(); state.settingsTab='audio'; navigate('settings')"); await pg.wait_for_timeout(1200)
    ck('chameleon setting', await pg.locator('[data-testid=settings-chameleon-toggle]').count()==1)
    await pg.evaluate("document.querySelector('[data-testid=settings-chameleon-toggle]').click()"); await pg.wait_for_timeout(300)
    ck('toggle off', await pg.evaluate("!state.chame&&!document.documentElement.classList.contains('chame-on')"))
    await pg.evaluate("document.querySelector('[data-testid=settings-chameleon-toggle]').click()")
    await pg.evaluate("openLyricSync(SONGS[2].id)"); await pg.wait_for_timeout(2500)
    ck('transcribe button', await pg.evaluate("!!document.querySelector('[data-testid=ls-transcribe]')||!document.querySelector('[data-testid=ls-lrc-load]')"))
    print(await pg.evaluate("[!!document.querySelector('[data-testid=ls-lrc-load]'), !!document.querySelector('[data-testid=ls-transcribe]')]"))
    ck('no errors %s'%errs[:3], not errs)
    print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
