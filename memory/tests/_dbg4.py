import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    gk=await pg.evaluate("Object.values(GAME_BY_KEY).find(g=>g&&!g.soon).key"); await pg.evaluate(f"openGameInfo('{gk}')"); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("[state.view,state.param,location.hash,document.getElementById('view').innerHTML.slice(0,200), openGameInfo.toString().slice(0,120)]"))
    print(errs[:3]); await b.close()
asyncio.run(main())
