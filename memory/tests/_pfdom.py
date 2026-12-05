import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("""()=>{ const out=[]; const walk=(e,d)=>{ if(d>6) return; for(const c of e.children){ if(['svg','I','IMG','PATH'].includes(c.tagName)) continue; out.push('  '.repeat(d)+c.tagName.toLowerCase()+(c.id?'#'+c.id:'')+'.'+String(c.className).split(' ').filter(x=>!/^(flex|items|gap|text|font|px|py|p-|mt|mb|rounded|border|bg-|w-|h-|min|max|relative|absolute|inset|overflow|z-|shrink|justify|leading|tracking|uppercase|clamp|object|pointer|transition|hover|sm:|lg:|md:|grid|place|space|backdrop|shadow|opacity|top|left|right|bottom|block|hidden|inline)/.test(x)).slice(0,4).join('.')+(c.dataset.testid?' ['+c.dataset.testid+']':'')); walk(c,d+1); } }; walk(document.getElementById('profile'),0); return out.slice(0,120).join('\\n'); }"""))
    await b.close()
asyncio.run(main())
