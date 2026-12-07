import asyncio, re
exec(open('_tc.py').read().split('res=[]')[0])
res=[]
def ck(n,c): res.append(c); print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1280,'height':800}); await ctx.add_init_script(STUB+";window.__castQueue=true;"); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
        await pg.evaluate("()=>{ const l=SONGS.filter(s=>s.audioUrl).slice(0,5); window.__L=l; playSong(l[0],l); }"); await pg.wait_for_timeout(2000)
        await pg.evaluate("()=>tcCastConnect()"); await pg.wait_for_timeout(800)
        log=await pg.evaluate("()=>__castLog"); print(log)
        ck('queue sent with up next', any(x.startswith('queue:5') for x in log))
        await pg.evaluate("()=>__castAdvance()"); await pg.wait_for_timeout(600)
        ck('treesh follows receiver to next song', await pg.evaluate("()=>state.index===1 && curSong().id===__L[1].id"))
        ck('no reload/seek on follow', await pg.evaluate("()=>!__castLog.some(x=>x.startsWith('seek'))&&__castLog.filter(x=>x.startsWith('queue')).length===1"))
        await pg.evaluate("()=>nextTrack(true)"); await pg.wait_for_timeout(500)
        ck('skip sends new queue', await pg.evaluate("()=>__castLog.filter(x=>x.startsWith('queue')).length===2"))
        ck('no errors', not errs); print(errs[:2]); await b.close()
    print('RESULT %d pass %d fail'%(res.count(True),res.count(False)))
asyncio.run(main())
