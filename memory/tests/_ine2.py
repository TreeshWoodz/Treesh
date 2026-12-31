import asyncio
from _mad import *
from _ine import form,save
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); R=Repo(); c,g=await app(b,1440,900,R); await g.evaluate("madLoad()"); await g.wait_for_timeout(1500)
    print(await g.evaluate("""async()=>{const A=MAD.H.api;await A.check();await A.load('model');const g=A.get('model',{new:1});Object.assign(g.v,{name:'Real One',bio:'hi',photos:[{url:'https://ik.imagekit.io/treesh/IMG_7235.png',kind:'digital'}],'mm-height':"5'9\\"",'mm-waist':'24.5',categories:'Runway'});await A.save('model',null,g.v,()=>{});return 'made'}"""))
    a=R.br['main']['content/models.html']; await g.evaluate("t=>{const d=new DOMParser().parseFromString(t,'text/html');const L=parseModels(d);mdIndex(L);_mdLoaded=true;navigate('model',L[0].id)}",a); await g.wait_for_timeout(700)
    for part in ('hero','sizes','photos','look','links'):
      await T(g,f'edit-model-{part}-btn').click(); await form(g,f'editor-model-{part}'); vis=await T(g,f'editor-model-{part}').is_visible()
      if part=='links': await T(g,'edit-model-instagram').fill('realone')
      await save(g,R,f'editor-model-{part}','model '+part+(' inplace' if vis else ' HIDDEN'))
    z=R.br['main']['content/models.html']; import difflib; print([l[:400] for l in difflib.ndiff(a.splitlines(),z.splitlines()) if l[0] in '+-'][:4]); import re; print('ig',re.findall(r'instagram="[^"]*"',z)[:3]); f=lambda t:dict(re.findall(r'data-([\w-]+)="([^"]*)"',t)); A,Z=f(a),f(z); print('changed attrs',{k:(A.get(k),Z.get(k)) for k in set(A)|set(Z) if A.get(k)!=Z.get(k)})
    await g.evaluate("navigate('settings')"); await g.wait_for_timeout(700); print('settings has window button',await g.locator('[data-act=mad-open]').count(),'err',g.er); await b.close()
if __name__=='__main__': asyncio.run(main())
