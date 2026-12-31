import asyncio,sys
import _spx
from _spx import wav
from _t43h import async_playwright, EXE, init, db, PROF
async def main():
  async with async_playwright() as p:
    w_=sys.argv[1]=='w'; b=await (p.webkit.launch() if w_ else p.chromium.launch(executable_path=EXE)); ck=_spx.ck
    c=await b.new_context(**p.devices['iPhone 13']); await c.add_init_script(init(db(),'ua1','a@test.com',PROF)); g=await c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); ev=g.evaluate; w=g.wait_for_timeout; T=lambda t:g.locator(f'[data-testid="{t}"]')
    await g.goto('http://localhost:3000/_sbtest.html'); await w(8000); await ev("()=>{try{closeModal()}catch(e){}}"); await ev("()=>spinxiLaunch()"); await w(2500); await g.set_viewport_size({'width':844,'height':340}); await w(600); await T('spinxi-guide-close').tap()
    await T('spinxi-load-a').tap(); await T('spinxi-lib-mine').tap()
    async with g.expect_file_chooser() as fc: await T('spinxi-add-audio').tap()
    await (await fc.value).set_files([{'name':n,'mimeType':'audio/wav','buffer':wav(x,45)} for n,x in [('A.wav',120),('B.wav',124),('C.wav',90)]]); await w(700); await T('spinxi-lib-close').tap()
    await T('spinxi-automix').tap(); await w(9000)
    st="()=>[SPX.d.a.on,SPX.d.b.on,SPX.v.xf,spxPos('a'),spxPos('b'),SPX.d.a.rate,SPX.d.b.rate,document.querySelector('.spx-am span').textContent,SPX.ac.state]"
    s=await ev(st); ck('automix starts from empty decks',s[0]!=s[1] and max(s[3],s[4])>1,s); await g.screenshot(path='/tmp/am1.png')
    first='a' if s[0] else 'b'; await T('spinxi-mix-now').tap(); await w(4000); s=await ev(st); ck('blends, both playing',s[0] and s[1] and abs(s[2])<.9,s); await g.screenshot(path='/tmp/am2.png')
    await w(9500); s=await ev(st); ck('hands over to the next song',(s[1] and not s[0]) if first=='a' else (s[0] and not s[1]),s); ck('songs keep a natural speed',all(abs(x-1)<=.081 for x in s[5:7]),s[5:7])
    await w(26000); s=await ev(st); s2=[s[0],s[1]]; ck('next blend happens by itself',s[0] or s[1],s)
    await w(9000); s=await ev(st); k='a' if s[0] else 'b'; await T('spinxi-play-'+k).tap(); await w(2500); ck('pause stays paused',await ev("()=>!SPX.d.a.on&&!SPX.d.b.on&&!SPX.auto"))
    ck('no settings popup',await T('spinxi-settings-sheet').count()==0); ck('no errors',not E,E[:3]); print('RESULT',sum(_spx.R),'/',len(_spx.R)); await b.close()
asyncio.run(main())
