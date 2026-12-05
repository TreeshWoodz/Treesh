import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
S="""()=>{ const out=[['win',Math.round(scrollY)]]; document.querySelectorAll('*').forEach(e=>{ if(e.scrollTop>0&&!e.closest('#np')) out.push([e.tagName+'.'+String(e.className).slice(0,30), Math.round(e.scrollTop)]); }); return out; }"""
async def run(b,w,h,mob):
    ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page()
    await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
    navs=await pg.evaluate("()=>[...document.querySelectorAll('[data-act=nav]')].filter(e=>e.getClientRects().length).map(e=>[e.tagName,e.dataset.testid,e.dataset.act,e.dataset.view])")
    print('navs',navs[:6])
    await pg.evaluate("()=>navigate('studios')"); await pg.wait_for_timeout(1200)
    cards=await pg.evaluate("()=>[...document.querySelectorAll('#view [data-act]')].filter(e=>e.getClientRects().length&&/instrum/i.test(e.outerHTML.slice(0,300))).map(e=>[e.dataset.act,e.dataset.testid,e.getBoundingClientRect().top|0]).slice(0,5)")
    print('cards',cards)
    sel=f'[data-testid="{cards[0][1]}"]' if cards[0][1] else None
    await pg.evaluate("()=>window.scrollTo(0,document.documentElement.scrollHeight)"); await pg.wait_for_timeout(400); print(w,'studios scrolled',await pg.evaluate(S))
    await pg.locator(sel).first.click(); await pg.wait_for_timeout(300); print(w,'instrum 300ms',await pg.evaluate("()=>state.view"),await pg.evaluate(S)); await pg.wait_for_timeout(1500); print(w,'instrum later',await pg.evaluate(S))
    for k in range(2):
        await pg.evaluate("()=>{ closeModal&&closeModal(); navigate('studios'); }"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>window.scrollTo(0,document.documentElement.scrollHeight)"); await pg.wait_for_timeout(300)
        await pg.locator(sel).first.click(); await pg.wait_for_timeout(900)
        t=await pg.evaluate("()=>[...document.querySelectorAll('[data-ixl]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.testid)")
        print('launch',t[:5])
        await pg.evaluate("""()=>{ window._sl=[]; const st=()=>(new Error()).stack.split('\\n').slice(2,6).map(x=>x.trim().slice(3,70)).join(' < ');
          const wrap=(o,n)=>{ const f=o[n]; o[n]=function(){ window._sl.push(n+' '+JSON.stringify([...arguments]).slice(0,60)+' @ '+st()); return f.apply(this,arguments); }; };
          wrap(window,'scrollTo'); wrap(window,'scroll'); wrap(window,'scrollBy'); wrap(Element.prototype,'scrollIntoView'); wrap(HTMLElement.prototype,'focus'); wrap(Element.prototype,'scrollTo');
          window.addEventListener('scroll',()=>window._sl.push('SCROLL '+Math.round(scrollY)),true); }""")
        await pg.locator('[data-testid="ix-launch-new"],[data-testid="ix-launch-new-confirm"]').first.click(); await pg.wait_for_timeout(300)
        c=pg.locator('[data-testid="ix-launch-new-confirm"]')
        if await c.count(): await c.first.click()
        await pg.wait_for_timeout(300); print(w,k,'open 300ms',await pg.evaluate("()=>state.view"),await pg.evaluate(S)); await pg.wait_for_timeout(1500); print(w,k,'later',await pg.evaluate(S)); print('\n'.join(await pg.evaluate("()=>window._sl.slice(0,25)")))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,390,844,True); await run(b,1440,900,False); await b.close()
asyncio.run(main())
