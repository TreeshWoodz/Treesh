import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
from PIL import Image
FREEZE="""async(o)=>{ const sel=o.sel; await new Promise(res=>{ const f=()=>{ const r=document.querySelector('#np .np9'); if(r&&/transform 0\\.(48|6)s/.test(r.style.transition)) requestAnimationFrame(()=>res()); else requestAnimationFrame(f); }; f(); });
  const an=document.getAnimations().filter(a=>a instanceof CSSTransition); an.forEach(a=>a.pause()); window.__an=an; return an.length; }"""
SEEK="(ms)=>{ window.__an.forEach(a=>{ try{ a.currentTime=ms; }catch(e){} }); return 1; }"
async def run(theme, out):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        if theme=='light': await pg.evaluate("()=>{ state.theme='light'; applyTheme(); renderView(); }")
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        ims=[]
        fr=pg.evaluate(FREEZE,{'sel':1}); await pg.evaluate("()=>document.querySelector('[data-testid=mini-player-expand-button]').click()"); n=await fr; print('open anims',n)
        for t in [60,150,260,420]:
            await pg.evaluate(SEEK,t); await pg.wait_for_timeout(120); f=f'/app/memory/tests/_sh_{theme}_o{t}.jpg'; await pg.screenshot(path=f,quality=40); ims.append(f)
        await pg.evaluate("()=>window.__an.forEach(a=>a.play())"); await pg.wait_for_timeout(1500)
        fr=pg.evaluate(FREEZE,{'sel':1}); await pg.evaluate("()=>document.querySelector('[data-testid=now-playing-close-button]').click()"); n=await fr; print('close anims',n)
        for t in [80,170,270,400]:
            await pg.evaluate(SEEK,t); await pg.wait_for_timeout(120); f=f'/app/memory/tests/_sh_{theme}_c{t}.jpg'; await pg.screenshot(path=f,quality=40); ims.append(f)
        await b.close()
    I=[Image.open(f) for f in ims]; w,h=I[0].size; s=Image.new('RGB',(w*4,h*2))
    for i,im in enumerate(I): s.paste(im,((i%4)*w,(i//4)*h))
    s.resize((w*2,h)).save(out,quality=70)
asyncio.run(run(sys.argv[1], f'/app/memory/tests/_sh_{sys.argv[1]}.jpg'))
