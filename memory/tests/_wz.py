import asyncio, sys
from _t43h import async_playwright, EXE, open_ctx
from _vs import MK
R=[]
def ck(n,c,x=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x)
async def run(p,b,mob):
  k='m' if mob else 'd'; print('==',k); ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate; w=pg.wait_for_timeout
  async def shot(n): await pg.screenshot(path=f'/tmp/w_{n}_{k}.jpg',type='jpeg',quality=55)
  T=lambda t: pg.locator(f'[data-testid="{t}"]')
  ck('chameleon off by default', await ev("state.chame===false&&!document.documentElement.classList.contains('chame-on')"))
  await ev("SONGS.slice(0,30).forEach((s,i)=>{ if(i%5!==4) state.playCounts[s.id]=1+(i*7)%40; }); wzSave({onHome:true}); state.playLog=[0,1,2].map(d=>({id:SONGS[0].id,ts:Date.now()-d*864e5})); renderView()"); await w(3000)
  ck('home card', await T('woodz-open').is_visible()); await T('woodz-open').scroll_into_view_if_needed(); await w(600); await shot('home')
  await T('woodz-open').click(); await w(900); ck('intro first time', await T('woodz-intro').is_visible()); await shot('intro'); await T('woodz-intro-start').click(); await w(2500); await shot('forest')
  ck('trees+streak', await ev("[WZ.trees.length,wzStreak()]")==[24,3], await ev("[WZ.trees.length,wzStreak(),WZ.groves.length]"))
  x0=await ev("WZ.cx"); bx=await T('woodz-canvas').bounding_box(); cy=bx['height']*.45; await pg.mouse.move(bx['width']*.8,cy); await pg.mouse.down(); await pg.mouse.move(bx['width']*.2,cy,steps=6); await pg.mouse.up(); await w(300); ck('drag pans', await ev("WZ.cx")>x0+40)
  st=await ev("state.stars.points||0"); await ev("(()=>{const f=WZ.flies[2]; WZ.vx=0; WZ.cx=f.x;})()"); await w(400)
  h=await ev("(()=>{const f=WZ.hits.find(h=>h.k==='fly'); return f&&[f.x,f.y]})()"); await pg.mouse.click(*h); await w(300); ck('firefly caught + stars', await ev("WZ.flies.filter(f=>f.got).length")==1 and await ev("state.stars.points")==st+2)
  await T('woodz-daily-gift').click(); await w(700); ck('gift card', await T('woodz-gift-card').is_visible()); await shot('gift')
  await T('woodz-play-song').click(); await w(500); gid=await ev("wzGift().id"); ck('gift plays', await ev("curSong().id")==gid)
  st=await ev("state.stars.points"); await ev("bumpPlayCount(curSong().id)"); await w(1500); ck('bloom planted +15', await ev("wzGift().done") and await ev("state.stars.points")>=st+15); await shot('play')
  await T('woodz-list').click(); await w(500); await shot('list'); await pg.locator('.wz-li').first.click(); await w(1300); ck('visit opens tree', await T('woodz-tree-card').is_visible()); await pg.keyboard.press('Escape'); ck('esc closes card', await T('woodz-tree-card').count()==0 and await T('woodz').count()==1)
  await T('woodz-postcard').click(); await w(2500); ck('postcard', await ev("(document.querySelector('.wz-post')||{}).naturalWidth")==1080); await shot('post'); await pg.keyboard.press('Escape')
  fps=await ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++; performance.now()-t<1500?requestAnimationFrame(f):r(Math.round(n/1.5))};f()})"); print('  fps(headless)',fps, await ev("(()=>{const x=document.getElementById('wz-cv').getContext('2d'),t=performance.now();for(let i=0;i<20;i++)wzDraw(x,WZ.W,WZ.H,i/9,60);return (performance.now()-t)/20})()"),'ms/draw')
  await pg.go_back(); await w(900); ck('back closes', await T('woodz').count()==0)
  await ev("navigate('game')"); await w(2800); ck('game page card', await T('woodz-open').is_visible()); await shot('game')
  await ev("wzSave({onHome:false}); navigate('library')"); await w(800); ck('home card can be off', await T('woodz-open').count()==0)
  # album
  await ev("if(audio)audio.pause(); albOpen('love: the experience')"); await w(4500); await shot('album'); r=await ev("[...document.querySelectorAll('.albr-d')].map(e=>e.textContent)"); ck('track lengths', all(r), r)
  await T('album-details').scroll_into_view_if_needed(); await w(500); await shot('album2'); ck('no overflow', await ev("document.documentElement.scrollWidth<=innerWidth+1"))
  await T('album-filter').fill('zzzz'); ck('filter empty', await T('album-filter-empty').is_visible()); await T('album-filter').fill(''); await T('album-sort-az').click()
  await pg.locator('.albr').last.click(); await w(800); q=await ev("[curSong().id,document.querySelector('.albr.is-now')?.dataset.id,[...document.querySelectorAll('.albr')].map(e=>e.dataset.id)]"); ck('sorted now-playing row', q[0]==q[1] and len(set(q[2]))==2,q)
  await pg.locator('.albw-m').first.click(); await w(800); ck('row menu', await ev("!!document.querySelector('.pm-bd,#ctx .pm-panel,[data-testid*=\"song-menu\"]')")); await ev("closeModal()")
  # lyrics
  await ev("const s=SONGS.find(x=>Array.isArray(x.lyrics)&&x.lyrics.length>20&&x.lyrics[3]&&x.lyrics[3].t!=null); playSong(s,SONGS); state.npOpen=true; state.showLyrics=true; renderNP()"); await w(1500)
  await ev("state.lyricSelect=true; state.lyricSel=[]; refreshLyricsRegion()"); await w(400); ids=await ev("[...document.querySelectorAll('[data-act=lyric-toggle-sel]')].map(e=>+e.dataset.i)")
  await T(f'lyric-sel-{ids[1]}').click(); await T(f'lyric-sel-{ids[4]}').click(modifiers=['Shift']); await w(400); n=await ev("state.lyricSel.length"); ck('shift range',n==4,n)
  await T('lyric-select-favorite').click(); await w(500); ck('bulk favorite', await ev("state.lyricSel.every(i=>isFavLyric(curSong().id,i))") and await ev("document.querySelector('.lsel-fav').classList.contains('on')")); await w(3500); await shot('sel')
  g=await ev("(()=>{const a=document.querySelector('#np-lyrics').getBoundingClientRect(),b=document.querySelector('.lsel-dock').getBoundingClientRect();return [a.bottom,b.top,b.bottom,b.right]})()"); ck('dock never covers lyrics', g[0]<=g[1]+1,g)
  await T('lyric-select-favorite').click(); await w(300); ck('bulk unfavorite', await ev("state.lyricSel.every(i=>!isFavLyric(curSong().id,i))")); await T('lyric-select-all').click(); await w(300); ck('select all', await ev("state.lyricSel.length")>=len(ids)-2, await ev("state.lyricSel.length")); await T('lyrics-select-cancel').click(); await w(400); ck('done', await ev("!state.lyricSelect&&!document.querySelector('.lsel-dock')"))
  await ev("closeNP()")
  # photocap, real file picker
  await ev("openImageStudioFree()"); await w(500); await T('is-mode-video').click(); await w(400); u=await ev(MK,2); import base64
  raw=await ev("async u=>{const a=new Uint8Array(await (await fetch(u)).arrayBuffer()); let s=''; for(const c of a) s+=String.fromCharCode(c); return btoa(s)}",u); png=await ev("(()=>{const c=document.createElement('canvas');c.width=300;c.height=400;const x=c.getContext('2d');x.fillStyle='#f60';x.fillRect(0,0,300,400);return c.toDataURL('image/png').split(',')[1]})()")
  V={'name':'clip.webm','mimeType':'video/webm','buffer':base64.b64decode(raw)}; P={'name':'pic.png','mimeType':'image/png','buffer':base64.b64decode(png)}; X={'name':'notes.txt','mimeType':'text/plain','buffer':b'hi'}
  async with pg.expect_file_chooser() as fc: await T('vs-new-import').click()
  await (await fc.value).set_files([V,P,X]); await w(2500); ck('import keeps good files', await ev("_vs.p.clips.length")==2 and await ev("document.getElementById('vs-busy').hidden"))
  await ev("vsAddSong(vsSongs()[0].id)"); await w(4000); wv=await ev("[...document.querySelectorAll('.vs-clip.k-audio')].map(c=>{const a=c.getBoundingClientRect(),s=c.querySelector('.vs-wave');return s?[s.getBoundingClientRect().width,a.width]:0})"); ck('waveform fills clip', wv and wv[0] and wv[0][0]>wv[0][1]-6,wv)
  await T('vs-add-track').click(); await w(300); await shot('trk'); n=await ev("_vs.p.tracks.length"); await T('vs-track-add-video').click(); await w(200); ck('add track', await ev("_vs.p.tracks.length")==n+1)
  for t in ['memories','recap']:
    await ev("t=>vsTplApply(t)",t); await w(1500); ck('template '+t, await ev("_vs.p.clips.filter(c=>c.kind!=='audio').length")>=4, await ev("[_vs.p.ar,document.getElementById('vs-cv').width,document.getElementById('vs-cv').height]"))
  await shot('vs'); await T('vs-close').click(); await w(500); await ev("closeModal()")
  ck('no page errors', not [e for e in errs if 'PAGEERR' in e or 'Error' in e and 'Failed to load' not in e], errs[:4])
  pg2=await ctx.new_page(); await pg2.goto('http://localhost:3000/_sbtest.html?studio=photocap'); await pg2.wait_for_timeout(7000); ck('studio link opens PhotoCap', await pg2.evaluate("!!document.querySelector('.isa')")); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required']); await run(p,b,sys.argv[1]=='m'); await b.close(); print('RESULT',sum(R),'/',len(R))
asyncio.run(main())
