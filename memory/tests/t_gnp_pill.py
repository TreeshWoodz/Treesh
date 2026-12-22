# sidebar sliding active pill (gnp) - desktop 1440x900 + mobile 390x844 regression
import asyncio, json
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
URL="https://note-highlight-2--8lmnqh0o.preview.emergentagent.com/"
INIT="if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"
R=[]
def ck(n,c,i=''):
    R.append((n,bool(c))); print('PASS' if c else 'FAIL',n,i)
G="""()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); const a=document.querySelector('aside .gl-nav-item.is-active, nav .gl-nav-item.is-active');
 const rc=e=>e?(x=>({l:+x.left.toFixed(1),t:+x.top.toFixed(1),w:+x.width.toFixed(1),h:+x.height.toFixed(1)}))(e.getBoundingClientRect()):null;
 return {pill:rc(p), act:rc(a), actId:a?a.dataset.testid:null, actBg:a?getComputedStyle(a).backgroundColor:null, actImg:a?getComputedStyle(a).backgroundImage:null, actColor:a?getComputedStyle(a).color:null, pills:document.querySelectorAll('[data-testid=sidebar-active-pill]').length, pillTr:p?getComputedStyle(p).transitionDuration:null, pillVis:p?getComputedStyle(p).display:null}; }"""
def aligned(g): return g['pill'] and g['act'] and all(abs(g['pill'][k]-g['act'][k])<=1.5 for k in 'ltwh')
async def sample(pg,tid):
    await pg.click(f'[data-testid="{tid}"]')
    tops=[]
    for _ in range(12):
        tops.append((await pg.evaluate(G))['pill']['t']); await pg.wait_for_timeout(45)
    await pg.wait_for_timeout(300); return tops,await pg.evaluate(G)
