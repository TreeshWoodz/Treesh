import asyncio, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
# T1: survey of mobile popup sheets (title, header, bars, duplicate header, close)
OPENERS = [
 ('songmenu', "()=>openSongMenu(SONGS[0].id)"),
 ('addpl', "()=>openAddToPlaylist(SONGS[0].id)"),
 ('pkOpen', "()=>pkOpen(SONGS[0].id)"),
 ('isLaunch', "()=>isLaunch()"),
 ('ixLaunch', "()=>ixLaunch()"),
 ('tcOpen', "()=>tcOpen()"),
 ('sbAuth', "()=>sbAuthOpen()"),
 ('changelog', "()=>clOpen()"),
 ('privacy', "()=>sxPrivacyOpen()"),
 ('support', "()=>tsOpen('support')"),
 ('friends', "()=>sxFriendsOpen()"),
 ('talents', "()=>tlPickOpen()"),
 ('navmore', "()=>openNavMore()"),
 ('eq', "()=>openEqualizer()"),
 ('whatsnew', "()=>wnOpen()"),
 ('parental', "()=>renderParentalModal()"),
]
M = r"""()=>{ const bd=[...document.querySelectorAll('.pm-bd')].pop(); if(!bd) return {none:true};
 const p=bd.querySelector(':scope > .pm-panel'); const top=p&&p.querySelector(':scope > .msh-top'); const body=p&&p.querySelector(':scope > .msh-scroll');
 const hd=document.querySelector('#app .gl-main > header'), nv=document.getElementById('mobile-nav');
 const hr=hd&&hd.getBoundingClientRect(), nr=nv&&nv.getBoundingClientRect(), pr=p.getBoundingClientRect();
 const vis=e=>{ if(!e.getClientRects().length) return false; const cs=getComputedStyle(e); return cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0; };
 const dup=[...p.querySelectorAll('[data-act$="close"],[aria-label="Close"],[aria-label="close"],[data-act="modal-close"]')].filter(b=>!b.closest('.msh-top')&&vis(b)&&!b.closest('.msh-hide')).map(b=>(b.dataset.testid||b.dataset.act||'')+'@'+Math.round(b.getBoundingClientRect().top));
 const navHit=nr&&document.elementFromPoint(nr.left+nr.width/2, nr.top+nr.height/2); const hdHit=hr&&document.elementFromPoint(hr.left+hr.width/2, hr.top+hr.height/2);
 const head2=body?[...body.querySelectorAll('h1,h2,h3')].filter(vis).slice(0,2).map(h=>h.textContent.trim().slice(0,40)):[];
 return {tid:bd.dataset.testid||p.dataset.testid, title:(p.querySelector('[data-testid=popup-title]')||{}).textContent, hasTop:!!top, hasBody:!!body,
  ic:top&&(top.querySelector('.msh-im img')?'img':(top.querySelector('.msh-ic')||{}).getAttribute?.('data-lucide')||'svg'),
  panelTop:Math.round(pr.top), panelBot:Math.round(pr.bottom), hdBot:hr&&Math.round(hr.bottom), nvTop:nr&&Math.round(nr.top), ih:innerHeight,
  navVisible:!!(navHit&&navHit.closest('#mobile-nav')), hdVisible:!!(hdHit&&hdHit.closest('header')), bg:getComputedStyle(p).backgroundColor,
  view:getComputedStyle(document.getElementById('view')).opacity, dup, head2, bodyScroll:body&&[body.scrollHeight,body.clientHeight], hiddenRow:!!p.querySelector('.msh-hide'),
  topTxtColor:top&&getComputedStyle(top.querySelector('.msh-t')).color };
}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE); ctx=await b.new_context(**p.devices['iPhone 13']); await ctx.add_init_script(init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(400)
        for name,js in OPENERS:
            try:
                await pg.evaluate(js); await pg.wait_for_timeout(1000)
                r=await pg.evaluate(M); print(name, json.dumps(r))
                await pg.screenshot(path=f'/tmp/t1p_{name}.jpg', quality=40)
                if not r.get('none'):
                    cl=pg.locator('.pm-bd [data-testid=popup-close]').last
                    if await cl.count(): await cl.click(); await pg.wait_for_timeout(800)
                    left=await pg.evaluate("()=>[document.querySelectorAll('.pm-bd').length, document.documentElement.classList.contains('msh-on'), getComputedStyle(document.getElementById('view')).opacity]")
                    print('  after close', left)
                    if left[0]: await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}"); await pg.wait_for_timeout(500)
            except Exception as e:
                print(name,'ERR',str(e)[:200]); await pg.evaluate("()=>{try{closeModal();closeModal2();}catch(e){}}")
        print('errors', errs[:5])
        await b.close()
asyncio.run(main())
