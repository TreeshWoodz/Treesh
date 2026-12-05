import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[0],SONGS); state.npOpen=true; renderNP(); createPlaylist('Road trip',[]); createPlaylist('Gym',[SONGS[2].id]); }"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>openAddToPlaylist(curSong().id)"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>{ const s=document.querySelector('#npx .npx-scroll'); return [...s.children].map(c=>[c.className.slice(0,60), c.getBoundingClientRect().height|0, getComputedStyle(c).opacity, c.children.length, c.children[0]&&getComputedStyle(c.children[0]).opacity, c.children[0]&&c.children[0].getBoundingClientRect().height|0]); }"))
        await pg.screenshot(path='/app/memory/tests/_atpdbg.jpg',quality=40)
        await b.close()
asyncio.run(main())