async def desktop(b):
    ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    g=await pg.evaluate(G); print('init',json.dumps(g)); ck('pill exists at load',g['pill'] is not None,g['pills'])
    seq=['nav-artists','nav-studios','nav-game','nav-library','nav-game','nav-artists']
    for t in seq:
        tops,g=await sample(pg,t)
        uniq=len(set(tops)); print(t,tops)
        ck(f'{t} intermediate frames',uniq>=4,uniq)
        ck(f'{t} aligned after',aligned(g) and g['actId']==t,(g['pill'],g['act'],g['actId']))
        ck(f'{t} active bg transparent',g['actBg'] in ('rgba(0, 0, 0, 0)','transparent') and g['actImg']=='none',(g['actBg'],g['actImg']))
        ck(f'{t} single pill',g['pills']==1,g['pills'])
    print('active color',g['actColor'],'tr',g['pillTr'])
    await pg.screenshot(path='/app/memory/tests/_gnp_d.jpg',quality=40)
    # rapid clicking
    for t in ['nav-library','nav-game','nav-artists','nav-studios','nav-library','nav-artists','nav-game']:
        await pg.click(f'[data-testid="{t}"]'); await pg.wait_for_timeout(60)
    await pg.wait_for_timeout(800); g=await pg.evaluate(G); ck('rapid clicks aligned',aligned(g) and g['actId']=='nav-game',(g['pill'],g['act'],g['actId']))
    # mid-animation reversal
    await pg.click('[data-testid="nav-game"]'); await pg.wait_for_timeout(150); await pg.click('[data-testid="nav-library"]'); await pg.wait_for_timeout(50)
    t1=(await pg.evaluate(G))['pill']['t']; await pg.wait_for_timeout(700); g=await pg.evaluate(G)
    ck('reversal aligned',aligned(g) and g['actId']=='nav-library',(t1,g['pill'],g['act']))
    # settings (top bar) -> no sidebar item active; pill should not highlight a stale item
    await pg.click('[data-testid="open-settings-button"]'); await pg.wait_for_timeout(900); g=await pg.evaluate(G)
    pv=await pg.evaluate("()=>{const p=document.querySelector('[data-testid=sidebar-active-pill]'); if(!p) return 'none'; const cs=getComputedStyle(p); return cs.display+'/'+cs.opacity+'/'+cs.visibility; }")
    print('settings view: act',g['actId'],'pill',g['pill'],pv,await pg.evaluate("()=>state.view"))
    ck('settings: no stale pill when no sidebar item active',g['act'] is not None or pv=='none' or pv.split('/')[1]=='0' or pv.startswith('none'),(g['actId'],g['pill'],pv))
    await pg.screenshot(path='/app/memory/tests/_gnp_settings.jpg',quality=40)
    tops,g=await sample(pg,'nav-studios'); print('settings->studios',tops); ck('settings->studios aligned',aligned(g),(g['pill'],g['act']))
    # resize
    await pg.set_viewport_size({'width':1200,'height':800}); await pg.wait_for_timeout(700); g=await pg.evaluate(G); ck('resize 1200 aligned',aligned(g),(g['pill'],g['act']))
    await pg.set_viewport_size({'width':1920,'height':1080}); await pg.wait_for_timeout(700); g=await pg.evaluate(G); ck('resize 1920 aligned',aligned(g),(g['pill'],g['act']))
    await pg.set_viewport_size({'width':1440,'height':900}); await pg.wait_for_timeout(700)
    # navigate() via console
    await pg.evaluate("()=>navigate('artists')"); tops=[]
    for _ in range(10): tops.append((await pg.evaluate(G))['pill']['t']); await pg.wait_for_timeout(45)
    await pg.wait_for_timeout(400); g=await pg.evaluate(G); ck('console navigate artists aligned',aligned(g) and g['actId']=='nav-artists',(tops,g['actId']))
    ck('console navigate animated',len(set(tops))>=3,tops)
    # artist card click -> detail page; then back to home via card
    await pg.click('[data-testid="nav-library"]'); await pg.wait_for_timeout(1000)
    await pg.click('[data-testid="nav-artists"]'); await pg.wait_for_timeout(1200)
    card=pg.locator('[data-act="open-artist"], [data-act="artist"], [data-artist]').first
    if await card.count():
        await card.click(); await pg.wait_for_timeout(1200); g=await pg.evaluate(G); print('after artist card',g['actId'],state:=await pg.evaluate("()=>state.view||state.page||null"))
        ck('artist card -> pill on active item (or none if no active)',(g['act'] is None) or aligned(g),(g['pill'],g['act'],g['actId']))
    else: print('no artist-card found on home')
    # back to settings then to home; theme off check (gl-on?)
    gl=await pg.evaluate("()=>document.documentElement.classList.contains('gl-on')"); print('gl-on',gl)
    ck('desktop no page errors',not errs,errs[:3])
    await ctx.close()
async def mobile(b):
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4000)
    bn=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="nav-mobile-"]')].filter(e=>e.offsetParent).map(e=>e.dataset.testid)""")
    print('bottom nav items',bn)
    g=await pg.evaluate(G); print('mobile pill',g['pill'],g['pillVis'])
    ok=0
    for t in bn[:5]:
        try:
            await pg.locator(f'[data-testid="{t}"]').first.tap(); await pg.wait_for_timeout(700); ok+=1
        except Exception as e: print('tap fail',t,e)
    ck('mobile bottom nav taps',bn and ok==len(bn[:5]),(ok,bn))
    for v in ['artists','studios','game','library']:
        t=f'nav-mobile-{v}'
        if t in bn:
            await pg.locator(f'[data-testid="{t}"]').first.tap(); await pg.wait_for_timeout(700)
            ck(f'mobile tap {v} navigates',(await pg.evaluate("()=>state.view"))==v,await pg.evaluate("()=>state.view"))
    vis=await pg.evaluate("""()=>{ const p=document.querySelector('[data-testid=sidebar-active-pill]'); if(!p) return 'none'; const r=p.getBoundingClientRect(); return r.width&&r.height&&p.offsetParent?'visible':'hidden'; }""")
    ck('mobile no visible sidebar pill',vis!='visible',vis)
    await pg.screenshot(path='/app/memory/tests/_gnp_m.jpg',quality=40)
    ck('mobile no page errors',not errs,errs[:3]); await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE,args=['--no-sandbox'])
        await desktop(b); await mobile(b); await b.close()
    print('TOTAL',sum(1 for _,c in R if c),'/',len(R))
asyncio.run(main())
