import asyncio
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(**p.devices['iPhone 13'])
        await ctx.add_init_script("localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));")
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(8000)
        await pg.evaluate("()=>{ document.querySelectorAll('#toast > *').forEach(e=>e.remove()); clearNavNotify(); }"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>toast('Saved to Liked','Talk About Me \u00b7 Marq C')"); await pg.wait_for_timeout(60)
        frames=[]
        for t in [0,120,220,320,450,620,900]:
            await pg.evaluate("(t)=>{ const h=document.querySelector('header .topbar-surface'); h.getAnimations({subtree:true}).forEach(a=>{ a.pause(); a.currentTime=t; }); }", t)
            await pg.wait_for_timeout(60)
            f=f'_nba_{t}.png'; await pg.screenshot(path=f, clip={'x':0,'y':0,'width':390,'height':150}); frames.append(f)
        await b.close()
    from PIL import Image
    ims=[Image.open(f) for f in frames]; w,h=ims[0].size
    out=Image.new('RGB',(w,h*len(ims)))
    for i,im in enumerate(ims): out.paste(im,(0,i*h))
    out=out.resize((w//2*1,h*len(ims)//2)); out.save('_nba_strip.jpg',quality=70)
asyncio.run(main())
