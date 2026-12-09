# T1 iteration 43: crawler - click every button on a page, record popups that open (mobile or desktop)
import asyncio, sys, json, re
from _t43h import *
MOB='desk' not in sys.argv
PAGES=[a for a in sys.argv[1:] if a not in('desk',)] or ['settings']
SKIP=re.compile(r'delete|remove|sign-?out|logout|reset|clear|block|report|wipe|erase|unfriend|leave|^play|nav-mobile|header-|topbar',re.I)
LIST="""()=>{ const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'; const v=document.querySelector('#view')||document.body;
 return [...new Set([...v.querySelectorAll('button[data-testid],[role=button][data-testid],a[data-testid]')].filter(vis).map(e=>e.dataset.testid))]; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,MOB)
        for page in PAGES:
            nav=f"()=>{{try{{closeModal();closeModal2&&closeModal2();}}catch(e){{}} navigate('{page}'); scrollTo(0,0);}}"
            await pg.evaluate(nav); await pg.wait_for_timeout(1500)
            tids=await pg.evaluate(LIST); print("==",page,len(tids),"buttons",tids[:60])
            await pg.screenshot(path=f'/tmp/t43c_{page}_{"m" if MOB else "d"}.jpg',quality=40,type='jpeg')
            for t in tids[:60]:
                if SKIP.search(t): continue
                e0=len(errs)
                try:
                    await pg.evaluate(nav); await pg.wait_for_timeout(700)
                    loc=pg.locator(f'#view [data-testid="{t}"]').first
                    if not await loc.count(): continue
                    await loc.scroll_into_view_if_needed(timeout=2000); await loc.click(timeout=2000); await pg.wait_for_timeout(900)
                    m=await measure(pg)
                    if m.get('open'):
                        flags=[]
                        if MOB:
                            if not m.get('msh'): flags.append('NOT-MSH')
                            if m.get('ntop')!=1: flags.append('ntop=%s'%m.get('ntop'))
                            if not m.get('icon'): flags.append('NO-ICON')
                            if not m.get('header') or not m.get('nav'): flags.append('BARS-HIDDEN')
                            if m.get('ncloses',0)>1: flags.append('CLOSES=%s'%m.get('closes'))
                            if m.get('over'): flags.append('OVERFLOW=%s'%m['over'])
                            if len([x for x in m.get('titles',[]) if x and x==m.get('title')])>1: flags.append('DUP-TITLE')
                        else:
                            if m.get('ntop'): flags.append('MSH-ON-DESKTOP')
                        print(f"  {t} -> {m.get('bdtid')} '{m.get('title')}' panel={m.get('panel')} titles={m.get('titles')[:3]} {' '.join(flags)}")
                        if flags: await pg.screenshot(path=f'/tmp/t43c_{page}_{t}.jpg',quality=40,type='jpeg')
                    if errs[e0:]: print('   ERRS',t,errs[e0:])
                except Exception as ex: print('  ',t,'EXC',str(ex)[:120])
        print('ALL ERRS',errs[:20]); print('LZ',await pg.evaluate("()=>JSON.stringify(window.__LZ&&__LZ.done)"))
asyncio.run(main())
