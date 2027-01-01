import asyncio,re
from _mad import *
from _ine import form,save
PIC='https://ik.imagekit.io/treesh/IMG_7235.png'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); R=Repo(); c,g=await app(b,1440,900,R)
    await g.evaluate("""()=>{window.calls=[];const o=sxRpc;sxRpc=async(f,a)=>{if(f==='staff_set_verified'){calls.push(a);return {ok:true}}return o(f,a)};icvSign=async()=>[];icvAdmLoad=async()=>{};admOpen('apps');_adm.apps=[{id:1,user_id:'uid-1',kind:'model',status:'approved',data:{name:'App Model',height:'175'},photos:[]}];_adm.appF='approved';_adm.appSel=1;admPaint()}"""); await g.wait_for_timeout(600)
    await T(g,'admin-app-mad-1').click(); await form(g,'editor-model-all'); await g.evaluate("u=>{const E=document.querySelector('[data-testid=editor-model-all]')._ine;E.v.photos=[{url:u,kind:'portfolio'}];inePaint(E)}",PIC); await save(g,R,'editor-model-all','set up page'); print('linked',await g.evaluate("calls")); print('err',g.er); await c.close()
    txt=R.br['main']['content/models.html']; mid=re.search(r'data-model-id="(\d+)"',txt).group(1)
    for w,h in ((390,844),):
      R2=Repo(role=None,signed=False); R2.br['main']=dict(R.br['main']); c,g=await app(b,w,h,R2,role='user'); orig=R2.sess; R2.sess=lambda:{**orig(),'artistId':'m'+mid if R2.signed else None}
      await g.evaluate("([t,i])=>{madIconId=()=>'m'+i;sb.auth.getSession=async()=>({data:{session:{access_token:'t',expires_at:9e9}}});mdIndex(parseModels(new DOMParser().parseFromString(t,'text/html')));_mdLoaded=true;navigate('model',i)}",[txt,mid]); await g.wait_for_timeout(900); print('model sees',await g.locator('.ine-bar button').all_inner_texts())
      await T(g,'edit-model-photos-btn').click(); await form(g,'editor-model-photos'); await g.evaluate("()=>{MAD.H.api.upload=async()=>'https://ik.imagekit.io/treesh/NEWPIC.jpg'}")
      async with g.expect_file_chooser() as f: await T(g,'edit-model-photos-upload').click()
      await (await f.value).set_files('/app/single_html/treesh_logo.png'); await g.wait_for_timeout(900); await save(g,R2,'editor-model-photos','model adds photo'); x=[v for k,v in R2.br.items() if k!='main' and 'content/models.html' in v]; print('  review only',len(x),'NEWPIC' in x[0]['content/models.html'],'NEWPIC' in R2.br['main']['content/models.html'])
      await g.evaluate("navigate('mymusic')"); await g.wait_for_timeout(600); print('model sees song upload',await T(g,'mym-release').count(),g.er,R2.miss); await c.close()
    # rhymes
    for w,h in ((390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user'); await g.evaluate("lsFetchRhymes=async w=>['flow','know','though','glow','show']"); print('open',await g.evaluate("(()=>{for(const n of ['openBlankLyricStudio','lsOpenBlank','lsNewBlank','openLyricStudioBlank','lsNew'])try{if(typeof eval(n)==='function'){eval(n)();return n}}catch(e){}return 'none'})()")); await g.wait_for_timeout(800)
      if not await g.locator('#ls-write').count(): await g.evaluate("openLyricStudio(SONGS[0].id)"); await g.wait_for_timeout(800)
      if not await g.locator('#ls-write').count(): await g.evaluate("state.ls.mode='write';lsRenderBody()"); await g.wait_for_timeout(600)
      await g.locator('#ls-write').click(); await g.keyboard.press('Control+A'); await g.keyboard.press('Delete')
      for l in ['[Verse 1]','I been on the road with the flow','Everybody saying that they know','Writing every night','Under city light','[Verse 2]','Counting all my money','Nothing here is funny']+['la la line %d go'%i for i in range(18)]: await g.keyboard.type(l); await g.keyboard.press('Enter')
      B="(()=>{const p=document.querySelector('#ls-rhyme-pop'),s=getSelection().getRangeAt(0),t=document.querySelector('#ls-write'),c=lsCaretPx(t),o=t.getBoundingClientRect(),r=p.getBoundingClientRect();return [p.classList.contains('hidden'),Math.round(r.top-(o.top+c.top+c.lh)),Math.round(o.bottom-r.bottom)]})()"
      await g.keyboard.type('let it go'); await g.wait_for_timeout(700); print(w,'pop [hidden, gap below line, room]',await g.evaluate(B)); await g.keyboard.press('Control+Home'); await g.keyboard.press('ArrowDown'); await g.keyboard.press('End'); await g.keyboard.type(' so'); await g.wait_for_timeout(700); print('  near top',await g.evaluate(B))
      await T(g,'ls-rhymes-btn').click(); await g.wait_for_timeout(400); await T(g,'ls-rhyme-float').click(); await T(g,'ls-rhyme-hl').click(); await g.wait_for_timeout(700); print('  inline',await T(g,'ls-rhymes-inline').is_visible(),'pop hidden',await g.evaluate("document.querySelector('#ls-rhyme-pop').classList.contains('hidden')")); print('  colours',await g.evaluate("[...CSS.highlights].filter(x=>x[0].startsWith('lrh')).map(x=>x[0]+':'+[...x[1]].slice(0,7).map(String).join(','))")); await g.screenshot(path=f'/app/test_reports/ly_{w}.png')
      print('  tools same row',await g.evaluate("new Set([...document.querySelectorAll('.lsx-tools > button')].filter(b=>b.offsetWidth).map(b=>Math.round(b.getBoundingClientRect().top))).size"),g.er); await c.close()
    await b.close()
asyncio.run(main())
