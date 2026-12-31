/* ===================== FREA! SOUND — everything is synthesised live (no files, works offline) =====================
   play(name,opts)   one-shot effects        voice(flea,mood)   cute flea babble, unique per flea
   Fleas are watched for state changes (hop, land, bump, emote, infect, orb...), so every mode gets sound. */
var FreaSound=(function(){
  var KEY='frea_snd',cfg={on:1,fx:.8,vo:.8,mu:.5},ac=null,out=null,last={},voices=0;
  try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
  function ctxOn(){if(!cfg.on)return null;if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();var lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;out=ac.createGain();out.gain.value=.55;out.connect(lim);lim.connect(ac.destination);}catch(e){return null;}}return ac.state==='running'?ac:null;}
  function unlock(){if(!cfg.on)return;ctxOn();if(ac&&ac.state!=='running'){try{ac.resume();}catch(e){}}}
  ['pointerdown','touchend','keydown'].forEach(function(e){document.addEventListener(e,unlock,{capture:true,passive:true});});
  document.addEventListener('visibilitychange',function(){if(!ac)return;try{if(document.hidden)ac.suspend();else ac.resume();}catch(e){}});
  /* ---------- building blocks ---------- */
  function env(t,a,d,v,pan){var g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);var n=g;if(pan&&ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(p);n=p;}n.connect(out);return g;}
  /* tone: from f0 to f1 over d seconds */
  function tone(o){var t=ac.currentTime+(o.at||0),d=o.d||.12,g=env(t,o.a||.006,d,(o.v||.2)*cfg.fx,o.pan),s=ac.createOscillator();s.type=o.w||'sine';s.frequency.setValueAtTime(o.f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);s.connect(g);s.start(t);s.stop(t+d+.05);}
  var nb=null;function noise(o){if(!nb){nb=ac.createBuffer(1,ac.sampleRate*.6|0,ac.sampleRate);var x=nb.getChannelData(0);for(var i=0;i<x.length;i++)x[i]=Math.random()*2-1;}var t=ac.currentTime+(o.at||0),d=o.d||.15,g=env(t,o.a||.004,d,(o.v||.2)*cfg.fx,o.pan),s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=nb;s.loop=true;f.type=o.ft||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);s.connect(f);f.connect(g);s.start(t);s.stop(t+d+.05);}
  function seq(fs,gap,o){fs.forEach(function(f,i){tone(Object.assign({f:f,at:i*gap,d:.16,v:.16,w:'triangle'},o||{}));});}
  /* ---------- effect library ---------- */
  var FX={
    tap:function(){tone({f:720,to:980,d:.05,v:.09});},select:function(){tone({f:520,to:780,d:.08,v:.13,w:'triangle'});tone({f:1040,at:.05,d:.08,v:.07});},back:function(){tone({f:640,to:380,d:.09,v:.1});},open:function(){tone({f:360,to:760,d:.12,v:.1,w:'triangle'});},tick:function(){tone({f:1300,d:.025,v:.05});},
    pick:function(){seq([660,880,1320],.045,{d:.09,v:.1});},start:function(){seq([392,523,659,1047],.07,{v:.17});noise({f:500,to:5000,d:.35,v:.06});},stretch:function(o){tone({f:240+260/(o.k||1),to:300+300/(o.k||1),d:.05,v:.05,w:'triangle'});},
    count:function(){tone({f:440,d:.13,v:.2,w:'triangle'});},go:function(){seq([660,880],.06,{d:.3,v:.2});noise({f:1200,to:6000,d:.25,v:.07});},
    hop:function(o){var p=o.k||.5;tone({f:200+80*p,to:430+300*p,d:.1+.06*p,v:.05+.07*p,pan:o.pan});if(p>.6)noise({f:700,to:2600,d:.18,v:.05*p,pan:o.pan});},
    land:function(o){tone({f:190,to:90,d:.08,v:.11*(o.k||1),pan:o.pan});noise({f:900,d:.04,v:.04,pan:o.pan});},ice:function(o){tone({f:1900,to:2500,d:.09,v:.05,pan:o.pan});},metal:function(o){tone({f:840,d:.2,v:.05,w:'triangle',pan:o.pan});tone({f:1270,d:.16,v:.03,pan:o.pan});},boing:function(o){tone({f:150,to:560,d:.2,v:.15,w:'triangle',pan:o.pan});tone({f:300,to:900,d:.16,v:.05,at:.03,pan:o.pan});},
    bump:function(o){tone({f:260,to:120,d:.09,v:.16,w:'square',pan:o.pan});noise({f:1800,d:.05,v:.08,pan:o.pan});},point:function(){seq([880,1175],.06,{d:.13,v:.11});},orb:function(){seq([523,784,1047,1568],.05,{d:.16,v:.12,w:'sine'});},lose:function(){tone({f:520,to:220,d:.22,v:.12,w:'triangle'});},
    swish:function(){noise({f:5200,to:1500,d:.3,v:.16,q:.7});seq([784,988,1175],.07,{v:.12,at:.05});},infect:function(){tone({f:130,to:320,d:.3,v:.13,w:'sawtooth'});tone({f:660,to:200,d:.26,v:.08,at:.05});},freeze:function(){seq([2093,1568,2637],.05,{d:.25,v:.07,w:'sine'});noise({f:6000,d:.2,v:.05});},thaw:function(){seq([523,659,880],.06,{v:.12});},
    fuse:function(o){tone({f:900+700*(o.k||0),d:.03,v:.11,w:'square'});},boom:function(){noise({f:900,to:60,d:.55,v:.4,ft:'lowpass'});tone({f:120,to:35,d:.5,v:.35});},alert:function(){seq([698,932],.08,{d:.12,v:.11});},feed:function(){tone({f:1046,to:1240,d:.05,v:.04});},stop:function(){tone({f:196,d:.3,v:.16,w:'square'});},green:function(){seq([587,880],.08,{d:.2,v:.14});},
    card:function(){noise({f:2600,to:900,d:.09,v:.15,q:.8});},draw:function(){noise({f:1000,to:3200,d:.11,v:.1,q:.8});},dig:function(o){noise({f:420,to:180,d:.09,v:.17,ft:'lowpass',pan:o.pan});},coin:function(){seq([1318,1976],.06,{d:.18,v:.09,w:'square'});},pop:function(){tone({f:400,to:1300,d:.06,v:.11});},
    win:function(){seq([523,659,784,1047,784,1047,1319],.1,{d:.24,v:.18});noise({f:3000,to:8000,d:.7,v:.05});},over:function(){seq([523,494,440,349],.15,{d:.3,v:.14});},trophy:function(){seq([784,988,1175,1568,1976],.07,{d:.3,v:.13,w:'sine'});}
  };
  var GAP={hop:45,land:55,tap:30,feed:150,point:90,bump:90,stretch:70,dig:70,alert:350,ice:90,metal:90,boing:80,fuse:60,tick:40,card:60,coin:60};
  function play(n,o){if(!FX[n]||!ctxOn()||!cfg.fx)return false;var t=performance.now();if(last[n]&&t-last[n]<(GAP[n]||60))return false;last[n]=t;try{FX[n](o||{});}catch(e){}return true;}
  /* ---------- flea voices ---------- */
  function hash(s){var h=7;s=String(s||'flea');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  var TYPES=['chirp','squeak','hum','bubble','buzz','kazoo'];
  function voiceOf(f){if(f&&f.voice&&f.voice.t)return f.voice;var h=hash(f&&(f.name||f.id)),big=f&&({tiny:1.25,small:1.12,large:.86,huge:.74}[f.size]||1);return {p:Math.round((.8+(h%60)/100)*(big||1)*100)/100,s:.85+((h>>6)%50)/100,w:((h>>12)%80)/100,t:TYPES[(h>>18)%4]};}
  /* mood: [syllables, pitch curve start, end, length, loudness] */
  var MOOD={hello:[3,1,1.35,1,1],happy:[3,1.05,1.5,.8,1],talk:[4,1,1.02,.9,.7],sad:[3,1,.62,1.6,.8],angry:[4,.78,.7,.75,1],scared:[5,1.35,1.6,.5,1],laugh:[6,1.25,1.05,.5,1],win:[5,1,1.8,.8,1],ouch:[1,1.5,.8,1.1,1],hop:[1,1.1,1.5,.6,.45],sing:[5,1,1.3,1.5,.8]};
  var WAVE={chirp:['triangle',1,2600],squeak:['sine',1.45,5200],hum:['triangle',.62,1100],bubble:['sine',.85,2200],buzz:['sawtooth',.72,1500],kazoo:['square',.8,1900]};
  function voice(f,mood,o){o=o||{};if(!ctxOn()||!cfg.vo||voices>5)return false;var v=voiceOf(f),m=MOOD[mood]||MOOD.talk,W=WAVE[v.t]||WAVE.chirp,n=o.n||m[0],base=560*W[1]*v.p,t=ac.currentTime+.01,len=.085*m[3]/v.s,seed=hash((o.txt||mood)+(o.txt?'':(performance.now()/900|0)));voices++;
    for(var i=0;i<n;i++){var u=n>1?i/(n-1):0,r=((seed>>(i*3))%8)/8-.5,f0=base*(m[1]+(m[2]-m[1])*u)*(1+r*(mood==='talk'?.34:.16)),d=len*(.75+((seed>>(i*2+3))%5)*.13),vol=.15*m[4]*cfg.vo*(o.v||1),g=env(t,.008,d,vol,o.pan),s=ac.createOscillator(),lp=ac.createBiquadFilter();lp.type='bandpass';lp.Q.value=.8;lp.frequency.value=W[2]*v.p;s.type=W[0];
      var up=v.t==='bubble'?[.6,1.5]:v.t==='squeak'?[.85,1.25]:v.t==='hum'?[1,1.06]:[.88,1.16];if(mood==='sad')up=[1.12,.8];if(mood==='angry')up=[1.1,.9];s.frequency.setValueAtTime(f0*up[0],t);s.frequency.exponentialRampToValueAtTime(f0*up[1],t+d*.55);s.frequency.exponentialRampToValueAtTime(f0*(up[0]+up[1])/2,t+d);
      /* the flea trill: fast little wing-buzz vibrato */
      var l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=22+v.w*26;lg.gain.value=f0*(.012+v.w*.085);l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d+.05);
      s.connect(lp);lp.connect(g);s.start(t);s.stop(t+d+.05);t+=d+.022/v.s;}
    setTimeout(function(){voices=Math.max(0,voices-1);},(t-ac.currentTime)*1000);return true;}
  /* ---------- hooks: UI ---------- */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,.mode-card,.toggle-row,.tsw,[role=button],a');if(!b)return;if(b.closest('#studio')&&(b.dataset.k||b.dataset.say||b.dataset.vt))return;var i=b.id||'',c=String(b.className);
    if(i==='play-btn'||/ps-start/.test(c))play('start');else if(/close|done|-x\b/.test(i+' '+c))play('back');else if(/mode-card/.test(c))play('select');else if(/toggle-row|tsw|lbtn|seg-tab/.test(c))play('pick');else if(/toggle|gear|shop|setup/.test(i+c))play('open');else play('tap');},true);
  document.addEventListener('input',function(e){if(e.target.type==='range')play('tick');},true);
  /* speech bubbles talk in the flea's own voice */
  var _say=say;say=function(f,txt){var r=_say.apply(this,arguments);try{if(f&&txt&&near(f)){var s=String(txt);voice(f,/!\s*$/.test(s)?(/no|help|hot|away|ouch|yikes/i.test(s)?'scared':'happy'):'talk',{n:Math.max(2,Math.min(7,Math.round(s.length/6))),txt:s,pan:pan(f),v:f.isP?1:.7});}}catch(e){}return r;};
  var _end=endGame;endGame=function(w){var r=_end.apply(this,arguments);try{play(w===player?'win':'over');setTimeout(function(){voice(w===player?player:(w||player),'win');},700);}catch(e){}return r;};
  try{var _dig=null,DP=window.DirtPlatform&&DirtPlatform.prototype;if(DP&&DP.dig){_dig=DP.dig;DP.dig=function(){var g=_dig.apply(this,arguments);if(g)play('dig');return g;};}}catch(e){}
  function pan(f){return ((f.cx-camera.x)/W-.5)*1.3;}
  function near(f){var x=f.cx-camera.x,y=f.cy-camera.y;return x>-120&&x<W+120&&y>-120&&y<H+120;}
  /* ---------- hooks: fleas ---------- */
  var MO={cheer:'happy',cry:'sad',laugh:'laugh',tantrum:'angry',faint:'sad',sing:'sing',wave:'hello',dance:'happy',flex:'happy',karate:'angry',sneeze:'ouch',heart:'happy',hug:'happy',shrug:'talk',facepalm:'sad',yoga:'sing',flip:'happy',spin:'happy',twirl:'happy',squish:'scared'};
  var pc=-9,pHoop='',fuseT=0,pc2='',mus=0,step=0;
  function watch(){try{var cd=STATE==='countdown'?Math.ceil(countdown):0;if(STATE==='countdown'&&cd!==pc&&cd>0)play('count');if(pc>0&&STATE==='play')play('go');pc=cd;
      if(STATE!=='play'||isPaused||document.hidden)return;
      for(var i=0;i<fleas.length;i++){var f=fleas[i],s=f._snd,sp=Math.hypot(f.vx||0,f.vy||0),sc=(f.score|0)+(f.matchPoints|0);if(!s){f._snd={k:f.stuck,sp:sp,a:f.action,i:f.infected,z:!!f.frozen,sc:sc,o:orbHolder===f};continue;}
        if(near(f)){var q=f.isP?1:.45,pn=pan(f);
          if(s.k&&!f.stuck&&sp>2||(!f.stuck&&!s.k&&sp-s.sp>5)){play('hop',{k:Math.min(1,sp/22)*q,pan:pn});if(f.isP&&sp>9||Math.random()<.12)voice(f,'hop',{pan:pn,v:q});}
          else if(!s.k&&f.stuck){var pt=(f.platform&&f.platform.ptype)||'';play(/bounc|tramp|spring/.test(pt)?'boing':/ice|slip/.test(pt)?'ice':/metal|steel|neon/.test(pt)?'metal':'land',{k:q,pan:pn});}
          if(f.action&&f.action!==s.a&&MO[f.action])voice(f,MO[f.action],{pan:pn,v:q+.2});
          if(f.infected&&!s.i){play('infect');voice(f,'angry',{pan:pn});}
          if(!!f.frozen!==s.z){play(f.frozen?'freeze':'thaw');if(f.frozen)voice(f,'scared',{pan:pn});}}
        if(f.isP&&sc>s.sc)play(gameMode==='treasure'?'coin':gameMode==='hoops'?'swish':'point');
        var o=orbHolder===f;if(o&&!s.o&&gameMode!=='survival'){play('orb');voice(f,'happy',{pan:pan(f),v:f.isP?1:.5});}else if(!o&&s.o&&f.isP)play('lose');
        s.k=f.stuck;s.sp=sp;s.a=f.action;s.i=f.infected;s.z=!!f.frozen;s.sc=sc;s.o=o;}
      if(gameMode==='survival'&&orbHolder&&fuseMax){var k=1-Math.max(0,fuse/fuseMax),n=performance.now();if(n-fuseT>520-430*k){fuseT=n;play('fuse',{k:k});}}
      music();}catch(e){}}
  setInterval(watch,40);
  /* Musical Platforms finally has music: a tiny generative loop that really stops */
  var SCALE=[262,330,392,440,523,659];
  function music(){if(gameMode!=='musical'||!cfg.mu||!ctxOn())return;var lbl=document.getElementById('hud-meter'),on=lbl&&/playing/i.test(lbl.textContent);if(!on){if(mus){mus=0;play('stop');}return;}var n=performance.now();if(n-mus<150)return;mus=n;step++;var v=.35*cfg.mu;tone({f:SCALE[(step*2+(step>>3))%6]*(step%8>5?2:1),d:.12,v:.2*v+.02,w:'triangle'});if(step%4===0)tone({f:SCALE[(step>>4)%4]/2,d:.24,v:.4*v,w:'sine'});if(step%2)noise({f:7000,d:.03,v:.1*v});}
  /* ---------- hooks: HUD messages, toasts, cards ---------- */
  function mo(id,fn,o){var e=document.getElementById(id);if(e)new MutationObserver(fn).observe(e,o||{childList:true});}
  setTimeout(function(){mo('hud-feed',function(m){if(m.some(function(x){return x.addedNodes.length;}))play(gameMode==='cards'?'card':'feed');});
    var at='';mo('hud-alert',function(){var t=document.getElementById('hud-alert').textContent;if(t&&t!==at){play(/boom|explod/i.test(t)?'boom':/red|stop|freeze/i.test(t)?'stop':/green|go/i.test(t)?'green':'alert');}at=t;},{childList:true,characterData:true,subtree:true});
    mo('orbtxt',function(){var t=document.getElementById('orbtxt').textContent;if(t)play(/boom|explod/i.test(t)?'boom':'alert');},{childList:true});
    new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(/trophy-pop/.test(n.className||''))play('trophy');});});}).observe(document.body,{childList:true});},300);
  /* ---------- settings ---------- */
  function set(k,v){cfg[k]=v;save();if(k==='on'){if(v)unlock();else if(ac)try{ac.suspend();}catch(e){}}paintUI();}
  function rows(){return '<div class="section-label"><span>Sound</span></div><div class="toggle-row" id="snd-row" role="button" tabindex="0" data-testid="sound-toggle"><div><div class="tlbl">Sound</div><div class="tsub">Effects, flea voices and music</div></div><div class="tsw'+(cfg.on?' on':'')+'"><i></i></div></div>'+[['fx','Effects'],['vo','Flea voices'],['mu','Music']].map(function(r){return '<label class="st-sl"><span>'+r[1]+'</span><input type="range" min="0" max="100" value="'+Math.round(cfg[r[0]]*100)+'" data-snd="'+r[0]+'" data-testid="sound-'+r[0]+'-slider"><b>'+Math.round(cfg[r[0]]*100)+'%</b></label>';}).join('');}
  function paintUI(){var g=document.querySelector('#sg-display .sgroup-b');if(g){var b=document.getElementById('snd-box');if(!b){b=document.createElement('div');b.id='snd-box';g.insertBefore(b,g.firstChild);b.addEventListener('click',function(e){if(e.target.closest('#snd-row'))set('on',cfg.on?0:1);});b.addEventListener('input',function(e){var k=e.target.dataset.snd;if(!k)return;cfg[k]=e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%';save();});b.addEventListener('change',function(e){if(e.target.dataset.snd==='vo')voice(player||saved[0],'hello');});}b.innerHTML=rows();}
    ['snd-pause','snd-top'].forEach(function(i){var x=document.getElementById(i);if(x){x.textContent=cfg.on?'🔊':'🔇';x.setAttribute('aria-label',cfg.on?'Mute sound':'Turn sound on');}});}
  setTimeout(function(){var gear=document.getElementById('ltop-gear');if(gear){var t=document.createElement('button');t.id='snd-top';t.className=gear.className;t.setAttribute('data-testid','lobby-sound-toggle');t.onclick=function(){set('on',cfg.on?0:1);};gear.parentNode.insertBefore(t,gear);}
    var pc0=document.querySelector('#pause-overlay .card');if(pc0){var p=document.createElement('button');p.id='snd-pause';p.setAttribute('data-testid','pause-sound-toggle');p.onclick=function(){set('on',cfg.on?0:1);};pc0.appendChild(p);}paintUI();},200);setTimeout(paintUI,1000);
  return {play:play,voice:voice,voiceOf:voiceOf,set:set,cfg:cfg,names:Object.keys(FX),state:function(){return ac?ac.state:'none';}};
})();
window.FreaSound=FreaSound;
