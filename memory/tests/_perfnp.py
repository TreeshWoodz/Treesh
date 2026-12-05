import asyncio, json, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
INIT="if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"
REC="""(ms)=>new Promise(res=>{ const t=[]; let last=performance.now(); const t0=last; function f(n){ t.push(n-last); last=n; if(n-t0<ms) requestAnimationFrame(f); else res(t); } requestAnimationFrame(f); })"""
async def measure(pg, action, label, ms=900):
    p=pg.evaluate(REC, ms)
    await pg.wait_for_timeout(30)
    await action()
    t=await p
    t=[round(x,1) for x in t[1:]]
    long=[x for x in t if x>34]
    print(label, 'frames',len(t),'max',max(t) if t else 0,'>34ms',len(long),'sum_long',round(sum(long)), t[:40])
async def main():
    rate=float(sys.argv[1]) if len(sys.argv)>1 else 4
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        for i in range(2):
            await measure(pg, lambda: pg.tap('[data-testid=mini-player-expand-button]'), f'open{i}')
            await pg.wait_for_timeout(1200)
            await measure(pg, lambda: pg.tap('[data-testid=now-playing-close-button]'), f'close{i}', 700)
            await pg.wait_for_timeout(1200)
        await b.close()
if __name__=="__main__": asyncio.run(main())
