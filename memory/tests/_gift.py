import asyncio
from _t43h import async_playwright, EXE, init, db, PROF
from PIL import Image
S=Image.new('RGB',(4*420,900),'white'); n=0
async def main():
  global n
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    async def shot():
      global n; await g.screenshot(path='shots/zg.png'); S.paste(Image.open('shots/zg.png').convert('RGB'),(n*420,0)); n+=1; S.save('shots/gift.png')
    t=lambda i:g.locator(f'[data-testid="{i}"]').first
    await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_timeout(9000); await g.evaluate("try{closeModal()}catch(e){}"); await g.evaluate("state.stars.points=3000;saveStars();shLoad()"); await g.wait_for_timeout(900)
    print('return refunded',await g.evaluate("[shE(),(SH.s.pending||[]).length,SH.off]"))
    await g.evaluate("navigate('shop')"); await g.wait_for_timeout(1500); print('banner',await t('gift-waiting').inner_text()); await t('gift-waiting').click(); await g.wait_for_timeout(800); await shot()
    a=await g.evaluate("[shE(),shB()]"); await t('gift-accept-7').click(); await g.wait_for_timeout(900); print('accept',a,await g.evaluate("[shE(),shB(),SH.s.pending.length]")); await t('gift-decline-8').click(); await g.wait_for_timeout(900); print('decline',await g.evaluate("[shE(),SH.s.pending.length,document.querySelectorAll('.gf-cue').length]"))
    await g.evaluate("shItem('gf-vinyl')"); await g.wait_for_timeout(700); await t('shop-gift-to').fill('@chelly'); await t('shop-gift-stars').fill('9999999'); print('too many',await t('shop-buy').inner_text(),await t('shop-buy').is_disabled()); await t('shop-gift-stars').fill('250'); await g.wait_for_timeout(200); print('ok',await t('shop-buy').inner_text(),'|',await t('shop-split').inner_text()); await shot()
    x=await g.evaluate("shE()+shB()"); await t('shop-buy').click(); await g.wait_for_timeout(1200); print('sent',x,'->',await g.evaluate("shE()+shB()"),await g.evaluate("document.getElementById('modal').innerText.slice(0,140)")); await shot()
    print('copy',await g.evaluate("[ntCopy({kind:'gift',data:{name:'Crown',total:2500,note:'for you'},actor:{}}).b,ntCopy({kind:'gift',data:{name:'Crown',action:'accepted'},actor:{}}).p]"), 'ox',await g.evaluate("document.documentElement.scrollWidth-innerWidth")); await b.close()
asyncio.run(main())
