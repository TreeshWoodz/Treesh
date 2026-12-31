import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
R=[]
def ck(n,c,x=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x)
O='/app/memory/tests/shots/'
async def main():
  import os; os.makedirs(O,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    async def op(date,mob=True,pre=''):
      c=await b.new_context(**(p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}})); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); 
      await c.add_init_script("(()=>{const D=Date,o=new D('%sT12:00:00').getTime()-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}})();%s"%(date,pre))
      g=await c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); return g,E
    has="k=>document.documentElement.classList.contains('hd-'+k)"
    for d,want in [('2026-12-22',0),('2026-12-29',1),('2026-01-19',0),('2026-07-04',0),('2026-05-25',0),('2026-09-07',0),('2026-11-11',0),('2026-02-20',1)]:
      g,E=await op(d); await g.wait_for_selector('#app-splash'); await g.wait_for_timeout(300); ck(f'{d} decorated={bool(want)}',await g.evaluate(has,'pages')==bool(want) and await g.evaluate("!!document.querySelector('.hd-sp')")==bool(want)); await g.context.close()
    for d,n in [('2026-12-25','holi'),('2026-06-10','pride')]:
      g,E=await op(d); w=g.wait_for_timeout; ev=g.evaluate
      await g.wait_for_selector('.hd-sp',timeout=9000); await w(900); await g.screenshot(path=O+n+'_load.png'); await w(6500)
      try: await ev("closeModal()")
      except Exception: pass
      await ev("navigate('artists')"); await w(1200); await g.screenshot(path=O+n+'_page.png'); await ev("navigate('artist',ARTISTS[0].id)"); await w(1200); await g.screenshot(path=O+n+'_icon.png'); await ev("playSong(SONGS.find(s=>!s._user));state.npOpen=true;renderNP()"); await w(1500); await g.screenshot(path=O+n+'_np.png'); await ev("closeNP()"); await w(3000); await g.screenshot(path=O+n+'_mini.png')
      ck(n+' no errors',not E,E[:2]); await g.context.close()
    for mob in (True,False):
      g,E=await op('2026-09-20',mob); w=g.wait_for_timeout; ev=g.evaluate; T=lambda t:g.locator(f'[data-testid="{t}"]'); await w(8000)
      try: await ev("closeModal()")
      except Exception: pass
      await ev("state.settingsTab='appearance';navigate('settings')"); await w(900)
      if not await T('holiday-mode-auto').is_visible(): await g.get_by_text('Holiday decorations').first.click(); await w(600)
      A=lambda t: T(t).get_attribute('aria-checked')
      ck('automatic by default',await A('holiday-mode-auto')=='true'); ck('nothing up off season',not await ev(has,'pages'))
      await T('holiday-mode-keep').click(); await w(300); await T('holiday-keep-juneteenth').scroll_into_view_if_needed(); y=await ev("scrollY"); await T('holiday-keep-juneteenth').click(); await w(500); ck('kept theme shows',await ev(has,'pages') and await ev("__holi.cur.id")=='juneteenth'); ck('scroll kept',abs(await ev("scrollY")-y)<4,[y,await ev("scrollY")]); await g.screenshot(path=O+f'prev_{mob}.png')
      for k in ['load','logo','avatar','pages','icons','player']: await T('holiday-toggle-'+k).click(); await w(150); ck('part off: '+k,not await ev(has,k) and await A('holiday-toggle-'+k)=='false'); await T('holiday-toggle-'+k).click(); await w(80)
      await g.reload(); await g.wait_for_selector('.hd-sp',timeout=9000); ck('kept theme on the loading screen after reopening',await ev("__holi.cur.id")=='juneteenth'); await w(7000)
      await ev("state.settingsTab='appearance';navigate('settings')"); await w(900)
      if not await T('holiday-mode-off').is_visible(): await g.get_by_text('Holiday decorations').first.click(); await w(600)
      await T('holiday-mode-off').click(); await w(300); ck('off removes everything',not await ev("/hd-(load|logo|avatar|pages|icons|player)/.test(document.documentElement.className)")); await g.reload(); await w(7000); ck('off is remembered',await ev("__holi.prefs().mode")=='off' and not await ev(has,'pages'))
      await ev("navigate('game')"); await w(700); await T('game-tab-games').click(); await w(500); ck('Woodz not in Games',await T('woodz-open').count()==0); await T('game-tab-things').click(); await w(900); ck('Woodz in Things',await T('woodz-open').is_visible(),await T('things-count').inner_text()); await g.screenshot(path=O+f'things_{mob}.png')
      ck('Woodz card not rebuilt',await ev("(()=>{const e=document.querySelector('.wz-slot canvas');renderView();return e===document.querySelector('.wz-slot canvas')})()")); await T('things-filter-liked').click(); await w(300); ck('filter hides it',await T('woodz-open').count()==0); await T('things-filter-all').click(); await w(300); await T('woodz-open').click(); await w(900); ck('Woodz opens',await T('woodz-close').is_visible()); await ev("document.querySelector('#wz-sheet [data-wz=sheet-x]')?.click()"); await w(400); await T('woodz-close').click(); await w(500)
      await ev("navigate('library')"); await w(500); ck('not on Home',await T('woodz-open').count()==0); ck('no page errors',not E,E[:3]); await g.context.close()
    g,E=await op('2026-12-25',True,"localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}');"); await g.wait_for_selector('#app-splash'); await g.wait_for_timeout(500); ck('off wins on a real holiday',not await g.evaluate(has,'load')); await g.context.close()
    print('RESULT',sum(R),'/',len(R)); await b.close()
asyncio.run(main())
