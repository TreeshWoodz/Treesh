import asyncio
from _t43h import async_playwright, EXE, open_ctx
res=[]
def ck(n,c): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx,pg,errs=await open_ctx(p,b,True)
        await pg.evaluate("()=>{ localStorage.setItem('treesh_replay_preview','force'); rpOpen(); }"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>rpGo(RP.L.length-1,1)"); await pg.wait_for_timeout(1500)
        ck('gift slide shown', await pg.locator('[data-testid=replay-slide-gift]').count()>0)
        ck('awarded', await pg.evaluate("()=>rpwHas()"))
        await pg.screenshot(path='shots/rpw1.jpg',quality=40,type='jpeg')
        await pg.locator('[data-testid=replay-decor-pf]').click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-testid=replay-decor-nav]').click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-testid=replay-use-banner]').click(); await pg.wait_for_timeout(800)
        ck('banner applied', await pg.evaluate("()=>/^data:image/.test(state.profileBanner||'')"))
        await pg.evaluate("()=>rpClose()"); await pg.wait_for_timeout(800)
        ck('nav decor', await pg.locator('#mobile-nav .rpd').count()>0)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1800)
        ck('profile decor', await pg.locator('#profile-panel .rpd').count()>0)
        ck('badge earned', await pg.evaluate("()=>PF_BADGES.find(b=>b.id==='replay'+rpYear()).ok(pfStats())"))
        ck('published', await pg.evaluate("()=>!!sxSnapshot().rpd"))
        await pg.screenshot(path='shots/rpw2.jpg',quality=40,type='jpeg')
        ck('no errors '+str(errs[:3]), not [e for e in errs if 'PAGEERR' in e])
        print('RESULT', sum(res),'pass', len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
