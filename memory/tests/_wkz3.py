import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch(); ctx=await b.new_context(**p.devices['iPhone 13']); pg=await ctx.new_page(); L=[]
        pg.on('pageerror',lambda e:L.append(str(e)[:200])); pg.on('console',lambda m:L.append(m.type+':'+m.text[:200]) if m.type=='error' else None)
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000); await pg.evaluate("()=>{try{closeModal()}catch(e){}}")
        async def t(lbl):
            await pg.evaluate("()=>{ const d=document.createElement('div'); d.id='zt'; d.className='fixed z-[210] top-[13px]'; document.body.appendChild(d); }"); await pg.wait_for_timeout(800)
            print(lbl, await pg.evaluate("()=>{ const d=document.getElementById('zt'); const z=getComputedStyle(d).zIndex; d.remove(); return z; }"))
        await t('before')
        await pg.evaluate("()=>openSongMenu(SONGS[0].id)"); await pg.wait_for_timeout(1500)
        print('songmenu', await pg.evaluate("()=>{ const e=document.querySelector('.pm-bd'); return [e&&getComputedStyle(e).zIndex, e&&e.className.slice(0,60)]; }"))
        await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{ $('#modal').innerHTML=modalWrap('<p>x</p>','zz-test','sm'); }"); await pg.wait_for_timeout(1500)
        print('plain', await pg.evaluate("()=>{ const e=document.querySelector('.pm-bd'); return [e&&getComputedStyle(e).zIndex, e&&e.className.slice(0,60)]; }"))
        await pg.evaluate("()=>closeModal()"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>__lzNeed('photocap')"); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{ const d=document.createElement('div'); d.className='z-[212]'; document.body.appendChild(d); }")
        await t('after chunk')
        print(L[:5]); await b.close()
asyncio.run(main())
