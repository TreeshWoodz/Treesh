import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>closeProfile()"); await pg.wait_for_timeout(600)
        print(await pg.evaluate("()=>[state.profileOpen, !!_sxV, !!document.getElementById('sx-root')]"))
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("()=>[!!_sxV, _sxV&&_sxV.full]"))
        await pg.evaluate("()=>{ sxClose(); }"); await pg.wait_for_timeout(600)
        btn=pg.locator('[data-testid=sidebar-profile-button]').first
        await btn.click(); await pg.wait_for_timeout(150)
        print(await pg.evaluate("()=>[state.profileOpen]"))
        bb=await btn.bounding_box(); print(bb, await pg.evaluate("(p)=>{const e=document.elementFromPoint(p[0],p[1]); return e&&e.outerHTML.slice(0,150)}",[bb['x']+bb['width']/2,bb['y']+bb['height']/2]))
        await btn.click(); await pg.wait_for_timeout(700)
        print(await pg.evaluate("()=>[state.profileOpen, !!document.getElementById('pft-root')]"))
        await b.close()
asyncio.run(main())
