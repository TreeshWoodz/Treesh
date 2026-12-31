import asyncio,glob,sys
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
MOCK=r"""
window.__sr={starts:0,live:null,busy:null,deaf:0,overlap:0};
class FakeSR extends EventTarget{ constructor(){ super(); this.on=false; }
  start(){ if(this.used) throw new Error('reuse'); this.used=1; this.on=true; __sr.starts++; this.deaf=!!__sr.busy||(window.__tts&&__tts.speaking); if(this.deaf){ __sr.deaf++; } __sr.busy=__sr.busy||this; __sr.live=this;
    setTimeout(()=>{ this.onstart&&this.onstart({}); setTimeout(()=>{ this.onaudiostart&&this.onaudiostart({}); },60); },60); }
  _end(){ if(!this.on) return; this.on=false; setTimeout(()=>{ if(__sr.busy===this) __sr.busy=null; this.onend&&this.onend({}); this.dispatchEvent(new Event('end')); },350); }
  abort(){ this._end(); } stop(){ this._end(); }
  say(t){ if(this.deaf||!this.on) return false; const mk=f=>{ const r=[{transcript:t}]; r.isFinal=f; return {results:[r]}; }; this.onresult&&this.onresult(mk(false)); this.onresult&&this.onresult(mk(true)); this._end(); return true; } }
FakeSR.prototype.onaudiostart=null; window.SpeechRecognition=window.webkitSpeechRecognition=FakeSR;
window.__tts={speaking:false,pending:false,getVoices:()=>[],n:0,cancel(){ if(this._u){ const u=this._u; this._u=null; clearTimeout(this._t); this.speaking=false; setTimeout(()=>u.onerror&&u.onerror({}),5); } },speak(u){ this.n++; this._u=u; this.speaking=true; this._t=setTimeout(()=>{ this.speaking=false; this._u=null; u.onend&&u.onend({}); },1200); }};
Object.defineProperty(window,'speechSynthesis',{value:__tts,configurable:true}); window.SpeechSynthesisUtterance=function(t){ this.text=t; };
"""
S=Image.new('RGB',(4*420,900),'white')
async def main():
  fails=0; n=0
  def ck(l,c,i=''):
    nonlocal fails; print('PASS' if c else 'FAIL',l,i); fails+=not c
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':896},is_mobile=True,has_touch=True); await c.add_init_script("localStorage.setItem('treesh_profile','{\"nickname\":\"Rio\"}');"+MOCK)
    g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); await g.goto('http://localhost:3000/_sbtest.html',wait_until='commit'); await g.wait_for_timeout(7000); await g.evaluate("try{closeModal()}catch(e){}"); await g.wait_for_timeout(500)
    async def shot():
      nonlocal n; await g.screenshot(path='shots/z8.png'); S.paste(Image.open('shots/z8.png').convert('RGB'),(n*420,0)); n+=1; S.save('shots/vx.png')
    st=lambda:g.evaluate("(()=>{const v=document.getElementById('voice-ov');return {open:!!v,mini:!!v&&v.classList.contains('is-mini'),mode:_voiceMode,live:!!__sr.live&&__sr.live.on&&!__sr.live.deaf,status:(document.getElementById('vx3-status')||{}).textContent}})()")
    for spk in (True,False):
      await g.evaluate("s=>{_voiceSpeak=s;toggleVoice()}",spk); await g.wait_for_timeout(1500)
      for i,t in enumerate(('how are you','tell me a joke','give me a riddle','what is 4 plus 4')):
        ok=await g.evaluate("t=>__sr.live.say(t)",t); await g.wait_for_timeout(700); a=await st(); await g.wait_for_timeout(2600); z=await st()
        ck(f'speak={spk} turn {i+1} heard, stays open, listening again',ok and not a['mini'] and not z['mini'] and z['mode']=='listening' and z['live'],z if not ok or not z['live'] else await g.evaluate("_voiceLast.reply"))
      if spk: await shot(); await g.evaluate("voiceClose()"); await g.wait_for_timeout(1200)
    for t in ('change accent to blue','open studios'):
      ok=await g.evaluate("t=>__sr.live.say(t)",t); await g.wait_for_timeout(1800); a=await st(); ck('shrinks on: '+t,ok and a['mini'],a)
      if t.startswith('change'):
        await shot(); await g.evaluate("t=>__sr.live.say(t)",'tell me a fact'); await g.wait_for_timeout(2500); a=await st(); ck('stays small on chat, hears it',a['mini'] and a['live'],a)
        ck('words visible',await g.evaluate("(()=>{const e=document.querySelector('.vx3-words > *:not(.vx-gone)'),r=e.getBoundingClientRect(),o=document.querySelector('.vx-orb').getBoundingClientRect();return getComputedStyle(e).visibility==='visible'&&r.height>20&&r.bottom<=o.top+2&&Math.abs(o.x+o.width/2-innerWidth/2)<3})()")); await g.wait_for_timeout(9000); ck('does not vanish',(await st())['open'])
        await g.locator('[data-testid=voice-mini-orb]').click(); await g.wait_for_timeout(1500); ck('tap enlarges',not (await st())['mini'],await st())
    await shot(); await g.locator('[data-testid=voice-mini-orb]').click(); await g.wait_for_timeout(900)
    await g.evaluate("__sr.live.abort()"); await g.wait_for_timeout(700); a=await st(); ck('status honest when mic ends',a['mode']!='listening',a); await g.locator('.vx-orb').click(); await g.wait_for_timeout(900); ck('tap restarts',(await st())['live'],await st())
    await g.wait_for_timeout(21000); ck('silent mic goes to idle',(await st())['mode']=='idle',await st())
    await g.evaluate("vx3Mini(true)"); await g.wait_for_timeout(600); await g.locator('[data-testid=voice-mini-close]').click(); await g.wait_for_timeout(700); ck('mini close',not (await st())['open']); print('deaf starts',await g.evaluate("__sr.deaf"),'fails',fails); await b.close()
asyncio.run(main())
