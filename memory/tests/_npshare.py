import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
POS="""()=>{ const f=x=>x?(r=>[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])(x.getBoundingClientRect()):null;
  const sh=[...document.querySelectorAll('#np [data-testid=np-share-button]')].filter(e=>e.getClientRects().length), fv=[...document.querySelectorAll('#np [data-testid=now-playing-favdislike-button]')].filter(e=>e.getClientRects().length);
  return {share:sh.map(f), fav:fv.map(f), top:[...document.querySelectorAll('#np .np9-top button')].map(b=>b.dataset.testid), sameParent:sh[0]&&fv[0]?sh[0].parentElement===fv[0].parentElement:null, before:sh[0]&&fv[0]?sh[0].nextElementSibling===fv[0]:null}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for name,vp,mob in [('m',{'width':390,'height':844},True),('d',{'width':1440,'height':900},False)]:
            ctx=await b.new_context(viewport=vp, has_touch=mob, is_mobile=mob)
            await ctx.add_init_script(INIT)
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
            await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>{ state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
            print(name,'np',await pg.evaluate(POS))
            await pg.screenshot(path=f'/app/memory/tests/_share_{name}.jpg',quality=45)
            await pg.evaluate("()=>{ window.__sh=0; const o=shareTrack; shareTrack=function(){ window.__sh++; }; }")
            await pg.locator('#np [data-testid=np-share-button]').first.click(); await pg.wait_for_timeout(300)
            print(name,'share clicked ->',await pg.evaluate("()=>window.__sh"))
            await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(900)
            print(name,'lyrics',await pg.evaluate(POS))
            await pg.screenshot(path=f'/app/memory/tests/_share_{name}_ly.jpg',quality=45)
            print(name,'errors',errs); await ctx.close()
        await b.close()
asyncio.run(main())
