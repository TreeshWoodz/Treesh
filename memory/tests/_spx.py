import asyncio,sys,struct,math
from _t43h import async_playwright, EXE, init, db, PROF
R=[]
def ck(n,c,x=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x)
def wav(bpm,sec=40):
    sr=22050; n=sr*sec; T=60/bpm; d=bytearray()
    for i in range(n):
        t=(i/sr-.2); b=t%T if t>0 else 9; v=math.sin(2*math.pi*60*b)*math.exp(-b*18)*.8 if b<.4 else 0
        h=(t+T/2)%T if t>0 else 9; v+=(((i*7919)%200)/100-1)*math.exp(-h*90)*.2 if h<.1 else 0
        d+=struct.pack('<h',int(max(-1,min(1,v))*30000))
    return b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,sr,sr*2,2,16)+b'data'+struct.pack('<I',len(d))+bytes(d)
W1,W2=wav(124),wav(100)
async def run(p,b,mob,eng):
  k=eng+('m' if mob else 'd'); print('==',k)
  vp=p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}}
  ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',PROF)); pg=await ctx.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:250])); reqs=[]; pg.on('request',lambda r:reqs.append(r.url) if 'spinxi' in r.url else None)
  await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(8000); ev=pg.evaluate; w=pg.wait_for_timeout; T=lambda t: pg.locator(f'[data-testid="{t}"]')
  shot=lambda n: pg.screenshot(path=f'/tmp/x_{n}_{k}.png')
  try: await ev("closeModal()")
  except Exception: pass
  ck('not downloaded before opening', not reqs and await ev("typeof SPX==='undefined'"))
  await ev("navigate('studios')"); await w(1200); await T('studios-open-spinxi').scroll_into_view_if_needed(); await w(500); await shot('card'); await T('studios-open-spinxi').click(); await w(1800)
  if mob:
    ck('portrait asks to rotate', await T('spinxi-rotate').is_visible()); await shot('rot'); await pg.set_viewport_size({'width':844,'height':390}); await w(700); ck('landscape opens', not await T('spinxi-rotate').is_visible())
  ck('guide first time', await T('spinxi-guide').is_visible()); await shot('guide'); await T('spinxi-guide-close').click()
  ck('simple by default', not await T('spinxi-tab-a-loop').is_visible() and not await pg.locator('.spx-ch').first.is_visible())
  await T('spinxi-settings').click(); await T('spinxi-mode-full').click(); ck('show everything', await T('spinxi-show-pads').get_attribute('aria-checked')=='true'); await T('spinxi-settings-sheet-close').click()
  async def vw(n):
    if mob: await T('spinxi-view-'+n).click(); await w(200)
  await T('spinxi-load-a').click(); await w(400); ck('treesh songs listed', await pg.locator('.spx-li').count()>10); await shot('lib'); await T('spinxi-lib-mine').click()
  async with pg.expect_file_chooser() as fc: await T('spinxi-add-audio').click()
  await (await fc.value).set_files([{'name':'One.wav','mimeType':'audio/wav','buffer':W1},{'name':'Two.wav','mimeType':'audio/wav','buffer':W2}]); await w(500)
  await pg.locator('.spx-li',has_text='One').locator('.spx-to.is-a').click(); await w(4000); await T('spinxi-load-b').click(); await T('spinxi-lib-mine').click(); await pg.locator('.spx-li',has_text='Two').locator('.spx-to.is-b').click(); await w(4000)
  bp=await ev("[SPX.d.a.bpm,SPX.d.b.bpm]"); ck('bpm detected',abs(bp[0]-124)<.6 and abs(bp[1]-100)<.6,bp)
  await T('spinxi-play-a').click(); await w(1500); ck('plays with sound', await ev("spxPos('a')")>.8 and await ev("SPX.d.a.vu")>.05, await ev("[spxPos('a'),SPX.d.a.vu,SPX.ac.state]"))
  await T('spinxi-sync-b').click(); await T('spinxi-play-b').click(); await w(2500); ph=await ev("(()=>{const f=k=>{const d=SPX.d[k];return (((spxPos(k)-d.off)*d.bpm/60)%1+1)%1};let x=Math.abs(f('a')-f('b'));return [Math.min(x,1-x),SPX.d.b.bpm*SPX.d.b.rate,SPX.d.a.bpm*SPX.d.a.rate]})()"); ck('beats synced',abs(ph[1]-ph[2])<.2 and ph[0]<.12,ph)
  await shot('mix')
  bx=await T('spinxi-xf').bounding_box(); await pg.mouse.move(bx['x']+bx['width']/2,bx['y']+9); await pg.mouse.down(); await pg.mouse.move(bx['x']+bx['width'],bx['y']+9,steps=5); await pg.mouse.up(); await w(200); ck('crossfader silences A', await ev("SPX.v.xf")==1 and await ev("SPX.d.a.n.xf.gain.value")<.02); await T('spinxi-xf').dblclick(); ck('double tap resets', await ev("SPX.v.xf")==0)
  await vw('pads'); await T('spinxi-tab-a-loop').click(); await T('spinxi-loop-a-1').click(); await w(1500); ck('loop holds', await ev("(()=>{const l=SPX.d.a.loop,p=spxPos('a');return l&&p>=l[0]-.05&&p<=l[1]+.05})()")); await T('spinxi-loop-a-0').click()
  await T('spinxi-tab-a-fx').click(); await shot('fx')
  for f in ['echo','reverb','flanger','gate','crush','phone']: await T(f'spinxi-fx-a-{f}').click(); await w(120)
  ck('effects', await ev("SPX.d.a.fx")=='phone'); await T('spinxi-fx-a-phone').click(); ck('fx off', await ev("SPX.d.a.fx")=='')
  await T('spinxi-tab-b-smp').click()
  for i in range(8): await T(f'spinxi-smp-b-{i}').click()
  await T('spinxi-tab-a-cue').click(); await T('spinxi-hot-a-0').click(); c=await ev("SPX.d.a.cues[0]"); await w(1200); await T('spinxi-hot-a-0').click(); await w(150); ck('hot cue jumps', abs(await ev("spxPos('a')")-c)<.5)
  await vw('deck'); ck('settings never pops up by itself', await T('spinxi-settings-sheet').count()==0); j=await T('spinxi-platter-a').bounding_box(); cx,cy=j['x']+j['width']/2,j['y']+j['height']/2; r=j['width']*.35; p0=await ev("spxPos('a')"); await pg.mouse.move(cx+r,cy); await pg.mouse.down()
  for i in range(1,13): await pg.mouse.move(cx+r*math.cos(-i*.13),cy+r*math.sin(-i*.13)); await w(16)
  await w(120); p1=await ev("spxPos('a')"); await pg.mouse.up(); ck('scratch moves back',p1<p0+.1,[p0,p1])
  rec=await ev("!!window.MediaRecorder")
  if rec: await T('spinxi-record').click(); await w(1500); await T('spinxi-record').click(); await w(900); ck('recording', await T('spinxi-mix-download').is_visible() and await ev("SPX.mix.size")>2000); await T('spinxi-mix-close').click()
  ov=await ev("[...document.querySelectorAll('.spx-app *:not(.spx-vin):not(.spx-vin *)')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1)}).map(e=>e.className).slice(0,5)"); ck('fits the screen',not ov,ov)
  if not mob: ck('knobs do not overlap', await ev("[...document.querySelectorAll('.spx-ch')].every(c=>{const L=[...c.children].map(e=>e.getBoundingClientRect());return L.every((r,i)=>!i||r.top>=L[i-1].bottom-1)&&L[L.length-1].bottom<=c.parentElement.querySelector('.spx-xf').getBoundingClientRect().top+1})"))
  await ev("SPX.d.a.sure=1;spxLoad('a',spxTracks()[0])"); await w(9000); ck('treesh song loads', await ev("SPX.d.a.tr.id===spxTracks()[0].id&&SPX.d.a.bpm>0"), await ev("[SPX.d.a.tr.t,SPX.d.a.bpm]")); await shot('song')
  await ev("spxClose()"); await w(400); ck('closes clean', await T('spinxi').count()==0 and await ev("SPX===null&&getComputedStyle(document.getElementById('app')).visibility==='visible'"))
  if mob: await pg.set_viewport_size({'width':390,'height':664})
  if eng=='c':
    s=await ev("[SONGS[5].id,SONGS[5].title,Object.values(ARTIST_BY_ID)[2].id,Object.values(ARTIST_BY_ID)[2].name,albAll()[0].key]")
    async def rs(): await ev("(()=>{try{ntcClose();closeModal();if(state.npOpen)closeNP()}catch(e){} navigate('library')})()"); await w(500)
    async def tap(js): await rs(); await ev(js); await w(1700)
    await tap(f"(()=>{{toast('Added to Liked',SONGS[5].title);ntGo(ntAll()[0].id)}})()"); ck('app note opens song', await ev("state.npOpen&&curSong().id")==s[0])
    for q,c in [(f"?song={s[0]}",f"state.npOpen&&curSong().id==='{s[0]}'"),(f"?artist={s[2]}",f"state.view==='artist'&&state.param==='{s[2]}'"),(f"?album={s[4]}","state.view==='album'"),("?game=sonoku","state.view==='gamepage'&&state.param==='sonoku'"),("#/studios","state.view==='studios'"),("?studio=spinxi","!!document.getElementById('spx')")]:
      await tap(f"puOpen({q!r})"); ck('link '+q[:18], await ev(c))
    await ev("window.spxClose&&spxClose()"); await rs()
    await ev(f"(()=>{{ntAll().unshift({{id:'o987',sid:987,src:'online',kind:'news',t:Date.now(),read:false,title:'New',body:'x',url:'https://treesh.app/?artist={s[2]}'}});puOpen('./?nt=o987')}})()"); await w(2500); ck('push opens its target', await ev("state.view==='artist'"))
    await rs(); await ev(f"caches.open('treesh-tap').then(c=>c.put('tap',new Response(JSON.stringify({{id:'z1',url:location.origin+'/?song={s[0]}',t:Date.now()}})))).then(puPending)"); await w(1500); ck('missed tap recovered', await ev("state.npOpen&&curSong().id")==s[0])
  ck('no page errors',not E,E[:3]); await ctx.close()
async def main():
  async with async_playwright() as p:
    eng=sys.argv[1]; b=await (p.webkit.launch() if eng=='w' else p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required']))
    for m in (True,False):
      try: await run(p,b,m,eng)
      except Exception as e: ck('RUN',False,str(e)[:500])
    print('RESULT',sum(R),'/',len(R)); await b.close()
if __name__=="__main__": asyncio.run(main())
