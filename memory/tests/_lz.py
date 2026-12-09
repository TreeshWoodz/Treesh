import asyncio, sys, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for nm,vp in [('d',{'viewport':{'width':1440,'height':900}}),('m',p.devices['iPhone 13'])]:
            ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
            await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(5000)
            print(nm,'boot done',await pg.evaluate("()=>[__LZ.done,__LZ.why||null,Object.keys(__LZ.txt).filter(k=>__LZ.txt[k]!=null)]"))
            for v in ['home','studios','icons','game','profile','settings','library']:
                try: await pg.evaluate("(v)=>navigate(v)",v); await pg.wait_for_timeout(900)
                except Exception as e: errs.append(v+':'+str(e)[:100])
            await pg.evaluate("()=>{ try{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); }catch(e){} }"); await pg.wait_for_timeout(1500)
            await pg.keyboard.press('Escape'); await pg.mouse.wheel(0,400); await pg.set_viewport_size({'width':900,'height':700}); await pg.wait_for_timeout(600)
            print(nm,'after browse',await pg.evaluate("()=>[__LZ.done,__LZ.why||null]"))
            print(nm,'errors',errs[:6]); await ctx.close()
        await b.close()
asyncio.run(main())
