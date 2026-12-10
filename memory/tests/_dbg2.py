import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("()=>{ closeProfile(); const a=state.profileOpen; return new Promise(r=>setTimeout(()=>r([a,state.profileOpen, document.getElementById('profile-panel')&&document.getElementById('profile-panel').getAnimations().map(x=>[x.playState,x.currentTime])]),1500)); }"))
        await b.close()
asyncio.run(main())
