import asyncio
from _t43h import async_playwright, EXE, open_ctx
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in (True,False):
            ctx,pg,errs=await open_ctx(p,b,mob)
            await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1800)
            print(await pg.evaluate("""()=>{ const d=e=>e?[e.tagName,e.className.toString().slice(0,110),getComputedStyle(e).overflow,e.dataset.testid||'']:null;
              const a=document.querySelector('[data-testid=settings-profile] .-mt-12 > :first-child'); const n=document.querySelector('[data-testid=mobile-nav-profile]')||document.querySelector('#mobile-nav [data-act=open-profile]'); const s=document.querySelector('[data-testid=sidebar-profile-button]');
              return {pf:[d(a),d(a&&a.firstElementChild)], nav:[d(n),d(n&&n.firstElementChild),d(n&&n.firstElementChild&&n.firstElementChild.firstElementChild)], side:[d(s&&s.firstElementChild)]}; }"""))
            await ctx.close()
        await b.close()
asyncio.run(main())
