# T1: deep links + splash, desktop profile full-screen, profile tabs
import asyncio
from _t43h import *
res=[]
def ck(n,c,x=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n, x)
SPL="()=>{const e=document.querySelector('.splash-sub');return [e?e.textContent:'', !!document.getElementById('app-splash')]}"
async def landing(b,p,q,mob):
    vp=p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}}
    ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',PROF))
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:3000/_sbtest.html'+q, wait_until='commit')
    sp=set()
    for i in range(40):
        try: t=await pg.evaluate(SPL); sp.add(t[0].strip())
        except Exception: pass
        await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(2500)
    return ctx,pg,errs,sp
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        ids=await pg.evaluate("()=>[SONGS[3].id, SONGS[3].title, (ARTISTS[1]||{}).id, (ARTISTS[1]||{}).name]"); print(ids); await ctx.close()
        for mob in (True,False):
            tag='mob' if mob else 'desk'
            c,pg,e,sp=await landing(b,p,'?song='+ids[0],mob)
            r=await pg.evaluate("()=>[!!state.npOpen,(curSong()||{}).id,(document.querySelector('#np')||{}).innerText||'']")
            ck(f'{tag} ?song opens player on song', r[0] and r[1]==ids[0] and ids[1] in r[2], (r[0],r[1]))
            ck(f'{tag} splash song text', any(('Incoming' in s and ids[1] in s) or s.startswith('Loading') for s in sp) and not any('Hit the floor' in s for s in sp), sp)
            await c.close()
            c,pg,e,sp=await landing(b,p,'?song='+ids[0]+'&view=details',mob)
            r=await pg.evaluate("()=>[state.view,state.param,!!state.npOpen]")
            ck(f'{tag} ?song&view=details song page', r[0]=='song' and r[1]==ids[0], r); await c.close()
            c,pg,e,sp=await landing(b,p,'?artist='+str(ids[2]),mob)
            r=await pg.evaluate("()=>[state.view,String(state.param)]")
            ck(f'{tag} ?artist page', r[0]=='artist' and r[1]==str(ids[2]), r)
            ck(f'{tag} artist splash no Hit the floor', not any('Hit the floor' in s for s in sp), sp); await c.close()
            c,pg,e,sp=await landing(b,p,'?u=chelly',mob)
            r=await pg.evaluate("()=>[!!_sxV, _sxV&&_sxV.d&&_sxV.d.username]")
            ck(f'{tag} ?u=chelly profile', r[1]=='chelly', r)
            ck(f'{tag} u splash no Hit the floor', not any('Hit the floor' in s for s in sp), sp)
            ck(f'{tag} no page errors', not e, e[:3]); await c.close()
        # desktop profiles
        ctx,pg,errs=await open_ctx(p,b,False)
        await pg.evaluate("()=>openProfile()"); await pg.wait_for_timeout(2000)
        r=await pg.evaluate("()=>{const p=document.getElementById('profile-panel');const q=p&&p.getBoundingClientRect();const sb=document.querySelector('[data-testid=sidebar-profile-button]');const s=sb&&sb.getBoundingClientRect();const top=s?document.elementFromPoint(s.left+s.width/2,s.top+s.height/2):null;return [!!state.profileOpen,q&&[q.left,q.width,q.height],s&&[s.left,s.width],top&&!!top.closest('[data-testid=sidebar-profile-button], aside, nav'), p&&p.className]}")
        print('  own profile', r)
        ck('desk own profile full-screen + sidebar visible', r[0] and r[1] and r[1][1]>900 and r[1][2]>800 and r[3], r)
        await pg.screenshot(path='shots/t1_own_prof.jpg',quality=40,type='jpeg')
        # sidebar clickable: navigate via another sidebar link
        lk=await pg.evaluate("()=>{const a=[...document.querySelectorAll('aside [data-nav], aside [data-act=nav], aside a, aside button')].filter(e=>e.getClientRects().length).map(e=>e.dataset.testid||e.dataset.nav||e.textContent.trim().slice(0,20));return a.slice(0,15)}")
        print('  sidebar items', lk)
        # sxOpenProfile chelly while own profile open -> popup
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        r=await pg.evaluate("()=>{const s=document.getElementById('sx-root');const q=s&&(s.querySelector('.sx-panel,.pm-panel,[role=dialog]')||s).getBoundingClientRect();return [!!state.profileOpen, s&&s.className, q&&[Math.round(q.left),Math.round(q.width),Math.round(q.height)]]}")
        print('  chelly over own', r)
        ck('chelly over own profile stays popup', r[0] and r[2] and r[2][1]<1200, r)
        await pg.screenshot(path='shots/t1_chelly_popup.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{try{sxClose()}catch(e){}; try{closeProfile(true)}catch(e){}}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>sxOpenProfile('chelly')"); await pg.wait_for_timeout(2000)
        r=await pg.evaluate("()=>{const s=document.getElementById('sx-root');const q=s&&(s.querySelector('.sx-panel,.pm-panel,[role=dialog]')||s).getBoundingClientRect();return [s&&s.className, q&&[Math.round(q.left),Math.round(q.width),Math.round(q.height)]]}")
        print('  chelly alone', r)
        ck('chelly alone full-screen', r[1] and r[1][1]>900, r)
        await pg.screenshot(path='shots/t1_chelly_full.jpg',quality=40,type='jpeg')
        await pg.evaluate("()=>{try{sxClose()}catch(e){}}"); await pg.wait_for_timeout(1500)
        # profile tabs: visit an artist too
        await pg.evaluate("()=>navigate('artist',ARTISTS[1].id)"); await pg.wait_for_timeout(1000)
        sb=pg.locator('[data-testid=sidebar-profile-button]').first
        await sb.dblclick(); await pg.wait_for_timeout(1000)
        ck('dblclick opens pft-panel', await pg.locator('[data-testid=pft-panel]').count()==1)
        g=await pg.evaluate("()=>[...document.querySelectorAll('.pft-gh')].map(e=>e.textContent.trim())")
        ck('groups You/People/Icons', any('You' in x for x in g) and any('People' in x for x in g) and any('Treesh Icons' in x for x in g), g)
        await pg.screenshot(path='shots/t1_pft.jpg',quality=40,type='jpeg')
        ak=await pg.evaluate("()=>'a:'+ARTISTS[1].id")
        await pg.locator(f'[data-testid="pft-hide-{ak}"]').click(); await pg.wait_for_timeout(400)
        ck('hide moves tab to hidden', await pg.locator('[data-testid=pft-hidden-toggle]').count()==1 and await pg.locator(f'.pft-list:not(.is-hid) [data-testid="pft-tab-{ak}"]').count()==0)
        await pg.locator('[data-testid=pft-hidden-toggle]').click(); await pg.wait_for_timeout(400)
        ck('hidden toggle shows hidden', await pg.locator(f'.pft-list.is-hid [data-testid="pft-tab-{ak}"]').count()==1)
        await pg.locator(f'[data-testid="pft-close-{ak}"]').click(); await pg.wait_for_timeout(400)
        ck('close tab removes', await pg.locator(f'[data-testid="pft-tab-{ak}"]').count()==0)
        await pg.locator('[data-testid="pft-tab-u:chelly"] [data-act=pft-go]').click(); await pg.wait_for_timeout(2000)
        r=await pg.evaluate("()=>[!!document.getElementById('pft-root'), _sxV&&_sxV.d&&_sxV.d.username]")
        ck('clicking tab opens profile', not r[0] and r[1]=='chelly', r)
        await pg.evaluate("()=>{try{sxClose()}catch(e){}}"); await pg.wait_for_timeout(1500)
        # hold 3s
        bb=await sb.bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.wait_for_timeout(3300); await pg.mouse.up(); await pg.wait_for_timeout(600)
        r=await pg.evaluate("()=>[!!document.getElementById('pft-root'), !!state.profileOpen]")
        ck('3s hold opens tabs (no profile open)', r[0] and not r[1], r)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
        ck('Escape closes tabs', await pg.locator('#pft-root').count()==0)
        await sb.dblclick(); await pg.wait_for_timeout(800)
        if await pg.locator('[data-testid=pft-close-all]').count():
            await pg.locator('[data-testid=pft-close-all]').click(); await pg.wait_for_timeout(400)
            ck('close all empties', await pg.locator('[data-testid=pft-empty]').count()==1)
        else: ck('close-all button present', False)
        ck('desk no errors', not errs, errs[:3])
        print('RESULT',sum(res),'pass',len(res)-sum(res),'fail'); await b.close()
asyncio.run(main())
