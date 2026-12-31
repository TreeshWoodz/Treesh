import asyncio
from _mad import *
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g=await app(b,1440,900,Repo())
    S="[madShown(),!!document.getElementById('adm-root'),location.href,JSON.stringify(history.state),_bkN,_bkSkip]"
    await g.evaluate("admOpen('mad')"); await g.wait_for_timeout(800); print(await g.evaluate(S.replace('madShown()','0')))
    await T(g,'mad-tool-catalog').click(); await g.wait_for_timeout(4000); print(await g.evaluate(S))
    await g.evaluate("(()=>{const o=admClose;admClose=function(){console.log('ADMCLOSE',new Error().stack.slice(0,600));return o.apply(this,arguments)}})()"); g.on('console',lambda m:print(m.text) if 'ADMC' in m.text else None)
    await g.go_back(); await g.wait_for_timeout(800); print(await g.evaluate(S))
    await b.close()
asyncio.run(m())
