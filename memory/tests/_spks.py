import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    await ctx.add_init_script(INIT); pg=await ctx.new_page(); await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{ openProfile(); setTimeout(()=>spEdOpen('themes'),400); }"); await pg.wait_for_timeout(2200)
    await pg.evaluate("()=>{const s=document.getElementById('profile-scroll'); const x=document.createElement('div'); x.style.height='2000px'; s.appendChild(x); s.scrollTop=900;}"); await pg.wait_for_timeout(800)
    print(await pg.evaluate("()=>{ const s=document.getElementById('profile-scroll'), t=s.querySelector(':scope > .pfp-tabs'), bar=document.getElementById('pfb'); const c=getComputedStyle(s); return {tab:t&&Math.round(t.getBoundingClientRect().top), top:t&&getComputedStyle(t).top, bar:bar&&Math.round(bar.getBoundingClientRect().bottom), sc:Math.round(s.getBoundingClientRect().top), pad:c.paddingTop, v:s.style.getPropertyValue('--pft-top'), pos:t&&getComputedStyle(t).position, css:t&&t.style.cssText, par:t&&t.parentElement.id, pan:document.getElementById('profile-panel')?1:0, sh:s.scrollHeight, ch:s.clientHeight, st:s.scrollTop}; }"))
    await pg.screenshot(path='/tmp/spks.png'); await b.close()
asyncio.run(main())
