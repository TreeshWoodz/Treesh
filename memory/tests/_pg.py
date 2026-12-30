import asyncio
from _t43h import async_playwright, EXE, open_ctx
from _spx import W1
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for mob in (False,True):
      k='m' if mob else 'd'; ctx,pg,errs=await open_ctx(p,b,mob); ev=pg.evaluate; w=pg.wait_for_timeout; T=lambda t: pg.locator(f'[data-testid="{t}"]')
      async def shot(n): await pg.screenshot(path=f'/tmp/p_{n}_{k}.png')
      print('games in WN',await ev("buildWhatsNew().filter(x=>x.kind==='update').map(x=>x.u.id)"))
      await ev("openGameInfo('sonoku')"); await w(900); await shot('game'); await ev("albOpen('love: the experience')"); await w(1200); await shot('alb')
      await ev("navigate('studios')"); await w(600); await T('studios-open-music').click(); await w(900); await shot('mm0'); print('page',await ev("[location.hash,state.view,!!document.querySelector('#view #um-root'),overlaysOpen(),document.querySelectorAll('[data-act=add-music-open]').length,document.documentElement.scrollWidth<=innerWidth]"))
      await T('um-file-input').set_input_files([{'name':'My song.wav','mimeType':'audio/wav','buffer':W1}]); await w(2500); await shot('mm1'); print('editor',await ev("[!!state.um.edit,document.getElementById('um-edit').hidden]"))
      await ev("renderView()"); print('editor survives',await ev("!!document.querySelector('#um-edit .te-sheet')"))
      s=pg.locator('#um-edit [data-act="am-save"]'); await s.first.click(); await w(1800); await shot('mm2'); print('saved',await ev("[USER_SONGS.length,document.getElementById('um-edit').hidden,document.querySelectorAll('#um-body [data-id]').length>0]"))
      await pg.reload(); await w(5500); print('reload',await ev("[state.view,ummUp(),USER_SONGS.length]")); await T('um-close').click(); await w(600); print('back',await ev("state.view"),[e for e in errs if 'PAGEERR' in e][:3]); await ctx.close()
    await b.close()
  I=[Image.open(f'/tmp/p_{n}_d.png').convert('RGB').resize((560,350)) for n in ('game','alb','mm0','mm1','mm2')]; O=Image.new('RGB',(1120,1050)); [O.paste(i,(j%2*560,j//2*350)) for j,i in enumerate(I)]
  for j,n in enumerate(('mm0','mm1','mm2')): i=Image.open(f'/tmp/p_{n}_m.png').convert('RGB'); i=i.resize((int(i.width*340/i.height),340)); O.paste(i,(565+j*184,705))
  O.save('/tmp/pg.jpg',quality=65)
asyncio.run(main())
