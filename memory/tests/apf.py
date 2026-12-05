import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print(('PASS' if c else 'FAIL'),n,i)
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    ids=await pg.evaluate("()=>ARTISTS.filter(a=>artistSongs(a.id).length).slice(0,2).map(a=>a.id)")
    await pg.evaluate(f"()=>navigate('artist','{ids[0]}')"); await pg.wait_for_timeout(1500)
    ck(f'{tag} favorite + dislike buttons on artist page',await pg.locator('[data-testid="artist-favorite-button"]').count()==1 and await pg.locator('[data-testid="artist-dislike-button"]').count()==1)
    await pg.screenshot(path=f'/app/memory/tests/_apf_{tag}.jpg',quality=45)
    await pg.locator('[data-testid="artist-favorite-button"]').click(); await pg.wait_for_timeout(400)
    ck(f'{tag} favorited',await pg.evaluate(f"()=>state.apf['a:{ids[0]}']===1&&document.querySelector('[data-testid=artist-favorite-button]').classList.contains('on-fav')"))
    ck(f'{tag} their songs show first',await pg.evaluate(f"()=>{{ const l=vis(SONGS); return (l[0].artistIds||[]).includes('{ids[0]}'); }}"))
    await pg.evaluate(f"()=>navigate('artist','{ids[1]}')"); await pg.wait_for_timeout(1200)
    await pg.locator('[data-testid="artist-dislike-button"]').click(); await pg.wait_for_timeout(400)
    ck(f'{tag} disliked show last',await pg.evaluate(f"()=>{{ const l=vis(SONGS); return (l[l.length-1].artistIds||[]).includes('{ids[1]}')&&!(l[0].artistIds||[]).includes('{ids[1]}'); }}"))
    await pg.evaluate("()=>{ state.profileTab='favorites'; openProfile('favorites'); }"); await pg.wait_for_timeout(1300)
    ck(f'{tag} favorites tab lists the artist',await pg.locator('[data-testid="profile-favorite-artists"] .apf-it').count()==1)
    await pg.evaluate("()=>{ state.profileTab='disliked'; renderProfileBody(); }"); await pg.wait_for_timeout(500)
    ck(f'{tag} dislikes tab lists the artist',await pg.locator('[data-testid="profile-disliked-artists"] .apf-it').count()==1)
    await pg.locator(f'[data-testid="apf-remove-{ids[1]}"]').click(); await pg.wait_for_timeout(500)
    ck(f'{tag} remove from profile',await pg.evaluate(f"()=>!state.apf['a:{ids[1]}']&&!document.querySelector('[data-testid=profile-disliked-artists]')"))
    if mob:
        ck('m bottom bar faded except avatar',await pg.evaluate("()=>{ const a=document.querySelector('#mobile-nav [data-testid=nav-mobile-library]'), p=document.querySelector('#mobile-nav [data-testid=nav-mobile-profile]'); return +getComputedStyle(a).opacity<.5&&+getComputedStyle(p).opacity>.9; }"))
    await pg.evaluate("()=>{ pfxOwnMax(true,'activity'); }"); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'/app/memory/tests/_act2_{tag}.jpg',quality=45)
    ck(f'{tag} no errors',not errs,errs[:3])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d')
        await b.close()
    print('RESULT',sum(1 for r in R if r[1]),'pass',sum(1 for r in R if not r[1]),'fail')
asyncio.run(main())
