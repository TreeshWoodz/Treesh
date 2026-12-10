import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500); await pg.screenshot(path='shots/pfd1.jpg',quality=40,type='jpeg')
        print(await pg.evaluate("()=>{ const sb=document.querySelector('aside, .gl-side, #sidebar'); const pp=document.getElementById('profile-panel'); return [sb&&getComputedStyle(sb).opacity, sb&&(sb.id||sb.className).slice(0,60), pp&&pp.getBoundingClientRect().toJSON(), pp&&pp.className.slice(0,120)] }"))
        await pg.evaluate("()=>{ closeProfile&&closeProfile(); sxOpenProfile('chelly'); }"); await pg.wait_for_timeout(2500); await pg.screenshot(path='shots/pfd2.jpg',quality=40,type='jpeg')
        print(errs[:5]); await b.close()
asyncio.run(main())
