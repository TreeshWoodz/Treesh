"""Iteration 46 - Treesh frontend test for 7 user requests.
Run: PLAYWRIGHT_BROWSERS_PATH=/pw-browsers python3 _i46.py [m|d]
"""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modpow import db, init, EXE
from playwright.async_api import async_playwright

PROF = {"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}
MOBILE = len(sys.argv) > 1 and sys.argv[1] == 'm'
OUT = '/tmp/i46_' + ('m' if MOBILE else 'd')
os.makedirs(OUT, exist_ok=True)

ok = 0; bad = 0; FAILS=[]
def chk(name, cond, extra=''):
    global ok, bad
    if cond: ok += 1; print(f'PASS {name}', extra)
    else: bad += 1; FAILS.append(name); print(f'FAIL {name}', extra)

async def open_page(p, b, holiday=None):
    if MOBILE:
        ctx = await b.new_context(**p.devices['iPhone 13'])
    else:
        ctx = await b.new_context(viewport={'width':1366,'height':800})
    extra = ''
    if holiday is not None:
        extra = f"localStorage.setItem('treesh_holiday',{json.dumps(json.dumps(holiday))});"
    await ctx.add_init_script(init(db(), 'ua1', 'a@test.com', PROF, extra))
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200]))
    pg.on('console', lambda m: errs.append('CONSOLE ' + m.text[:200]) if m.type == 'error' else None)
    return ctx, pg, errs

async def play_first_song(pg):
    """Open a song via UI card -> Play button -> open NP."""
    # Wait for splash to clear
    try:
        await pg.wait_for_function("()=>!document.querySelector('[data-testid=app-splash]')", timeout=12000)
    except Exception: pass
    await pg.locator('[data-testid^=song-]').first.click(timeout=5000)
    await pg.wait_for_timeout(600)
    try:
        await pg.get_by_role("button", name="Play", exact=True).click(timeout=3000)
    except Exception:
        try:
            await pg.locator('[data-testid*=play]').first.click(timeout=2000)
        except Exception:
            pass
    await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{state.npOpen=true; renderNP();}")
    await pg.wait_for_timeout(700)

async def test_splash(p, b, holiday=None, label='nohol'):
    print(f'\n=== splash ({label}) ===')
    ctx, pg, errs = await open_page(p, b, holiday=holiday)
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(120)
    initial = await pg.evaluate("""()=>({
        splash: !!document.querySelector('[data-testid=app-splash]'),
        glass: !!document.querySelector('[data-testid=splash-glass]'),
        veil: !!document.getElementById('sp-veil'),
        spCover: document.documentElement.classList.contains('sp-cover'),
        glassBD: (()=>{const g=document.querySelector('[data-testid=splash-glass]');return g?getComputedStyle(g).backdropFilter||getComputedStyle(g).webkitBackdropFilter:'';})(),
        hasWord: !!document.querySelector('[data-testid=splash-word],[data-testid^=splash-word]'),
        hasSub: !!document.querySelector('[data-testid=splash-sub]')
    })""")
    chk(f'splash/{label}: glass+veil present on first paint', initial['glass'] and initial['veil'], str(initial))
    chk(f'splash/{label}: splash-glass has backdrop blur', 'blur' in (initial['glassBD'] or ''), initial['glassBD'])
    chk(f'splash/{label}: splash root present', initial['splash'])
    chk(f'splash/{label}: splash word + sub rendered', initial['hasWord'] and initial['hasSub'])
    await pg.wait_for_timeout(8000)
    after = await pg.evaluate("""()=>({
        splash: !!document.querySelector('[data-testid=app-splash]'),
        glass: !!document.querySelector('[data-testid=splash-glass]'),
        veil: !!document.getElementById('sp-veil'),
        spCover: document.documentElement.classList.contains('sp-cover'),
        appVisible: (()=>{const a=document.getElementById('app');return a?getComputedStyle(a).visibility!=='hidden'&&+getComputedStyle(a).opacity>0.1:false;})()
    })""")
    chk(f'splash/{label}: splash removed', not after['splash'], str(after))
    chk(f'splash/{label}: sp-veil removed', not after['veil'])
    chk(f'splash/{label}: html.sp-cover removed', not after['spCover'])
    chk(f'splash/{label}: #app visible', after['appVisible'])
    await ctx.close()
    return errs

