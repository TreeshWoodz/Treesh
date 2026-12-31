import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
# fake mic: an oscillator that sings the current target note (+off semitones), through a real MediaStream
MIC=r"""window.__off=0;window.__mute=false;navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain(),d=c.createMediaStreamDestination();o.type='sawtooth';o.connect(g);g.connect(d);g.gain.value=.2;o.frequency.value=220;o.start();window.__iv=setInterval(()=>{const R=KK.run,N=KK.map&&KK.map.notes;if(!R||!N){g.gain.value=.2;return}const u=R.t-kkSet().lag/1000+.03,n=N.find(n=>n.s<=u&&n.e>=u);g.gain.value=n&&!__mute?.2:0;if(n)o.frequency.value=440*Math.pow(2,(n.m+__off-69)/12)},15);return d.stream};"""
S=Image.new('RGB',(5*420,900),'white'); n=0
async def main():
  global n
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required']); c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}');"+MIC)
    g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:250])); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("closeModal();LS.set('treesh_karaoke_set',{lag:40});state.view='game';renderView()"); await g.wait_for_timeout(900)
    async def shot():
      global n; await g.screenshot(path='shots/z9.png'); S.paste(Image.open('shots/z9.png').convert('RGB'),(n*420,0)); n+=1; S.save('shots/kk.png')
    t=lambda i:g.locator(f'[data-testid="{i}"]').first
    print('order',await g.evaluate("[...document.querySelectorAll('[data-testid^=game-hero-]')].map(e=>e.dataset.testid)"))
    await t('game-hero-karaoke').click(); await g.wait_for_timeout(700); print('songs',await g.locator('.kk-song').count()); await shot()
    await t('kk-search').fill('cherry'); await g.wait_for_timeout(300); await g.locator('.kk-song').first.click(); await t('kk-mic-on').click(); await g.wait_for_timeout(1200); print('note',await t('kk-note').inner_text())
    await t('kk-level-normal').click(); await g.wait_for_function("KK.map||KK.err",timeout=60000); print('map',await g.evaluate("[KK.err,KK.map&&KK.map.notes.length,KK.map&&KK.map.notes.filter(n=>!n.g).length,KK.map&&KK.map.lines.length]")); await shot()
    for off,mute in ((0,False),(6,False),(0,True)):
      await g.evaluate("([o,m])=>{__off=o;__mute=m}",[off,mute]); await t('kk-start').click(); await g.evaluate("KK.a.currentTime=20"); await g.wait_for_timeout(14000)
      print('off',off,'mute',mute,await g.evaluate("[kkPct(KK.run),KK.run.seen,KK.run.score,KK.run.max,KK.a.currentTime,document.getElementById('kk-l1').textContent]"))
      if off==0 and not mute: await shot()
      if mute: break
      await g.evaluate("kkStop();kkSetup(KK.song)"); await g.wait_for_timeout(500)
    await g.evaluate("__mute=false;KK.run.n.forEach((q,i)=>{if(!q.k){q.k=1;q.x=.9;q.w=1;KK.run.seen++}});KK.a.currentTime=KK.a.duration-1"); await g.wait_for_selector('[data-testid=kk-results]',timeout=20000); await g.wait_for_timeout(900); print('end',await t('kk-accuracy').inner_text(),await t('kk-saved').inner_text()); await shot(); await t('kk-next').click(); await t('kk-close').click()
    print('stats',await g.evaluate("[kkStats().plays,/Karaoke/.test(profileStatsHtml()),!!KK.mic,document.getElementById('kk-root')]"))
    await g.evaluate("playSong(SONGS.find(s=>/cherry/i.test(s.title)),SONGS);state.npOpen=true;state.showLyrics=true;state.karaoke=true;renderNP()"); await g.wait_for_timeout(1800); B=g.locator('[data-testid^=toggle-kar-sing-button]:visible'); print('player btn',await B.count(),await g.evaluate("[...document.querySelectorAll('[data-testid^=toggle-kar-sing]')].length"))
    if await B.count(): await B.first.click()
    else: await g.evaluate("kkSingTap()")
    await t('kk-mic-on').click(); await g.wait_for_timeout(900); await g.wait_for_function("KK.map"); await t('kk-start').click(); await g.evaluate("audio.currentTime=20"); await g.wait_for_timeout(9000); print('sing',await g.evaluate("[KK.view,!!document.getElementById('kk-lane'),KK.run&&KK.run.seen,KK.run&&kkPct(KK.run),document.getElementById('kk-lane').getBoundingClientRect().height|0]")); await shot()
    await g.evaluate("kkSingTap()"); await g.wait_for_timeout(500); print('off',await g.evaluate("[KK.view,!!document.getElementById('kk-lane'),!!KK.mic,!audio.paused]")); await b.close()
asyncio.run(main())
