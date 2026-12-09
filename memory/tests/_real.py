import asyncio, sys
from playwright.async_api import async_playwright
from modpow import EXE
URL=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for mob in [True,False]:
            ctx=await b.new_context(**(p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}})); await ctx.route('**/chunks/**',lambda r:r.abort()); pg=await ctx.new_page(); errs=[]
            pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300])); pg.on('console',lambda m:errs.append('C '+m.text[:300]) if m.type in('error','warning') else None)
            await pg.goto(URL); await pg.wait_for_timeout(7000)
            try: await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
            except Exception as e: print(e)
            await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1500)
            for c in ['studios-open-image','studios-open-instrum']:
                await pg.locator(f'[data-testid={c}] >> visible=true').first.click(); await pg.wait_for_timeout(2000)
                print(mob,c,await pg.evaluate("()=>[JSON.stringify(__LZ.done), [...document.querySelectorAll('.pm-bd')].map(e=>e.dataset.testid).join(',')]"))
                if c=='studios-open-image':
                    await pg.locator('[data-testid=is-mode-photo] >> visible=true').first.click(); await pg.wait_for_timeout(300)
                    btn=pg.locator('#modal button:has-text("Create canvas") >> visible=true').first
                    if await btn.count(): await btn.click(); await pg.wait_for_timeout(1500); print('  editor', await pg.evaluate("()=>!!document.querySelector('#ps-frame, #ps-root, [data-testid=ps-root]')"))
                    await pg.evaluate("()=>{try{closeModal2()}catch(e){} try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(600)
                    await pg.evaluate("()=>{ openImageStudioFree(); }"); await pg.wait_for_timeout(800); await pg.locator('[data-testid=is-mode-video] >> visible=true').first.click(); await pg.wait_for_timeout(300)
                    await pg.locator('[data-testid=vs-new-project] >> visible=true').first.click(); await pg.wait_for_timeout(1200); print('  video', await pg.evaluate("()=>!!document.getElementById('vs-root')"))
                    await pg.evaluate("()=>{ try{vsClose()}catch(e){} try{closeModal()}catch(e){} }"); await pg.wait_for_timeout(600)
                else:
                    b2=await pg.evaluate("()=>[...document.querySelectorAll('#modal button')].filter(b=>b.getClientRects().length).map(b=>b.dataset.testid||b.textContent.trim().slice(0,20))"); print('  ix btns',b2[:8])
                    await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.evaluate("()=>navigate('instrum')"); await pg.wait_for_timeout(1500)
                    print('  instrum view', await pg.evaluate("()=>[state.view, document.getElementById('view').innerText.length]"))
            print('ERRS',errs[:8]); await ctx.close()
        await b.close()
asyncio.run(main())