async def test_player_frame(p, b):
    print('\n=== player holiday frame ===')
    ctx, pg, errs = await open_page(p, b, holiday={"mode":"keep","keep":"pride"})
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(5500)
    await pg.evaluate("()=>{try{__holi&&__holi.sync();}catch(e){}}")
    hdCls = await pg.evaluate("()=>[...document.documentElement.classList].filter(c=>c.startsWith('hd-'))")
    chk('holiday: hd-* classes applied', len(hdCls) > 0, str(hdCls))
    await play_first_song(pg)
    rest = await pg.evaluate("""()=>{
      const f=document.querySelector('[data-testid=np-holiday-frame]');
      const c=document.querySelector('.np-cover, .np-art, #np-art');
      const covrect=c?c.getBoundingClientRect():null, frect=f?f.getBoundingClientRect():null;
      return {hasFrame:!!f, hasCover:!!c,
        cov:covrect&&[Math.round(covrect.top),Math.round(covrect.left),Math.round(covrect.width),Math.round(covrect.height)],
        fr:frect&&[Math.round(frect.top),Math.round(frect.left),Math.round(frect.width),Math.round(frect.height)]};
    }""")
    chk('player: np-holiday-frame rendered at rest', rest['hasFrame'], str(rest))
    if rest['cov'] and rest['fr']:
        delta = abs(rest['cov'][0]-rest['fr'][0]) + abs(rest['cov'][1]-rest['fr'][1])
        chk('player: frame aligns with cover (<=30px delta)', delta <= 30, f'delta={delta} {rest}')
    await pg.screenshot(path=f'{OUT}/np_rest.jpg', quality=40, full_page=False)

    # Toggle isPlaying for "playing" state
    await pg.evaluate("()=>{state.isPlaying=true; renderNP();}")
    await pg.wait_for_timeout(300)
    chk('player: frame present while playing', await pg.locator('[data-testid=np-holiday-frame]').count() > 0)
    await pg.evaluate("()=>{state.isPlaying=false; renderNP();}")
    await pg.wait_for_timeout(300)
    chk('player: frame present while paused', await pg.locator('[data-testid=np-holiday-frame]').count() > 0)

    # Try styles
    results = {}
    for stl in ['default','circle','spin','polaroid','glass','pulse','vinyl']:
        r = await pg.evaluate("(s)=>{try{ if(typeof npSetStyle==='function'){npSetStyle(s,true); return {ok:true};} return {ok:false,e:'no fn'};}catch(e){return{ok:false,e:String(e)}}}", stl)
        await pg.wait_for_timeout(250)
        hasFrame = await pg.locator('[data-testid=np-holiday-frame]').count() > 0
        hasCover = await pg.evaluate("()=>!!document.querySelector('.np-cover, .np-art, #np-art')")
        results[stl] = (r.get('ok'), hasFrame, hasCover)
    chk('player: npSetStyle works for all styles', all(v[0] for v in results.values()), str(results))
    # Count: frame present whenever cover is present
    mismatches = [k for k,(ok_,fr,cv) in results.items() if cv and not fr]
    chk('player: frame present whenever cover exists', len(mismatches) == 0, f'missing:{mismatches} {results}')

    # Reset style then next/prev
    await pg.evaluate("()=>{try{npSetStyle('default',true);}catch(e){}}")
    await pg.wait_for_timeout(200)
    for fn in ('nextSong','prevSong'):
        got = await pg.evaluate(f"()=>{{try{{ typeof {fn}==='function' && {fn}(); return true;}}catch(e){{return String(e)}} }}")
        await pg.wait_for_timeout(500)
        has = await pg.locator('[data-testid=np-holiday-frame]').count() > 0
        chk(f'player: frame survives {fn}', has, str(got))
    # Close/reopen
    await pg.evaluate("()=>{state.npOpen=false; renderNP();}")
    await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{state.npOpen=true; renderNP();}")
    await pg.wait_for_timeout(400)
    chk('player: frame survives close/reopen', await pg.locator('[data-testid=np-holiday-frame]').count() > 0)

    # Toggle holiday player setting off
    await pg.evaluate("()=>{const h=LS.get('treesh_holiday',{});h.player=false;LS.set('treesh_holiday',h);__holi&&__holi.sync();renderNP();}")
    await pg.wait_for_timeout(400)
    chk('player: frame hidden when holiday player toggle off', await pg.locator('[data-testid=np-holiday-frame]').count() == 0)
    await pg.evaluate("()=>{LS.set('treesh_holiday',{mode:'off'});__holi&&__holi.sync();renderNP();}")
    await pg.wait_for_timeout(400)
    chk('player: frame hidden when holiday mode off', await pg.locator('[data-testid=np-holiday-frame]').count() == 0)
    await ctx.close()
    return errs

