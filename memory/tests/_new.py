import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
S=Image.new('RGB',(6*250,2*440),'white'); n=0
async def main():
  global n
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); er=[]
    async def ctx(prof):
      c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script((init(db(),'ua1','a@test.com',PROF) if prof else "localStorage.clear()")+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); return g
    async def shot(g):
      global n; await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB').resize((245,435)),(n%6*250,n//6*440)); n+=1
    try:
      g=await ctx(False); await g.wait_for_timeout(350); print('first px',(await g.evaluate("[getComputedStyle(document.documentElement).backgroundColor,!!document.getElementById('app-splash')]")))
      await g.wait_for_selector('[data-testid=onboarding]',timeout=30000,state='attached'); print('splash still up when welcome mounts',await g.evaluate("!!document.getElementById('app-splash')")); await g.wait_for_timeout(420); await shot(g); await g.wait_for_timeout(1700); await shot(g)
      await g.locator('[data-testid=onboarding-skip]').click(); await g.wait_for_timeout(420); await shot(g); await g.wait_for_timeout(1300); print('welcome gone',await g.evaluate("!document.querySelector('.obx')"))
      g=await ctx(True); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=40000); await g.wait_for_timeout(800)
      await g.evaluate("closeModal();wnOpen('player')"); await g.wait_for_timeout(900); await shot(g); print('wn',await g.evaluate("(()=>{const p=document.querySelector('#modal .pm-panel').getBoundingClientRect(),f=document.querySelector('.wnm-f').getBoundingClientRect(),x=document.querySelector('.wnm-x').getBoundingClientRect();return [p.top>=0,p.bottom<=innerHeight,f.bottom<=p.bottom+1,x.right<=p.right]})()")); await g.locator('[data-testid=wn-ack]').click(); await g.wait_for_timeout(400)
      for v in ['artists','library','studios']:
        await g.locator(f'#mobile-nav [data-view={v}]').first.click(); await g.wait_for_timeout(900); print(v,await g.evaluate("[state.view,[...document.querySelectorAll('#view > *, #view > * > *')].filter(e=>getComputedStyle(e).opacity==='0'&&e.getClientRects().length).length]"))
      await g.evaluate("()=>{const s=SONGS.find(s=>/Still I Rise/.test(s.title));playSong(s);state.npOpen=true;state.showLyrics=true;renderNP()}"); await g.wait_for_timeout(1300); await shot(g); O="(()=>{const o=document.querySelectorAll('#np [data-testid=lyrics-tools-menu-button]'),s=document.querySelector('#np [data-testid=np-style-btn]');return [o.length,o[0]&&o[0].nextElementSibling===s,o[0]&&o[0].innerText.trim()]})()"; print('opt',await g.evaluate(O)); await g.locator('#np .tw-opt').click(); await g.wait_for_timeout(500); print('opens menu',await g.evaluate("!!document.querySelector('#lyric-pop')")); await g.evaluate("closeLyricPop();document.documentElement.classList.add('btn-titles')"); print('titled',await g.evaluate(O)); await g.evaluate("closeNP()"); await g.wait_for_timeout(700)
      print('sbuser',await g.evaluate("[!!sbUser(),(state.profile||{}).username]"))
      await g.evaluate("""()=>{state.profile.space=spNorm({theme:'neon',bg:{type:'pattern',color:'#050515',pattern:'grid',pc:'#00f0ff'},card:{style:'neon',tint:'#070720'},order:['about','details','interests','blog','wall','video','photos','music'],about:'hi',x:{headline:'Living loud',marquee:'New single out Friday',fx:'stars',nm:'rainbow',d:{status:'Single',home:'Atlanta'},i:{music:'R&B, trap',heroes:'Mom'},video:'https://youtu.be/dQw4w9WgXcQ',blog:[{id:'a',t:'First post',x:'Hello <b>world</b>',ts:Date.now()}]}});openProfile()}"""); await g.wait_for_timeout(1800); await shot(g)
      print('prof',await g.evaluate("[...document.querySelectorAll('#profile-panel [data-testid^=profile-section-],#profile-panel .myx-dr')].map(e=>e.dataset.testid||e.className)")); await g.evaluate("document.querySelector('[data-testid=profile-section-details]').scrollIntoView()"); await g.wait_for_timeout(500); await shot(g); await g.evaluate("document.querySelector('[data-testid=profile-section-wall]').scrollIntoView()"); await g.wait_for_timeout(500)
      if await g.locator('[data-testid=wall-input]').count():
        await g.locator('[data-testid=wall-input]').fill('First! <img src=x>'); await g.locator('[data-testid=wall-send]').click(); await g.wait_for_timeout(1200); print('comments',await g.evaluate("[document.querySelectorAll('.myx-c').length,document.querySelectorAll('.myx-c p img').length]"))
      await shot(g); await g.evaluate("spEdOpen('extras')"); await g.wait_for_timeout(700); await g.locator('[data-testid=editor-x-headline]').fill('New headline'); await g.wait_for_timeout(500); await shot(g); await g.evaluate("document.querySelector('[data-testid=editor-tab-media]').click()"); await g.wait_for_timeout(300); await g.locator('[data-testid=editor-blog-add]').click(); await g.locator('[data-testid=editor-blog-0-title]').fill('Two'); await g.wait_for_timeout(400); await shot(g); await g.locator('[data-testid=editor-save-profile-style-button]').click(); await g.wait_for_timeout(900); print('saved',await g.evaluate("[state.profile.space.x.headline,state.profile.space.x.blog.map(b=>b.t),sxSnapshot().space.x.headline]"))
    except Exception as e: print('STOP',str(e)[:500])
    print('ERR',er[:4]); S.save('shots/new.png'); await b.close()
asyncio.run(main())
