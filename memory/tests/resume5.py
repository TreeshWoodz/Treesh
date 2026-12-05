import asyncio, json, time
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
async def run(b, ago_ms, sid):
    ctx=await b.new_context(viewport={'width':1400,'height':850})
    now=int(time.time()*1000)
    await ctx.add_init_script(f"""if(!sessionStorage.getItem('seeded')){{ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({{nickname:'Tess',birthday:'1990-01-01'}})); localStorage.setItem('treesh_resume',JSON.stringify({{id:'{sid}',t:42.5,q:[],b:null,at:{now-ago_ms}}})); localStorage.setItem('treesh_resume_closed',String({now-ago_ms})); }}""")
    pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6500)
    r=await pg.evaluate("()=>[curSong()&&curSong().id, Math.round(state.currentTime||0), Math.round(audio.currentTime||0)]")
    await ctx.close(); return sid, r
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        c0=await b.new_context(); g=await c0.new_page(); await g.goto('http://localhost:3000/'); await g.wait_for_timeout(3500); S=await g.evaluate("()=>SONGS[3].id"); await c0.close()
        sid,r=await run(b, 2*60*1000, S)
        chk('closed 2 min ago: same song comes back where it stopped', r[0]==sid and r[1]>=40, r)
        sid,r=await run(b, 6*60*1000, S)
        chk('closed 6 min ago: same song comes back from the beginning', r[0]==sid and r[1]<=1 and r[2]<=1, r)
        await b.close()
    print('RESULT', ok, 'pass', bad, 'fail')
asyncio.run(main())
