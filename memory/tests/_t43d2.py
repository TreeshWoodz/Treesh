# T1 iteration 43: desktop - Escape on prompt/find-lyrics, notif drawer, PhotoCap video templates
import asyncio, json
from _t43h import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,False)
        for js in ["()=>openPrompt('Rename','abc',()=>{})","()=>openFindLyrics(SONGS[0].id)"]:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(400); await pg.evaluate(js); await pg.wait_for_timeout(800)
            ae=await pg.evaluate("()=>document.activeElement&&document.activeElement.tagName")
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); c1=not await is_open(pg)
            if not c1:
                await pg.evaluate("()=>document.activeElement&&document.activeElement.blur()"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
            print(js[:30],'focus',ae,'esc closes',c1,'esc after blur closes',not await is_open(pg))
        await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>openImageStudioFree()"); await pg.wait_for_timeout(900)
        await pg.locator('[data-testid=is-mode-video]').click(); await pg.wait_for_timeout(700)
        print('tpl cards',await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=vs-launch-tpl-]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.testid)"), 'margins',await pg.evaluate("()=>[...document.querySelectorAll('.isa-pane .isa-sec')].map(e=>getComputedStyle(e).marginTop)"))
        await pg.screenshot(path='/tmp/t43d2_pcvideo.jpg',quality=40,type='jpeg')
        print(errs[:5])
asyncio.run(main())