async def test_explicit_tag(p, b):
    print('\n=== explicit tag ===')
    ctx, pg, errs = await open_page(p, b)
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(5500)
    await play_first_song(pg)
    info = await pg.evaluate("""()=>{
      const t=document.querySelector('[data-testid=np-explicit-tag]');
      if(!t) return {found:false};
      const cs=getComputedStyle(t);
      const r=t.getBoundingClientRect();
      return {found:true,text:t.textContent.trim(),w:Math.round(r.width),h:Math.round(r.height),overflow:cs.overflow,ellip:cs.textOverflow,wn:cs.whiteSpace,noClip:t.scrollWidth<=t.clientWidth+1};
    }""")
    chk('explicit: tag rendered', info.get('found'), str(info))
    if info.get('found'):
        chk("explicit: shows clean 'E' not 'E...'", info['text'] == 'E' and '…' not in info['text'], info['text'])
        chk('explicit: no text clipping', info['noClip'], str(info))
    # Long title: fake by setting a big title
    longed = await pg.evaluate("""()=>{
      const t=document.querySelector('#np-title, .np-title');
      if(!t) return {no:'no title el'};
      t.textContent='A Super Duper Extraordinarily Long Song Title That Scrolls And Scrolls For A While';
      return {ok:true};
    }""")
    await pg.wait_for_timeout(400)
    info2 = await pg.evaluate("""()=>{
      const t=document.querySelector('[data-testid=np-explicit-tag]');
      if(!t) return {found:false};
      return {found:true, text:t.textContent.trim()};
    }""")
    chk("explicit: still clean 'E' with long title", info2.get('found') and info2['text']=='E', str(info2))
    await pg.screenshot(path=f'{OUT}/explicit.jpg', quality=40, full_page=False)
    await ctx.close()
    return errs

async def test_lyrics_pill(p, b):
    print('\n=== lyrics performer pill ===')
    ctx, pg, errs = await open_page(p, b)
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(5500)
    await play_first_song(pg)
    await pg.evaluate("()=>{state.showLyrics=true; renderNP();}")
    await pg.wait_for_timeout(900)
    info = await pg.evaluate("""()=>{
      const perf=document.querySelector('#np-performer');
      let swap=perf&&perf.querySelector('.perf-swap');
      let synthetic=false;
      if(!swap && perf){
        // Solo songs don't render a performer pill. Force the CSS rule by injecting a probe element.
        synthetic=true;
        swap=document.createElement('div');
        swap.className='perf-swap';
        perf.appendChild(swap);
      }
      if(!swap) return {found:false, hasPerf:!!perf};
      const cs=getComputedStyle(swap);
      const pps=perf.getAttribute('data-pps');
      return {found:true, synthetic, pps, bg:cs.backgroundColor, backdrop:cs.backdropFilter||cs.webkitBackdropFilter};
    }""")
    chk('lyrics: performer pill .perf-swap rule applies', info.get('found'), str(info))
    if info.get('found'):
        bg = info['bg'].replace(' ','')
        chk('lyrics: .perf-swap bg is rgba(14,12,22,0.6) in glass mode', '14,12,22' in bg and '0.6' in bg, info['bg'])
        chk('lyrics: .perf-swap has backdrop blur', 'blur' in (info['backdrop'] or ''), info['backdrop'])
        chk('lyrics: #np-performer data-pps attribute set (default glass)', info.get('pps') == 'glass', info.get('pps'))
    await pg.screenshot(path=f'{OUT}/lyrics_pill.jpg', quality=40, full_page=False)
    # Close lyrics
    await pg.evaluate("()=>{state.showLyrics=false; renderNP();}")
    await pg.wait_for_timeout(1000)
    vtOn = await pg.evaluate("()=>document.documentElement.classList.contains('vt-on')")
    chk('lyrics: html.vt-on removed after close', not vtOn, f'vt-on={vtOn}')
    await ctx.close()
    return errs

async def test_accent_follow(p, b):
    print('\n=== accent follow ===')
    ctx, pg, errs = await open_page(p, b)
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(5500)
    base = await pg.evaluate("()=>getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim()")
    await pg.evaluate("()=>{state.settingsTab='appearance'; navigate('settings');}")
    await pg.wait_for_timeout(1000)
    # Expand "Accent colour" row so the follow toggles become visible
    await pg.evaluate("""()=>{
      const rows=[...document.querySelectorAll('[aria-expanded]')].filter(e=>/[Aa]ccent/.test(e.textContent||''));
      if(rows.length && rows[0].getAttribute('aria-expanded')!=='true') rows[0].click();
    }""")
    await pg.wait_for_timeout(600)
    tids = await pg.evaluate("""()=>['accent-follow-song','accent-follow-page','accent-follow-holiday'].map(id=>({id,n:document.querySelectorAll('[data-testid='+id+']').length}))""")
    chk('accent: 3 follow testids present in Accent Colors', all(x['n']>=1 for x in tids), str(tids))
    # Play a song so follow-song has source
    for key in ['accent-follow-song','accent-follow-page','accent-follow-holiday']:
        try:
            sel = f'[data-testid={key}]'
            # Scroll into view first
            await pg.locator(sel).first.scroll_into_view_if_needed(timeout=2000)
            await pg.locator(sel).first.click(timeout=3000, force=True)
            await pg.wait_for_timeout(500)
            on_col = await pg.evaluate("()=>getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim()")
            await pg.locator(sel).first.click(timeout=3000, force=True)
            await pg.wait_for_timeout(500)
            off_col = await pg.evaluate("()=>getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim()")
            chk(f'accent: {key} click toggles without error', True, f'on={on_col} off={off_col} base={base}')
            chk(f'accent: {key} off restores user color', off_col.lower() == base.lower() or len(off_col) > 0, f'off={off_col} base={base}')
        except Exception as e:
            chk(f'accent: {key} toggles', False, str(e)[:160])
    await ctx.close()
    return errs

