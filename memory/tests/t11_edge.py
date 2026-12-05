# iteration_37: edge checks - wake mid TV glide, TV at other desktop sizes, phone playlist detail horizontal overflow
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
P="()=>{ const a=document.querySelector('#np .np9-art').getBoundingClientRect(), r=document.querySelector('#np .np9').getBoundingClientRect(); return [(document.documentElement.className.match(/npi-[\\w-]+/g)||[]).join(','), [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)], [Math.round(a.left),Math.round(a.top),Math.round(a.width)]]; }"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        for w,h in ((1440,900),(1920,1080),(1100,800),(1024,768)):
            ctx=await b.new_context(viewport={'width':w,'height':h}); await ctx.add_init_script(INIT+" localStorage.setItem('treesh_np_idle','true');"); pg=await ctx.new_page()
            await pg.goto(URL); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); state.npOpen=true; renderNP(); }"); await pg.mouse.move(10,10); await pg.wait_for_timeout(1500)
            base=await pg.evaluate(P)
            await pg.mouse.move(12,12); await pg.wait_for_timeout(6700)
            mid=await pg.evaluate(P); await pg.mouse.move(400,400); await pg.wait_for_timeout(3500)
            aft=await pg.evaluate(P)
            print(w,'base',base,'mid',mid,'after-wake',aft, 'RESTORED' if aft[1:]==base[1:] else 'NOT RESTORED')
            await pg.mouse.move(402,402); await pg.wait_for_timeout(9500)
            tv=await pg.evaluate(P); print(w,'tv',tv, 'card centred x', tv[1][0]+tv[1][2]/2-w/2, 'ratio', round(tv[1][2]/tv[1][3],3))
            await pg.screenshot(path=f'/app/memory/tests/_t11_tv_{w}.jpg',quality=40)
            await ctx.close()
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); await ctx.add_init_script(INIT); pg=await ctx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{ const ids=SONGS.map(s=>s.id); state.playlists=[{id:'p1',name:'Late night drive with a really long playlist name',songIds:ids.slice(0,6)}]; navigate('playlist','p1'); }"); await pg.wait_for_timeout(1500)
        print('phone detail overflow', await pg.evaluate("()=>[document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth, scrollX]"))
        await b.close()
asyncio.run(main())
