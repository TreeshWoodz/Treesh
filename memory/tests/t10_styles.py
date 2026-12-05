import asyncio, json, time
from playwright.async_api import async_playwright
from PIL import Image
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
URL="http://localhost:3000/"
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
SEED="""if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'})); }"""
STY=['classic','gloss','frost','neon','glow','orbit','vinyl','tactile','outline','pixel','prism','chrome']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        await ctx.add_init_script(SEED)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3500)
        await pg.evaluate("playSong(SONGS[3],SONGS); state.npOpen=true; renderNP();"); await pg.wait_for_timeout(1500)
        await pg.locator('[data-testid="np-style-btn"]').first.click(); await pg.wait_for_timeout(900)
        chk('sheet open', await pg.locator('[data-testid="np-style-sheet"]').count()>0)
        chk('controls section', await pg.locator('[data-testid="np-style-controls"]').count()>0)
        n=0
        for s in STY: n+=await pg.locator(f'[data-testid="np-style-npc-style-{s}"]').count()
        chk('12 tiles', n==12, n)
        await pg.locator('[data-testid="np-style-controls"]').scroll_into_view_if_needed()
        await pg.screenshot(path='/app/memory/tests/_t10_sheet.jpg',quality=40)
        shots=[]
        for s in STY:
            await pg.locator(f'[data-testid="np-style-npc-style-{s}"]').click(); await pg.wait_for_timeout(250)
            r=await pg.evaluate(f"""()=>({{pressed:[...document.querySelectorAll('[data-testid^="np-style-npc-style-"]')].filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>e.dataset.testid), ls:JSON.parse(localStorage.getItem('treesh_pp')||'{{}}').style, cls:[...document.documentElement.classList].filter(c=>c.startsWith('npc-'))}})""")
            good=r['pressed']==[f'np-style-npc-style-{s}'] and r['ls']==s and (r['cls']==([] if s=='classic' else ['npc-'+s]))
            chk(f'tile {s}', good, r)
        # close sheet and screenshot real player per style
        await pg.evaluate("npsClose(true)"); await pg.wait_for_timeout(600)
        for s in STY:
            await pg.evaluate(f"ppSave({{style:'{s}'}})"); await pg.wait_for_timeout(300)
            dock=pg.locator('#np .np9-dock').first
            path=f'/tmp/_d_{s}.png'; await dock.screenshot(path=path); shots.append(path)
        ims=[Image.open(x).convert('RGB') for x in shots]; w=max(i.width for i in ims); h=sum(i.height for i in ims)
        out=Image.new('RGB',(w*2,(h+1)//2+200)); y=0; col=0
        half=len(ims)//2
        for k,im in enumerate(ims):
            if k==half: y=0; col=1
            out.paste(im,(col*w,y)); y+=im.height
        out.save('/app/memory/tests/_t10_docks.jpg',quality=45)
        # colour
        await pg.evaluate("ppSave({style:'gloss'})")
        await pg.locator('[data-testid="np-style-btn"]').first.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-testid="np-style-npc-col-custom"]').click(); await pg.wait_for_timeout(300)
        chk('swatches shown', await pg.locator('[data-testid="np-style-npc-sw-34d399"]').count()==1)
        chk('color input', await pg.locator('[data-testid="np-style-npc-color-input"]').count()==1)
        await pg.locator('[data-testid="np-style-npc-sw-34d399"]').click(); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>[document.documentElement.style.getPropertyValue('--pp-c'),document.documentElement.classList.contains('pp-col')]")
        chk('swatch -> --pp-c & pp-col', r[0].strip()=='#34d399' and r[1], r)
        await pg.locator('[data-testid="np-style-npc-color-input"]').fill('#ff0000'); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>document.documentElement.style.getPropertyValue('--pp-c')"); chk('color input -> --pp-c', r.strip()=='#ff0000', r)
        await pg.locator('[data-testid="np-style-npc-col-accent"]').click(); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>[document.documentElement.style.getPropertyValue('--pp-c'),document.documentElement.classList.contains('pp-col')]"); chk('accent', 'treesh-purple' in r[0] and r[1], r)
        await pg.locator('[data-testid="np-style-npc-col-default"]').click(); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>[document.documentElement.style.getPropertyValue('--pp-c'),document.documentElement.classList.contains('pp-col')]"); chk('as it is', r[0]=='' and not r[1], r)
        # as-it-is with classic: original colours
        await pg.evaluate("ppSave({style:'classic',col:'default'}); npsClose(true)"); await pg.wait_for_timeout(500)
        bg=await pg.evaluate("()=>getComputedStyle(document.querySelector('[data-testid=now-playing-play-pause-button]')).backgroundColor"); print('classic big play bg',bg)
        chk('classic big play white', 'rgb(255, 255, 255)' in bg or 'rgba(255, 255, 255' in bg, bg)
        # mini follows design/colour
        await pg.evaluate("ppSave({style:'neon',col:'custom',color:'#34d399'}); closeNP()"); await pg.wait_for_timeout(1000)
        mi=await pg.evaluate("()=>{const b=document.querySelector('[data-testid=mini-player-play-pause-button]'); if(!b) return null; const c=getComputedStyle(b); return {id:b.id,border:c.borderTopColor,bg:c.backgroundImage.slice(0,60),color:c.color}}")
        chk('mini follows neon+custom', mi and ('52, 211, 153' in (mi['border']+mi['color'])), mi)
        await pg.screenshot(path='/app/memory/tests/_t10_mini_neon.jpg',quality=40,clip={'x':0,'y':660,'width':390,'height':184})
        # persistence
        await pg.reload(); await pg.wait_for_timeout(3000)
        r=await pg.evaluate("()=>[[...document.documentElement.classList].filter(c=>c.startsWith('npc-')||c=='pp-col'),document.documentElement.style.getPropertyValue('--pp-c')]")
        chk('persist after reload', 'npc-neon' in r[0] and 'pp-col' in r[0] and r[1].strip()=='#34d399', r)
        # Settings appearance sync
        await pg.evaluate("navigate('settings')"); await pg.wait_for_timeout(1000)
        tabs=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid*=appearance]')].map(e=>e.dataset.testid)"); print('appearance tabs',tabs)
        t=[x for x in tabs if 'tab' in x]
        if t: await pg.locator(f'[data-testid="{t[0]}"]').first.click(); await pg.wait_for_timeout(800)
        sec=pg.locator('[data-testid="settings-player-controls"]')
        chk('settings-player-controls visible', await sec.count()>0 and await sec.is_visible())
        p1=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=settings-npc-style-]')].filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>e.dataset.testid)")
        chk('settings shows neon selected', p1==['settings-npc-style-neon'], p1)
        await pg.locator('[data-testid="settings-npc-style-prism"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-testid="settings-npc-sw-3b82f6"]').click(); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>[JSON.parse(localStorage.getItem('treesh_pp')), document.documentElement.classList.contains('npc-prism')]")
        chk('settings picker saves', r[0]['style']=='prism' and r[0]['color']=='#3b82f6' and r[1], r)
        chk('settings-np-idle toggle present', await pg.locator('[data-testid="settings-np-idle"]').count()>0)
        await sec.scroll_into_view_if_needed(); await pg.screenshot(path='/app/memory/tests/_t10_settings_pc.jpg',quality=40)
        await pg.evaluate("playSong(SONGS[3],SONGS); state.npOpen=true; renderNP();"); await pg.wait_for_timeout(1000)
        await pg.locator('[data-testid="np-style-btn"]').first.click(); await pg.wait_for_timeout(800)
        p2=await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=np-style-npc-style-]')].filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>e.dataset.testid)")
        chk('sheet in sync with settings', p2==['np-style-npc-style-prism'], p2)
        chk('no page errors', not errs, errs[:3])
        await pg.evaluate("localStorage.removeItem('treesh_pp')")
        await ctx.close(); await b.close()
    print('RESULT',ok,'pass',bad,'fail')
asyncio.run(main())
