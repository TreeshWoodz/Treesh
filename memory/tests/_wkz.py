import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch(); pg=await b.new_page(); L=[]
        pg.on('console',lambda m:L.append(m.type+':'+m.text[:150])); pg.on('requestfailed',lambda r:L.append('FAIL '+r.url[:80]+' '+str(r.failure)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(6000)
        print(await pg.evaluate("()=>[typeof tailwind, document.querySelectorAll('style').length, [...document.querySelectorAll('style')].map(s=>s.textContent.length).sort((a,b)=>b-a).slice(0,4), getComputedStyle(document.querySelector('#mobile-nav')).position]"))
        print(L[:10]); await b.close()
asyncio.run(main())
