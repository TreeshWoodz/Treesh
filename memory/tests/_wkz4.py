import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch(); pg=await b.new_page()
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(7000)
        print(await pg.evaluate("()=>{ const st=[...document.querySelectorAll('style')].sort((a,b)=>b.textContent.length-a.textContent.length)[0].textContent; const i=st.indexOf('z-\\\\[210\\\\]'); const sh=[...document.styleSheets].map(s=>{ try{return s.cssRules.length}catch(e){return -1} }); return [st.length, i, i>=0?st.slice(i-50,i+80):'', sh]; }"))
        await b.close()
asyncio.run(main())
