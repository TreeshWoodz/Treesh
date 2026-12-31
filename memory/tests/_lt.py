import asyncio,json
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
S=Image.new('RGB',(6*395,2*850),'white'); n=0
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); er=[]; c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)+";localStorage.setItem('treesh_holiday','{\"mode\":\"off\"}')"); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300]))
    await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_function("document.getElementById('app')&&document.getElementById('app').children.length&&!document.getElementById('app-splash')",timeout=60000); await g.wait_for_timeout(5500); await g.evaluate("closeModal()")
    T=lambda x:g.locator(f'[data-testid="{x}"]').first
    async def shot(w=700):
      global n; await g.wait_for_timeout(w); await g.screenshot(path='shots/z.png'); S.paste(Image.open('shots/z.png').convert('RGB'),(n%6*395,n//6*850)); n+=1
      o=await g.evaluate("(()=>{const r=document.getElementById('lt-root');return r?[r.scrollWidth-r.clientWidth,document.documentElement.scrollWidth-innerWidth]:document.documentElement.scrollWidth-innerWidth})()"); print('  overflow',n,o)
    async def step(nm,f):
      try: print(nm,await f())
      except Exception as e: print('FAIL',nm,str(e)[:300].replace('\n',' '))
    async def s0():
      cs=json.loads(open('/tmp/cs.json').read()); return await g.evaluate("cs=>cs.filter(([t,w])=>(ltCheck(t)||'ok')!==w)",cs)
    await step('js filter mismatches',s0)
    async def s1():
      await g.evaluate("sxOpenProfile('staffy')"); await g.wait_for_timeout(1800); await shot(100); await T('uprof-letter').click(); await T('letter-input').wait_for(timeout=5000); await T('letter-input').fill('see evil.com'); a=await T('letter-warning').inner_text(); await T('letter-input').fill('fuck this'); w=await T('letter-warning').inner_text(); await T('letter-send').click(); await g.wait_for_timeout(500); r=await T('letter-refused').inner_text(); v=await T('letter-input').input_value(); await shot(200); return [a,w,r,'cleared',v=='',await g.evaluate("(JSON.parse(localStorage.__mock_sb_db).letters||[]).length")]
    await step('refused',s1)
    async def s2():
      await T('letter-input').fill('# Hey you\nThat last verse was ==so good==. Keep going!\n> one more take\n- hook first\n- then the bridge\n'); await T('letter-input').press('End'); await T('letter-tab-stickers').click(); await T('letter-sticker-heart').click(); await T('letter-tab-text').click(); await T('letter-input').select_text(); 
      await g.evaluate("(()=>{const t=document.querySelector('#lt-root textarea');const i=t.value.indexOf('Keep going');t.setSelectionRange(i,i+10)})()"); await T('letter-bold').click(); v=await T('letter-input').input_value()
      await T('letter-tab-paper').click(); await T('letter-paper-rose').click(); await T('letter-tab-font').click(); await T('letter-font-classic').click(); await T('letter-tab-seal').click(); await T('letter-seal-heart').click(); await T('letter-tab-deco').click(); await T('letter-deco-flowers').click(); await shot(300); await T('letter-preview-toggle').click(); await shot(300); await T('letter-send').click(); await shot(1700); await T('letter-done').click(); return v
    await step('compose',s2)
    async def s3():
      await g.evaluate("""(()=>{const d=JSON.parse(localStorage.__mock_sb_db);const st=Object.values(d.profiles).find(p=>p.username==='staffy').id;const l=d.letters[0];l.s=st;l.r='ua1';l.body=l.body+'\\nCan\\'t wait to hear the finished version, call me when you get home tonight.';d.letters.push(Object.assign({},l,{id:l.id+1,look:{paper:'midnight',font:'hand',seal:'moon',deco:'stars'},created_at:new Date(Date.now()-27*864e5).toISOString()}));localStorage.__mock_sb_db=JSON.stringify(d);window.__l=l.id;
        ntIngest([{id:99001,kind:'letter',actor:st,data:{letter:l.id,look:l.look,username:'staffy',display_name:'Staff S'},read:false,created_at:new Date().toISOString()},{id:99002,kind:'comment',actor:st,data:{username:'staffy',display_name:'Staff S'},read:false,created_at:new Date().toISOString()}],{})})()"""); await g.evaluate("sxClose()"); await shot(900); await g.evaluate("ntcOpen()"); await shot(900); await g.locator('[data-testid^="notification-action-letter"]').first.click(); await T('letter-preview-text').wait_for(timeout=5000); await shot(1100); return await T('letter-preview-text').inner_text()
    await step('notification',s3)
    async def s4(): await T('letter-read').click(); await T('letter-body').wait_for(timeout=5000); await shot(700); await T('letter-back').click(); await T('letters-from-friends').wait_for(timeout=5000); await shot(500); await g.locator('[data-lt="open"]').last.click(); await g.wait_for_timeout(900); k=await g.evaluate("LT.list.length"); 
    await step('read+box',s4)
    async def s5(): 
      await g.evaluate("ltBox()"); await g.wait_for_timeout(700); await g.locator('.lt-card:not(.is-read)').first.click(); await g.wait_for_timeout(900); await T('letter-toss').click(); await T('letter-toss').click(); await g.wait_for_timeout(1500); r=await g.evaluate("[JSON.parse(localStorage.__mock_sb_db).letters.length,LT.list.length]"); await g.keyboard.press('Escape'); await g.wait_for_timeout(400); return r+[await g.evaluate("!!document.getElementById('lt-root')")]
    await step('toss',s5)
    async def s6():
      await g.evaluate("""(()=>{const d=JSON.parse(localStorage.__mock_sb_db);const st=Object.values(d.profiles).find(p=>p.username==='staffy').id;(d.wall=d.wall||[]).push({id:501,owner:'ua1',author:st,body:'Your page looks **amazing** :star:',look:{paper:'sky'},approved:false,at:new Date().toISOString()});localStorage.__mock_sb_db=JSON.stringify(d)})()"""); await g.evaluate("openProfile()"); await g.wait_for_timeout(1800); await g.evaluate("(()=>{const w=document.querySelector('#profile-panel [data-wall]');wallLoad(w.dataset.wall,{force:true});})()"); await g.wait_for_timeout(700); await T('wall-pending').scroll_into_view_if_needed(); await g.evaluate("document.querySelector('[data-testid=wall-pending]').scrollIntoView({block:'center'})"); await shot(500); await T('wall-approve-501').click(); await g.wait_for_timeout(600); await T('wall-input').fill('bitch'); await T('wall-send').click(); await g.wait_for_timeout(400); e=await T('wall-error').inner_text(); await T('wall-input').fill('Thanks *everyone* :heart:'); await T('wall-paper-violet').click(); await T('wall-send').click(); await g.wait_for_timeout(900); await g.evaluate("document.querySelector('[data-testid=wall-form]').scrollIntoView({block:'start'})"); await shot(300); return [e,await g.evaluate("document.querySelectorAll('#profile-panel .ltc').length")]
    await step('comments',s6)
    print('ERR',er[:5]); S.save('shots/lt.png'); await b.close()
asyncio.run(main())
