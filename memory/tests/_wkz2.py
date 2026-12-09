import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await (p.webkit.launch() if sys.argv[1]=='wk' else p.chromium.launch(executable_path=__import__('modpow').EXE))
        ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>document.querySelector('[data-testid=studios-open-lyric]').click()"); await pg.wait_for_timeout(2000)
        print(await pg.evaluate("""()=>{ const el=document.querySelector('.pm-bd'); const out=[]; const walk=(rules,media)=>{ for(const r of rules){ if(r.cssRules&&!r.selectorText){ walk(r.cssRules,(r.conditionText||r.media&&r.media.mediaText||'')); continue; } if(r.selectorText&&r.style&&r.style.zIndex){ try{ if(el.matches(r.selectorText)) out.push(r.selectorText.slice(0,90)+' => '+r.style.zIndex+(r.style.getPropertyPriority('z-index')?'!':'')+' @'+media); }catch(e){} } } }; for(const s of document.styleSheets){ try{ walk(s.cssRules,''); }catch(e){} } return [getComputedStyle(el).zIndex, out]; }"""))
        await b.close()
asyncio.run(main())
