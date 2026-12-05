import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1280,'height':680}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        r=await pg.evaluate("""()=>{ const bs=[...document.querySelectorAll('[data-testid="sidebar-profile-button"], aside [data-act="open-profile"]')]; return bs.map(b=>{ const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [b.dataset.testid,b.textContent.trim().slice(0,40),[r.left|0,r.top|0,r.width|0,r.height|0], e&&(e.tagName+'.'+String(e.className).slice(0,60)), b.contains(e), getComputedStyle(b).pointerEvents]; }); }""")
        print(r)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); }"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""()=>{ const b=document.querySelector('[data-testid="sidebar-profile-button"]'); const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [e&&(e.tagName+'.'+String(e.className).slice(0,80)+'#'+e.id), b.contains(e)]; }"""); print('with player',r)
        try:
            await pg.locator('aside [data-act="open-profile"]').first.click(timeout=4000); await pg.wait_for_timeout(800)
            print('opened',await pg.evaluate("()=>!!state.profileOpen"))
            for step in ['close','max']:
                if step=='close': await pg.locator('#profile-panel .pf-close').first.click(); await pg.wait_for_timeout(900)
                else:
                    await pg.locator('aside [data-act="open-profile"]').first.click(timeout=4000); await pg.wait_for_timeout(900); await pg.locator('#profile-panel .pfx-max').first.click(); await pg.wait_for_timeout(900); await pg.locator('#profile-panel .pf-close').first.click(); await pg.wait_for_timeout(900)
                r=await pg.evaluate("""()=>{ const b=document.querySelector('[data-testid="sidebar-profile-button"]'); const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [state.profileOpen, e&&(e.tagName+'.'+String(e.className).slice(0,80)+'#'+e.id), b.contains(e), !!document.getElementById('profile-panel')]; }"""); print(step,r)
                await pg.locator('aside [data-act="open-profile"]').first.click(timeout=4000); await pg.wait_for_timeout(900)
                print(step,'reopen',await pg.evaluate("()=>[!!state.profileOpen, !!document.getElementById('profile-panel'), document.getElementById('profile-panel')&&getComputedStyle(document.getElementById('profile-panel')).opacity]"))
        except Exception as e: print('click err',str(e)[:600])
        print(errs)
        await b.close()
asyncio.run(main())
