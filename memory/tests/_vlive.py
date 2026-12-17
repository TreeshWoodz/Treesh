import asyncio, sys
from playwright.async_api import async_playwright
from modpow import EXE
URL=sys.argv[1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m: errs.append('C:'+m.text[:160]) if m.type=='error' else None)
    await pg.goto(URL); await pg.wait_for_timeout(6000)
    print(await pg.evaluate("[location.href, typeof openImageStudioFree, typeof vsOpen, document.querySelectorAll('[data-testid]').length]"))
    await pg.screenshot(path='/tmp/vl1.jpg',type='jpeg',quality=30)
    print(await pg.evaluate("[...document.querySelectorAll('[data-testid]')].filter(e=>e.offsetWidth).map(e=>e.dataset.testid).filter(t=>/vs-|is-mode|tpl|launch/.test(t)).slice(0,20)"))
    await pg.locator('[data-testid=is-mode-video]').click(); await pg.wait_for_timeout(1500); await pg.locator('[data-testid=vs-launch-tpl-reel]').click(); await pg.wait_for_timeout(4000)
    await pg.screenshot(path='/tmp/vl2.jpg',type='jpeg',quality=30)
    print('after tpl', await pg.evaluate("(()=>{try{return [_vs.p.media.length,_vs.p.tracks.map(t=>(t.clips||[]).length)]}catch(e){return String(e)}})()"))
    async with pg.expect_file_chooser() as fc:
        await pg.get_by_text('Import media').first.click()
    ch=await fc.value; await ch.set_files('/tmp/clip.webm'); await pg.wait_for_timeout(6000)
    print('after import', await pg.evaluate("(()=>{try{return [_vs.p.media.length,_vs.p.tracks.map(t=>(t.clips||[]).length), document.querySelectorAll('.vs-clip').length]}catch(e){return String(e)}})()"))
    await pg.screenshot(path='/tmp/vl3.jpg',type='jpeg',quality=30)
    print(errs[:8]); await b.close()
asyncio.run(main())
