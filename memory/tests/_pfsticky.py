import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
M="""(sel)=>{ const t=document.querySelector(sel.tabs), sc=document.querySelector(sel.sc); if(!t||!sc) return null; const top=[...document.querySelectorAll(sel.bar)].filter(e=>e.getClientRects().length)[0]; const T=t.getBoundingClientRect(), S=sc.getBoundingClientRect(), B=top?top.getBoundingClientRect():null;
 const inner=t.firstElementChild?t.firstElementChild.getBoundingClientRect():T; return {scTop:Math.round(S.top), tabsTop:Math.round(T.top), tabsInnerTop:Math.round(inner.top), tabsH:Math.round(T.height), pad:getComputedStyle(t).paddingTop, stickyTop:getComputedStyle(t).top, barBottom:B?Math.round(B.bottom):null, barCls:top?String(top.className).slice(0,40):null, scroll:sc.scrollTop}; }"""
async def run(b,w,h,mob,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{ SONGS.slice(0,30).forEach(s=>state.favorites&&state.favorites.add&&state.favorites.add(s.id)); openProfile('favorites'); }"); await pg.wait_for_timeout(1500)
    sel={'tabs':'#profile-panel .pf-tabs-sticky','sc':'#profile-scroll','bar':'#profile-panel .pf-close, #profile-panel [data-testid="profile-close"], #profile-panel .pf-top'}
    print(tag,'own top',await pg.evaluate(M,sel))
    await pg.evaluate("()=>{ const s=document.getElementById('profile-scroll'); s.scrollTop=900; }"); await pg.wait_for_timeout(600)
    print(tag,'own scrolled',await pg.evaluate(M,sel)); await pg.screenshot(path=f'/app/memory/tests/_pf_{tag}.jpg',quality=40)
    await pg.evaluate("()=>closeProfile&&closeProfile()"); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{ _sxV={u:'demo',d:{profile:{username:'demo',display_name:'Demo User'},snapshot:sxSnapshot()},tab:'listening',busy:false}; try{ _sxV.d=Object.assign({},sxSnapshot(),{username:'demo',display_name:'Demo User'}); }catch(e){} sxRender(); }"); await pg.wait_for_timeout(1500)
    sel2={'tabs':'#sx-root .sx-tabs','sc':'#sx-root .sx-scroll','bar':'#sx-root .sx-top'}
    print(tag,'user top',await pg.evaluate(M,sel2))
    await pg.evaluate("()=>{ const s=document.querySelector('#sx-root .sx-scroll'); if(s) s.scrollTop=900; }"); await pg.wait_for_timeout(600)
    print(tag,'user scrolled',await pg.evaluate(M,sel2)); await pg.screenshot(path=f'/app/memory/tests/_sx_{tag}.jpg',quality=40)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True,'m'); await run(b,1440,900,False,'d'); await b.close()
asyncio.run(main())
