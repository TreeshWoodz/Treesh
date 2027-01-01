import asyncio,re
from _mad import *
from _ine import form,save
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in ((390,844),(1440,900)):
      R=Repo(role=None,signed=False); c,g=await app(b,w,h,R,role='user'); S=f'/app/test_reports/n_%s_{w}.png'; print('=====',w)
      await g.evaluate("madIconId=()=>'1';sb.auth.getSession=async()=>({data:{session:{access_token:'t',expires_at:9e9}}});navigate('mymusic')"); await g.wait_for_timeout(700); await g.screenshot(path=S%'mm')
      for rr in (0,1):
        async with g.expect_file_chooser(timeout=4000) as f: await T(g,'um-dropzone').click()
        await g.evaluate("renderView();umUpRender()"); await (await f.value).set_files('/tmp/t.wav'); await g.wait_for_timeout(2500)
        print('upload',rr,await g.evaluate("[USER_SONGS.length,!!(state.um&&state.um.edit)]")); 
        if rr==0: await g.screenshot(path=S%'mmedit')
        await g.evaluate("umEditClose()"); await g.wait_for_timeout(500)
      await g.screenshot(path=S%'mm2'); print('plays',await g.evaluate("(async()=>{playSong(USER_SONGS[0],USER_SONGS);await new Promise(r=>setTimeout(r,1200));return [audio.paused,audio.error&&audio.error.code,audio.duration]})()")); await g.evaluate("audio.pause()")
      await T(g,'mym-release-btn').click(); await form(g,'editor-song-add'); await save(g,R,'editor-song-add','empty release'); 
      for k,v in {'title':'Brand New zz','genre':'pop','mp3':'https://res.cloudinary.com/treesh/video/upload/a.mp3','cover':'https://ik.imagekit.io/treesh/IMG_7235.png','lyrics':'hello\nworld'}.items(): await T(g,'edit-song-'+k).fill(v)
      await save(g,R,'editor-song-add','release'); x=[v for v in R.br.values() if 'Brand New zz' in v.get('content/songs.html','')]; print('  in review only',len(x),'Brand New zz' in R.br['main'].get('content/songs.html',''),'lyrics',bool(x and 'hello' in x[0].get('content/lyrics.html','')))
      await g.evaluate("navigate('artist','1')"); await g.wait_for_timeout(900); print('bar',await g.locator('#view .ine-bar button').all_inner_texts()); await T(g,'artist-edit-mad').click(); await form(g,'editor-artist-hero'); await g.wait_for_timeout(1500)
      st=T(g,'edit-frame-bg-stage'); await st.scroll_into_view_if_needed(); bx=await st.bounding_box(); await T(g,'edit-frame-bg-size').evaluate("e=>{e.value=1.6;e.dispatchEvent(new Event('input',{bubbles:true}))}"); await g.mouse.move(bx['x']+60,bx['y']+60); await g.mouse.down(); await g.mouse.move(bx['x']+110,bx['y']+95,steps=5); await g.mouse.up(); print('frame',await g.evaluate("(()=>{const v=document.querySelector('[data-testid=editor-artist-hero]')._ine.v;return [v.bgPos,v.bgPosMobile,v.bgZoom,v.bgZoomMobile]})()")); await g.screenshot(path=S%'frame')
      await T(g,'edit-artist-photo-photocap').click(); await g.wait_for_timeout(2500); print('photocap open',await g.evaluate("!!_cv")); await g.screenshot(path=S%'pc'); await g.evaluate("(()=>{MAD.H.api.upload=async f=>{window._up=(window._up||[]).concat([[f.name,f.size]]);return 'https://ik.imagekit.io/treesh/NEW.jpg'}})()"); ap=g.locator('button:has-text("Use this photo")'); print('apply btn',await ap.count()); await ap.first.click(); await g.wait_for_timeout(2500); print('after apply',await g.evaluate("[window._up,document.querySelector('[data-testid=edit-artist-photo]')?.value,!!_cv]")); await save(g,R,'editor-artist-hero','artist'); z=[v for v in R.br.values() if 'content/icons.html' in v][-1]['content/icons.html']; print('  zoom saved',re.findall(r'data-bg-zoom[a-z-]*="[^"]*"',z))
      A=await g.evaluate("(()=>{const a=albAll().find(x=>x.artistIds.includes('1'));if(a)albOpen(a.key);return a&&[a.key,a.songs.length]})()"); print('album',A); await g.wait_for_timeout(1200)
      if not A: await g.evaluate("navigate('artist','1')"); await g.wait_for_timeout(700); await T(g,'edit-newalbum-all-btn').click()
      else: await T(g,'edit-album-all-btn').click()
      await form(g,'editor-album-all'); ck=g.locator('[data-ale]:not(:checked):not(:disabled)'); print('choices',await g.locator('[data-ale]').count()); await ck.first.check(); await ck.first.check(); await T(g,'edit-album-name').fill('Zed Tape'); await g.screenshot(path=S%'album'); await save(g,R,'editor-album-all','album')
      await g.evaluate("navigate('artists')"); await g.wait_for_timeout(700); print('banner for icon',await g.locator('.icb,[data-testid=icon-claim-page]').count()); await g.evaluate("madIconId=()=>'';navigate('library')"); await g.evaluate("navigate('artists')"); await g.wait_for_timeout(1500); print('banner others',await g.locator('.icb').count()); await T(g,'icon-apply-card').scroll_into_view_if_needed(); await g.wait_for_timeout(1500); await g.screenshot(path=S%'icb')
      await g.evaluate("navigate('gamepage','chainz')"); await g.wait_for_timeout(1500); await g.screenshot(path=S%'game'); print('hscroll',await g.evaluate("document.documentElement.scrollWidth>innerWidth"),'err',g.er,'miss',R.miss); await c.close()
    await b.close()
if __name__=="__main__": asyncio.run(main())
