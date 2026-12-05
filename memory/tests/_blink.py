import asyncio, json, sys
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
SNAP="""()=>{ const sc=[...document.querySelectorAll('#app *')].filter(e=>e.scrollHeight>e.clientHeight+20&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)).map(e=>[(e.id||e.className.toString().slice(0,30)),Math.round(e.scrollTop)]);
  return {wy:Math.round(scrollY), sc:sc.slice(0,4), view:state.view}; }"""
MARK="()=>{ document.querySelectorAll('#view *').forEach(e=>e.__m=1); window.__anims=0; }"
CHK="""()=>{ const all=[...document.querySelectorAll('#view *')]; const fresh=all.filter(e=>!e.__m).length; const an=document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('#view, #app')&&a.playState==='running').map(a=>(a.animationName||a.transitionProperty||'?')+':'+(a.effect.target.className||'').toString().slice(0,30));
  return {fresh, total:all.length, anims:[...new Set(an)].slice(0,8)}; }"""
async def run(b, vp, mob, tag):
    ctx=await b.new_context(viewport=vp, has_touch=mob, is_mobile=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:3000/', wait_until='domcontentloaded'); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(1500)
    acts=await pg.evaluate("""()=>{ const out=[]; document.querySelectorAll('#view [data-act]').forEach(e=>{ const a=e.dataset.act; if(/toggle|^set-|switch|pick|theme|accent|tab|opt/.test(a)&&e.getClientRects().length&&!/open|nav|link|upload|import|export|reset|delete|clear|sign|logout|install|share/.test(a)) out.push(a+'|'+(e.dataset.val||'')); }); return [...new Set(out)].slice(0,40); }""")
    print(tag,'acts',len(acts),acts[:40])
    bad=[]
    for a in acts[:22]:
        act,val=a.split('|',1)
        sel=f'#view [data-act="{act}"]'+(f'[data-val="{val}"]' if val else '')
        y=await pg.evaluate("(s)=>{ const e=document.querySelector(s); if(!e) return null; e.scrollIntoView({block:'center'}); return 1; }", sel)
        if not y: continue
        await pg.wait_for_timeout(250)
        before=await pg.evaluate(SNAP); await pg.evaluate(MARK)
        try:
            await pg.locator(sel).first.click(timeout=2000, force=True)
        except Exception as e:
            continue
        await pg.wait_for_timeout(120); mid=await pg.evaluate(CHK)
        await pg.wait_for_timeout(500); after=await pg.evaluate(SNAP)
        if after['view']!='settings':
            await pg.evaluate("()=>{ closeModal&&closeModal(); }"); await pg.evaluate("()=>navigate('settings')"); await pg.wait_for_timeout(900); continue
        moved=abs(after['wy']-before['wy'])>2 or any(abs(x[1]-y2[1])>2 for x,y2 in zip(before['sc'],after['sc']))
        fr=mid['fresh']>max(30,mid['total']*0.3)
        if moved or fr or mid['anims']: bad.append((a, before['wy'],after['wy'], before['sc'][:2], after['sc'][:2], mid))
        await pg.keyboard.press('Escape')
    print(tag,'BAD',len(bad))
    for x in bad: print('  ',json.dumps(x)[:400])
    print(tag,'errors',errs[:3]); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        await run(b,{'width':390,'height':844},True,'m')
        await run(b,{'width':1440,'height':900},False,'d')
        await b.close()
asyncio.run(main())