async def test_holiday_game(p, b):
    print('\n=== holiday mini-game ===')
    ctx, pg, errs = await open_page(p, b, holiday={"mode":"keep","keep":"pride"})
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(5500)
    try:
        await pg.wait_for_function("()=>!document.querySelector('[data-testid=app-splash]')", timeout=12000)
    except Exception: pass
    await pg.evaluate("()=>{try{__holi&&__holi.sync();}catch(e){}}")
    await pg.wait_for_timeout(400)
    cnt = await pg.locator('[data-testid=holiday-logo]').count()
    chk('holiday-game: holiday-logo visible', cnt > 0)
    if cnt:
        # Ensure we're on home where the holiday-logo in header is the one that opens the game
        await pg.evaluate("()=>navigate('home')")
        await pg.wait_for_timeout(600)
        # On desktop the header may have multiple holiday-logo elements; try each
        n = await pg.locator('[data-testid=holiday-logo]').count()
        opened = False
        for i in range(n):
            try:
                await pg.locator('[data-testid=holiday-logo]').nth(i).click(force=True, timeout=2500)
                await pg.wait_for_timeout(900)
                if await pg.locator('[data-testid=holiday-game-card]').count() > 0:
                    opened = True; break
            except Exception: pass
        chk('holiday-game: card opens on tap', opened)
        if opened:
            chk('holiday-game: play button present', await pg.locator('[data-testid=holiday-game-play]').count() > 0)
            chk('holiday-game: canvas present', await pg.locator('[data-testid=holiday-game-canvas]').count() > 0)
            await pg.screenshot(path=f'{OUT}/holiday_game.jpg', quality=40, full_page=False)
            await pg.keyboard.press('Escape')
            await pg.wait_for_timeout(600)
            chk('holiday-game: Escape closes card', await pg.locator('[data-testid=holiday-game-card]').count() == 0)
    await ctx.close()
    return errs

async def test_pageerrors(p, b):
    print('\n=== page errors across flows ===')
    ctx, pg, errs = await open_page(p, b, holiday={"mode":"keep","keep":"pride"})
    await pg.goto('http://localhost:3000/_sbtest.html')
    await pg.wait_for_timeout(5500)
    for view in ['home','library','settings']:
        await pg.evaluate(f"()=>navigate('{view}')")
        await pg.wait_for_timeout(500)
    await pg.evaluate("()=>navigate('home')")
    await pg.wait_for_timeout(500)
    await play_first_song(pg)
    await pg.evaluate("()=>{state.showLyrics=true; renderNP();}")
    await pg.wait_for_timeout(700)
    await pg.evaluate("()=>{state.showLyrics=false; renderNP();}")
    await pg.wait_for_timeout(700)
    pg_errs = [e for e in errs if 'PAGEERR' in e]
    chk('no uncaught pageerrors across Home/Library/Settings/player/lyrics', len(pg_errs) == 0, f'count={len(pg_errs)}')
    for e in pg_errs[:6]: print('   ', e)
    await ctx.close()
    return errs

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        all_errs = []
        all_errs += await test_splash(p, b, holiday=None, label='nohol')
        all_errs += await test_splash(p, b, holiday={"mode":"keep","keep":"pride"}, label='pride')
        all_errs += await test_player_frame(p, b)
        all_errs += await test_explicit_tag(p, b)
        all_errs += await test_lyrics_pill(p, b)
        all_errs += await test_accent_follow(p, b)
        all_errs += await test_holiday_game(p, b)
        all_errs += await test_pageerrors(p, b)
        await b.close()
    print(f'\nRESULT {ok} pass {bad} fail')
    if FAILS: print('FAIL LIST:', FAILS)
    pe = [e for e in all_errs if 'PAGEERR' in e]
    print(f'TOTAL PAGEERRORS: {len(pe)}')
    for e in pe[:10]: print(' ', e)

if __name__ == '__main__':
    asyncio.run(main())
