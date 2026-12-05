import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
S="""()=>{ const out=[['win',Math.round(scrollY)]]; document.querySelectorAll('*').forEach(e=>{ if(e.scrollTop>0&&!e.closest('#np')) out.push([e.tagName+'.'+String(e.className).slice(0,40)+'#'+e.id, Math.round(e.scrollTop)]); }); return [state.view,out]; }"""
async def run(b,w,h,mob):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
    for v in ['library','instrum','artists','instrum','settings','instrum','game']:
        await pg.evaluate("()=>{ window.scrollTo(0,600); document.querySelectorAll('*').forEach(e=>{ if(e.scrollHeight>e.clientHeight+50&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)&&!e.closest('#np')) e.scrollTop=500; }); }")
        await pg.wait_for_timeout(200)
        await pg.evaluate("(v)=>navigate(v)",v); await pg.wait_for_timeout(250); a=await pg.evaluate(S)
        await pg.wait_for_timeout(1500); c=await pg.evaluate(S); print(w,v,'250ms',a[1][:4],'| 1.7s',c[1][:4])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True); await run(b,1440,900,False); await b.close()
asyncio.run(main())
