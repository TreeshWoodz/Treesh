U='https://music-catalog-sync.preview.emergentagent.com'
JS='''()=>{const out=[];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
document.querySelectorAll('html,body,main,.view,.drawer,.drawer *,.modal,.modal *,.g-body,main *,.gate,.gate *,.studio,.studio *,.topbar.menu-open *').forEach(e=>{if(!vis(e)||e.scrollWidth-e.clientWidth<2||!e.clientWidth)return;const o=getComputedStyle(e).overflowX;const guard=e.matches('html,body,main,.drawer,.drawer-body,.modal,.g-body,.g-split,#song-form,.st-body,.studio');if(e.matches('.hm-songs,.cat-tools,.md-secs,.roster,.ap-pics,.prs-list,.perf-chips,.view-seg,pre,#lyr-bar'))return;if(!guard&&!/auto|scroll/.test(o))return;
const R=e.getBoundingClientRect().left+e.clientLeft+e.clientWidth;const bad=[...e.querySelectorAll('*')].filter(c=>vis(c)&&c.getBoundingClientRect().right+e.scrollLeft>R+1&&!c.closest('.hm-songs,.cat-tools,.md-secs,.roster,.ap-pics')).slice(0,4).map(c=>c.tagName+'.'+String(c.className.baseVal??c.className).slice(0,30)+'#'+c.id+'+'+Math.round(c.getBoundingClientRect().right-R));
out.push((e.id||String(e.className).slice(0,40)||e.tagName)+' '+e.clientWidth+'<'+e.scrollWidth+' '+bad.join(' | '))});return [...new Set(out)]}'''
T=lambda t: page.locator(f'[data-testid="{t}"]').first
seen={}
async def chk(n,w):
    for l in await page.evaluate(JS):
        seen.setdefault(n+' :: '+l.split(' ')[0],[]).append(f'{w}: '+l)
await page.context.clear_cookies()
await page.request.post(U+'/api/github/session', data={'passcode':'TreeshMAD-test-2026'})
await page.goto(U+'/songcoder.html'); await page.wait_for_timeout(3500)
if await page.locator('.modal-wrap').count(): await page.locator('.modal-wrap button').last.click()
async def close():
    await page.keyboard.press('Escape'); await page.wait_for_timeout(200)
    await page.evaluate("const g=document.querySelector('#gs-wrap');if(g)g.remove()")
    for _ in range(2):
        for s in ['.modal-wrap button','.drawer [data-close]']:
            b=page.locator(s).first
            if await b.count():
                try: await b.click(timeout=1500)
                except Exception: pass
                await page.wait_for_timeout(250)
for w,h in [(320,640),(390,844),(768,1024),(1440,800)]:
    await page.set_viewport_size({'width':w,'height':h}); await page.wait_for_timeout(400)
    for v in ['home','catalog','artists','models','blog','whatsnew','moderation','compose','projects']:
        ok=await page.evaluate("v=>{const b=document.querySelector(`.tab[data-view=${v}]`)||document.querySelector(`[data-view=${v}]:not(body)`)||document.querySelector(`[data-home=${v}]`);if(b)b.click();return !!b}",v)
        await page.wait_for_timeout(700)
        if not ok and w==320: print('no nav',v)
        await chk(v,w)
        if v=='compose':
            for s in ['media','details','lyrics','publish']:
                await page.evaluate("s=>{const b=document.querySelector(`[data-testid=step-${s}-btn]`);b&&b.click()}",s); await page.wait_for_timeout(450); await chk('compose-'+s,w)
    for name,sel in [('settings','#open-settings'),('settings','[data-testid=open-settings-btn]'),('drafts','#open-drafts'),('prs','#open-prs'),('review','[data-testid=open-review-btn]'),('artist','[data-testid=artist-edit-btn]'),('search','[data-testid=open-global-search-btn]'),('model','[data-testid=model-edit-btn]'),('newartist','[data-testid=new-artist-btn]')]:
        n=await page.evaluate("s=>{if(s.includes('artist'))document.querySelector('.tab[data-view=artists]').click();const b=document.querySelector(s);if(b)b.click();return !!b}",sel)
        await page.wait_for_timeout(900)
        if n and await page.locator('.drawer,.modal').count(): await chk(name,w)
        elif w==320: print('not opened',name,sel)
        if name=='settings' and n and await page.locator('.drawer').count(): await page.screenshot(path=f'/tmp/set{w}.jpeg',type='jpeg',quality=35)
        await close()
for w in (320,390):
    await page.set_viewport_size({'width':w,'height':760})
    await page.evaluate("document.querySelector('.tab[data-view=home]').click();document.querySelector('[data-home=moderation]').click()"); await page.wait_for_timeout(900)
    if await T('moderation-email-input').count():
        await T('moderation-email-input').fill('sav@example.com'); await chk('modlogin',w); await T('moderation-password-input').fill('staffpass1'); await T('moderation-connect-btn').click(); await page.wait_for_timeout(1500)
    await T('moderation-user-loudleo').click(); await page.wait_for_timeout(1000)
    for k in ['ban','limits','profile','verify','role','stars','delete']:
        await page.locator(f'[data-testid="moderation-tool-{k}"] summary').click(); await page.wait_for_timeout(200); await chk('mod-'+k,w)
    await close()
await page.context.clear_cookies(); await page.request.post(U+'/api/github/account/signup',data={'name':'Overflow Test Person','email':'ovf@x.co','password':'longpass1'})
for w in (320,390):
    await page.set_viewport_size({'width':w,'height':700}); await page.goto('about:blank'); await page.goto(U+'/songcoder.html'); await page.wait_for_timeout(2500); await chk('apphome',w)
    await T('gate-apply-btn').click(); await page.wait_for_timeout(300); await chk('pick',w)
    await T('apply-model-btn').click(); await page.wait_for_timeout(400); await chk('form1',w)
    if w==320:
        await T('apply-photos-link-btn').click(); await T('apply-link-input').fill('https://picsum.photos/300/400'); await T('apply-link-add-btn').click()
    for k in range(2,7):
        await page.wait_for_timeout(300)
        for f,x in (('apply-name-input','Nova'),('apply-height-input',"5'10")):
            if await T(f).count(): await T(f).fill(x)
        await T('apply-next-btn').click(); await page.wait_for_timeout(500); await chk('form'+str(k),w)
        if not await T('apply-next-btn').count(): break
await page.context.clear_cookies(); await page.goto('about:blank'); await page.goto(U+'/songcoder.html'); await page.wait_for_timeout(2000); await page.set_viewport_size({'width':320,'height':640}); await page.wait_for_timeout(300); await chk('signin',320)
print('PROBLEMS',len(seen))
for k,v in seen.items(): print(k,'\n    ','\n     '.join(v))
