import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto('http://localhost:3000/', wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
        r=await pg.evaluate("""()=>({arts:ARTISTS.map(a=>a.id+':'+a.name), songs:SONGS.map(s=>[s.title.slice(0,22),s.artist,(s.artistIds||[]).join(','),s.featuring||'',s.writtenBy||'',s.mixer||'',s.producer||'',s.genre,s.mood||'',s.explicit?1:0].join(' | ')), asi: typeof ARTIST_SONG_IDS!=='undefined'?Object.keys(ARTIST_SONG_IDS).length:-1})""")
        print('\n'.join(r['arts'])); print(r['asi']); print('\n'.join(r['songs']))
        await b.close()
asyncio.run(main())
