import asyncio,json
from _t43h import async_playwright, EXE, open_ctx
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
    print(await pg.evaluate("""(()=>{const s=SONGS.find(s=>(s.artistIds||[]).length>1&&lysmParts(s).length>2); if(!s) return 'none'; const P=lysmParts(s); const l=s.lyrics.slice(0,6); return JSON.stringify({ids:s.artistIds, artist:s.artist, part:Object.keys(P[0]), p0:P.slice(0,3).map(p=>({role:p.role,sec:p.sec,names:p.names||p.artists})), lines:l.map(x=>({k:Object.keys(x),sec:x.sec,secOnly:x.secOnly})), ps:parseSection(P[1].sec||'',s), lyh:lyhNames(s)})})()"""))
    await b.close()
asyncio.run(main())
