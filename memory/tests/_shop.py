import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
S=Image.new('RGB',(6*250,2*440),'white'); n=0
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); er=[]; c=await b.new_context(viewport={'width':414,'height':736},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}');if(!localStorage.getItem('zz')){localStorage.setItem('zz','1');localStorage.setItem('treesh_stars',JSON.stringify({points:9000,streak:3,log:[]}))}"); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300]))
    async def boot():
      await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(1500); await g.evaluate("closeModal()")
    async def shot():
      global n; await g.wait_for_timeout(700); await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB').resize((245,435)),(n%6*250,n//6*440)); n+=1
    T=lambda x:g.locator(f'[data-testid="{x}"]').first
    async def step(nm,f):
      try: print(nm,await f())
      except Exception as e: print('FAIL',nm,str(e)[:260].replace('\n',' '))
    await boot()
    async def s1(): await g.evaluate("navigate('game')"); await g.wait_for_timeout(700); await T('game-tab-shop').click(); await g.wait_for_timeout(1300); await shot(); return await T('shop-total').inner_text()
    await step('open',s1)
    async def s2():
      await T('shop-pack-p10').click(); await g.wait_for_timeout(400); await T('shop-pay-cashapp').click(); await g.wait_for_timeout(700); await shot(); h=await T('shop-open-cashapp').get_attribute('href'); await T('shop-sent').click(); await g.wait_for_timeout(900); return [h,await T('shop-waiting').inner_text()]
    await step('pay',s2)
    async def s3():
      await g.evaluate("(()=>{const d=JSON.parse(localStorage.__mock_sb_db);d.mod=d.mod||{};})()"); return await g.evaluate("(async()=>{const o=SH.s.orders[0];const r=await sb.rpc('staff_shop_decide',{oid:o.id,ok:true});await shLoad();return [r.error&&r.error.message,stRole(),SH.s.bought]})()")
    await step('non-admin approve blocked',s3)
    async def s4():
      await T('shop-tab-looks').click(); await g.wait_for_timeout(500); await T('shop-item-fr-orbit').scroll_into_view_if_needed(); await shot(); await T('shop-item-fr-orbit').click(); await g.wait_for_timeout(500); await shot(); await T('shop-buy').click(); await g.wait_for_timeout(900); await shot(); await T('shop-equip').click(); await g.wait_for_timeout(700); return await g.evaluate("[state.stars.points,SH.s.owned,SH.s.equip]")
    await step('buy+equip',s4)
    async def s5(): await g.evaluate("openProfile()"); await g.wait_for_timeout(1500); await shot(); r=await g.evaluate("[!!document.querySelector('#profile-panel .sh-avr'),!!document.querySelector('[data-testid=profile-gifts]')]"); await g.evaluate("closeProfile()"); return r
    await step('profile',s5)
    async def s6(): return await g.evaluate("(()=>{state.profile.birthday='1990-'+String(new Date().getMonth()+1).padStart(2,'0')+'-'+String(new Date().getDate()).padStart(2,'0');const a=state.stars.points;return shBirthday().then(()=>shBirthday()).then(()=>state.stars.points-a)})()")
    await step('birthday +',s6)
    async def s7():
      await g.evaluate("document.querySelectorAll('#bd-ov').forEach(e=>e.remove());_voiceSpeak=false;voiceOpen()"); await g.wait_for_timeout(800); o=[]
      for q in ["i feel really sad today","my dog died","tell me a joke","what is 12 times 8 plus 4","call me Rio","my favorite color is green","what is my favorite color","dance","you are stupid","sorry","pley","convert 5 miles to km","go to studios","blarg fizz wump","i got a new job and i'm excited"]:
        o.append((q,await g.evaluate("q=>{voiceApply(q);return [VM.mood,_voiceLast.reply]}",q))); 
        if q in ("my dog died","dance"): await g.evaluate("closeModal()"); await shot()
      for x in o: print('   ',x[0],'->',x[1][0],'|',x[1][1][:120])
      await g.evaluate("stopVoice()"); return 'ok'
    await step('voice',s7)
    async def s8():
      await g.evaluate("document.querySelectorAll('#bd-ov').forEach(e=>e.remove());LS.set('treesh_voice_btn',true);vfSync();state.a11y.quickBtn=true;syncA11yQuick();navigate('artists')"); await g.wait_for_timeout(1200); r=await g.evaluate("(()=>{const r=document.getElementById('vx-quick').getBoundingClientRect();return [r.x+24,r.y+24]})()"); await g.mouse.move(*r); await g.mouse.down(); await g.mouse.move(120,300,steps=6); await g.mouse.up(); await g.wait_for_timeout(200)
      a=await g.evaluate("[document.getElementById('vx-quick').getBoundingClientRect().x,!!document.getElementById('voice-ov')]"); await g.mouse.click(120,300); await g.wait_for_timeout(500); o=await g.evaluate("!!document.getElementById('voice-ov')"); await g.evaluate("stopVoice()"); return ['dragged x',a[0],'opened by drag',a[1],'opened by tap',o]
    await step('fab',s8)
    async def s9(): await g.evaluate("LS.set('treesh_app_lang','hat')"); await boot(); await g.evaluate("navigate('settings')"); await g.wait_for_timeout(900); await shot(); return await g.evaluate("[document.querySelector('#mobile-nav').innerText.replace(/\\n+/g,' '),document.documentElement.lang,!!document.querySelector('[data-testid=settings-language]')]")
    await step('lang',s9)
    print('ERR',er[:5]); S.save('shots/shop.png'); await b.close()
asyncio.run(main())
