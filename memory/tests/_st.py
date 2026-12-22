import asyncio,sys
from _t43h import async_playwright, EXE, open_ctx
R=[]
def ck(n,c,x=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x if not c else '')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (True,False):
      k='m' if mob else 'd'; print('==',k); ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate; w=pg.wait_for_timeout; T=lambda t: pg.locator(f'[data-testid="{t}"]')
      async def shot(n): await pg.screenshot(path=f'/tmp/st_{n}_{k}.jpg',type='jpeg',quality=50)
      await ev("navigate('game')"); await w(600); await ev("openGameInfo('sonoku')"); await w(700); await ev("openGameFrame('sonoku')"); await w(900); await pg.go_back(); await w(1200); ck('back closes game, page visible', await ev("!state.gameFrame&&state.param==='sonoku'&&document.getElementById('view').innerText.length>100"))
      await shot('game'); await ev("location.hash='#/game/frea'"); await w(900); ck('game link', await T('game-page').count()==1 and await ev("state.param")=='frea'); await pg.reload(); await w(5500); ck('game link reload', await T('game-page').count()==1); await ev("closeModal();navigate('gamepage','zzz')"); await w(500); ck('missing game', await T('game-not-found').is_visible())
      if mob: await pg.set_viewport_size({'width':320,'height':568}); await w(600); ck('320 no overflow', await ev("document.documentElement.scrollWidth<=320"), await ev("document.documentElement.scrollWidth")); await pg.set_viewport_size({'width':390,'height':664}); await w(400)
      await T('open-settings-button').click(); await w(1000); await shot('hub'); ck('menu', await T('settings-menu').is_visible())
      seen=[]
      for t in ['appearance','audio','lyrics','layout','alerts','voice','access','account','system']:
        await T('settings-tab-'+t).click(); await w(350); s=await ev("[...document.querySelectorAll('.st-sec')].map(e=>e.dataset.setk)"); seen+=s; print('  ',t,s); ck(t+' has sections',s and await ev("document.documentElement.scrollWidth<=innerWidth"))
        if t=='lyrics': await shot('lyr')
        if mob: await T('settings-back').click(); await w(250)
      ck('no duplicates',len(seen)==len(set(seen)),seen)
      await T('settings-tab-appearance').click(); await w(300); await T('settings-sec-chameleon-row').click(); await T('settings-chameleon-toggle').click(); await w(200); ck('toggle works', await ev("state.chame")); await T('settings-chameleon-toggle').click()
      await T('settings-sec-glass').click(); await w(300); await shot('open'); 
      if mob: await w(500); await pg.go_back(); await w(800); ck('phone back to menu', await ev("state.view==='settings'&&state.settingsTab==='hub'"))
      await T('settings-search-input').fill('sleep'); await w(700); ck('search', await T('settings-sec-sleep').is_visible()); await T('settings-sec-sleep').click(); ck('search opens', await T('settings-sleep').is_visible()); await ev("goSettingSection('audio','[data-testid=\"settings-lyric-theme\"]')"); await w(900); ck('deep link opens section', await T('settings-lyric-theme').is_visible())
      sid=await ev("(()=>{const s=SONG_BY_ID['savionce-talk-about-me'];playSong(s,[s]);state.npOpen=true;state.showLyrics=true;renderNP();npsOpen();return s.id})()"); await w(900); await shot('np1')
      for t in ['ctl','lyrics','who','look']: await T('nps-tab-'+t).click(); await w(250); ck('player tab '+t, await pg.locator(f'[data-npt-p="{t}"]').is_visible() and await ev("document.querySelectorAll('.npt-p:not([hidden])').length===1")); await shot('np_'+t)
      await ev("npsClose(true);audio.pause();lshOpen('spotlight')"); await w(1500)
      for st in ['spotlight','poster','orbit','tunnel','kinetic','glitch']:
        await ev("st=>{LSH.style=st;audio.pause();const c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;c.id='tc';c.style.cssText='position:fixed;inset:0;z-index:99999';document.getElementById('tc')?.remove();document.body.appendChild(c);const x=c.getContext('2d');for(const t of [89.5,90.6]) lshDraw(x,c.width,c.height,t,false);}",st); await w(1200 if st=='spotlight' else 100)
        await ev("()=>{const c=document.getElementById('tc'),x=c.getContext('2d');for(const t of [89.5,90.6]) lshDraw(x,c.width,c.height,t,false)}"); await shot('ls_'+st)
      r=await ev("(()=>{const i=lshIdx(LSH.L,90);const a=lshSinger(curSong(),LSH.L,i);return [a.url.slice(0,6),a.all.length]})()"); ck('both collaborators',r==['combo:',2],r); await ev("document.getElementById('tc').remove();lshWake()"); await w(300); await T('lsh-faces-toggle').click(); await w(300); ck('photos off + saved', await ev("LS.get(LSH_K).faces===false&&lshSinger(curSong(),LSH.L,3).url===curSong().coverArt")); await T('lsh-faces-toggle').click()
      
      await T('lsh-bg-photo').click(); await w(500); await ev("LSH.faces=false"); 
      ck('full-screen artist independent of singer photos', await ev("(()=>{const g=lshSinger(curSong(),LSH.L,lshIdx(LSH.L,90));return g.url!==curSong().coverArt})()"))
      for st in ['spotlight','tunnel','kinetic']:
        for z in (0,1):
          await ev("st=>{LSH.style=st;let c=document.getElementById('tc');if(!c){c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;c.id='tc';c.style.cssText='position:fixed;inset:0;z-index:99999';document.body.appendChild(c)}const x=c.getContext('2d');for(const t of [89.5,90.6,91]) lshDraw(x,c.width,c.height,t,false)}",st); await w(700)
        await shot('fs_'+st)
      await ev("LSH.faces=true;lshSave()"); ck('no errors',not [e for e in errs if 'PAGEERR' in e],errs[:3]); await ctx.close()
    print('RESULT',sum(R),'/',len(R)); await b.close()
asyncio.run(main())
