import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate
      print(await ev("GAMES.map(g=>g.key+'|'+g.name).join(' ; ')"))
      for v in ['library','game','settings']:
        await ev("v=>navigate(v)",v); await pg.wait_for_timeout(1500)
        print(v,await ev("[...document.querySelectorAll('body *')].filter(e=>!/SCRIPT|STYLE/.test(e.tagName)&&e.children.length===0&&/privacy policy|terms of/i.test(e.textContent)).map(e=>{const o=[];let x=e;while(x&&x!==document.body&&o.length<9){o.push(x.dataset.testid||x.id||String(x.className).slice(0,30));x=x.parentElement}return o.join(' < ')}).join('\\n')"))
      await ctx.close()
    await b.close()
asyncio.run(main())
