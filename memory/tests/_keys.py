import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g=await app(b,1280,800,Repo(),role='user'); print(await g.evaluate("[...new Set(Object.values(GAME_BY_KEY))].filter(x=>!x.doc&&!x.soon&&!/^(legal|help)/.test(x.key)).map(x=>[x.key,x.name,(x.url||'').slice(-22)].join('/'))")); await b.close()
asyncio.run(main())
