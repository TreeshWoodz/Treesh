import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
GEO="""()=>{ const f=x=>x?(r=>[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])(x.getBoundingClientRect()):null; const r=document.querySelector('#np .np9');
  return {root:f(r), side:f(r.querySelector('.np-side')), cover:f(r.querySelector('.np-side button > div')), region:f(document.getElementById('np-lyric-region')), lyr:f(document.getElementById('np-lyrics')), foot:f(r.querySelector('.np9-lyr-foot')), top:f(r.querySelector('.np9-top')), tools:f(document.getElementById('np-lyric-tools')), act:f(r.querySelector('#np-lyrics .is-active, #np-lyrics [data-active="1"]'))}; }"""
async def main():
    tag=sys.argv[1] if len(sys.argv)>1 else 'a'
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for vp in [(1440,900),(1280,720),(1920,1080),(1024,768)]:
            ctx=await b.new_context(viewport={'width':vp[0],'height':vp[1]}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(3500)
            sid=await pg.evaluate("()=>{ const s=SONGS.find(x=>x.lyrics&&x.lyrics.length>12&&x.lyrics.some(l=>l.t!=null||l.time!=null))||SONGS.find(x=>x.lyrics&&x.lyrics.length>12); playSong(s,SONGS); state.npOpen=true; renderNP(); return s&&s.id; }")
            await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>{ state.showLyrics=true; renderNP(); }"); await pg.wait_for_timeout(1800)
            print(vp, sid, json.dumps(await pg.evaluate(GEO)), errs[:2])
            await pg.screenshot(path=f'/app/memory/tests/_dly_{tag}_{vp[0]}.jpg',quality=45)
            await pg.evaluate("()=>document.querySelector('#np [data-act=dly-mode]').click()"); await pg.wait_for_timeout(1200)
            print(vp,'focus', json.dumps(await pg.evaluate(GEO)), await pg.evaluate("()=>[document.querySelector('#np .np9').className.match(/dly\\S*/g), !!document.querySelector('#np [data-act=dly-mode] svg')]"))
            await pg.screenshot(path=f'/app/memory/tests/_dly_{tag}_{vp[0]}_f.jpg',quality=45)
            await pg.evaluate("()=>document.querySelector('#np [data-act=dly-mode]').click()"); await pg.wait_for_timeout(600)
            await ctx.close()
        await b.close()
asyncio.run(main())
