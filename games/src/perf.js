/* ===================== FREA! PLUS — PERFORMANCE ENGINE =====================
   3 levels:  Auto (default) · Lite · High
   - Lite: 1-1.5x resolution, canvas shadowBlur hard-disabled (all 60+ call sites), particle cap,
           no sparks, CSS backdrop-filter off, 60 or 30 FPS by quality tier (sim always 60 steps/s).
   - High: full effects, 60 FPS.
   - Auto: Lite on phones / low-core / low-memory devices; High elsewhere, with a frame-time
           watchdog that drops to Lite if the device can't hold ~45 FPS in a match.
   Also normalises the simulation to a fixed 60 steps/sec on every screen (120/144Hz screens
   no longer run the game faster), because physics in base.html is per-frame, not dt-scaled. */
var FreaPerf=(function(){
  var KEY='frea_perf_lvl',STEP=1000/60;
  function el(id){return document.getElementById(id);}
  function load(){try{var v=localStorage.getItem(KEY);if(v==='auto'||v==='lite'||v==='high')return v;
      /* migrate the old on/off toggle */var o=localStorage.getItem('frea_perf');if(o==='1')return 'lite';}catch(e){}return 'auto';}
  var level=load(),autoLite=null,watchDropped=false;
  /* ---------- device heuristic for Auto ---------- */
  function weakDevice(){try{
      var ua=navigator.userAgent||'',touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
      var sw=Math.min(screen.width||innerWidth,screen.height||innerHeight);
      var phone=/iPhone|iPod|Android.+Mobile|Mobile Safari/i.test(ua)||(touch&&sw<=520);
      var cores=navigator.hardwareConcurrency||8,mem=navigator.deviceMemory||8;
      return phone||cores<=4||mem<=4;}catch(e){return false;}}
  function resolved(){if(level==='auto'){if(autoLite==null)autoLite=weakDevice();return (autoLite||watchDropped)?'lite':'high';}return level;}
  function isLite(){return resolved()==='lite';}

  /* ---------- shadowBlur kill-switch on the real canvas context ---------- */
  var realCtx=ctx,shadowKilled=false;
  function killShadows(on){try{
      if(on&&!shadowKilled){realCtx.shadowBlur=0;Object.defineProperty(realCtx,'shadowBlur',{configurable:true,get:function(){return 0;},set:function(){}});shadowKilled=true;}
      else if(!on&&shadowKilled){delete realCtx.shadowBlur;realCtx.shadowBlur=0;shadowKilled=false;}}catch(e){}}

  function apply(silent){var lite=isLite();perfMode=lite;killShadows(lite);
    try{document.body.classList.toggle('frea-lite',lite);}catch(e){}
    try{rsz();if(STATE==='play'||STATE==='countdown')worldBounds();}catch(e){}
    if(lite){parts.length=Math.min(parts.length,PCAP);sparks.length=0;}
    renderUI();}

  /* ---------- quality tiers for phones (Lite) ----------
     0: 1.5x resolution, 60 FPS   1: 1.5x, 30 FPS   2: 1x, 30 FPS
     Auto starts at 0 and steps down as soon as a frame costs too much or arrives late, which is also what
     happens when a phone warms up and throttles. Choosing Lite by hand pins tier 1 (coolest while still sharp). */
  var tier=0,TK='frea_perf_tier';
  try{var tv=JSON.parse(localStorage.getItem(TK)||'null');if(tv&&Date.now()-tv.t<864e5)tier=Math.max(0,Math.min(2,tv.v|0));}catch(e){}
  function curTier(){return level==='lite'?Math.max(1,tier):tier;}
  function dpr(){var d=window.devicePixelRatio||1;return isLite()?Math.min(d,curTier()<2?1.5:1):Math.min(2,d);}
  function setTier(v){tier=v;try{localStorage.setItem(TK,JSON.stringify({v:v,t:Date.now()}));}catch(e){}try{rsz();if(STATE==='play'||STATE==='countdown')worldBounds();}catch(e){}}

  /* ---------- fixed-step loop wrapper (sim always 60/s) ---------- */
  /* sim-only steps get a context whose every call is a no-op, and skip scenery/characters completely.
     (They used to run the full drawing code into a 1x1 canvas: 2-4x the work for frames nobody sees.) */
  var nil=function(){},grad={addColorStop:nil},noop={canvas:C};
  (function(){for(var k in realCtx){try{if(typeof realCtx[k]==='function')noop[k]=nil;}catch(e){}}
    noop.createLinearGradient=noop.createRadialGradient=noop.createConicGradient=function(){return grad;};noop.createPattern=function(){return null;};
    noop.measureText=function(s){return {width:String(s).length*7,actualBoundingBoxAscent:8,actualBoundingBoxDescent:2};};
    noop.getTransform=function(){return new DOMMatrix();};noop.isPointInPath=noop.isPointInStroke=function(){return false;};noop.getLineDash=function(){return [];};
    noop.getImageData=function(x,y,w,h){return new ImageData(Math.max(1,w|0),Math.max(1,h|0));};})();
  var skip=false;
  function gate(o,k){var f=o[k];o[k]=function(){if(skip)return;return f.apply(this,arguments);};}
  gate(Flea.prototype,'draw');gate(Platform.prototype,'draw');
  var _dbg=drawBG;drawBG=function(){if(skip)return;return _dbg.apply(this,arguments);};
  var _doi=drawOrbIndicator;drawOrbIndicator=function(){if(skip)return;return _doi.apply(this,arguments);};
  var _dft=drawFleaTargets;drawFleaTargets=function(){if(skip)return;return _dft.apply(this,arguments);};
  if(typeof drawEmotes==='function'){var _dem=drawEmotes;drawEmotes=function(){if(skip)return;return _dem.apply(this,arguments);};}

  var PCAP=70,acc=0,lastTs=0,_loop=loop;
  /* governor: average script time per shown frame + how many frames arrive late */
  var wSum=0,wN=0,wStart=0,gWork=0,gN=0,gLate=0;
  function watch(dtReal,work,need){if(level==='high'||STATE!=='play'||isPaused||document.hidden)return;var now=performance.now();if(!wStart)wStart=now;
    if(now-wStart<2500)return;/* ignore warm-up */
    if(!isLite()){if(level!=='auto')return;wSum+=dtReal;wN++;
      if(wN>=180){var avg=wSum/wN;wSum=0;wN=0;if(avg>22){watchDropped=true;apply();}}return;}
    gWork+=work;gN++;if(dtReal>need*STEP*1.6)gLate++;
    if(gN>=(need>1?60:120)){var w=gWork/gN,late=gLate/gN,t=curTier();gWork=gN=gLate=0;
      if(t===0&&(w>6.5||late>.18))setTier(1);else if(t===1&&(w>18||late>.3))setTier(2);}}
  function step(ts,draw){lt=ts-STEP;var saved=ctx;if(!draw){ctx=noop;skip=true;}
    try{_loop(ts);}finally{ctx=saved;skip=false;}if(fid){cancelAnimationFrame(fid);fid=null;}}

  /* ---------- lobby sleeps during a match, canvas sleeps behind menus ---------- */
  var inGame=null,gameT=0;
  function sleepLobby(ts){var g=STATE!=='title';if(g===inGame)return;if(g){if(!gameT)gameT=ts;if(ts-gameT<1100)return;}inGame=g;gameT=0;document.body.classList.toggle('frea-ingame',g);}
  var coverT=0,covered=false;
  function menuOpen(ts){if(ts-coverT>250){coverT=ts;covered=!!document.querySelector('.modal.open,#frea-shop.show,#studio.show,#party-setup.show,#zen-choose.show,#fw-map.show');}return covered;}

  var drawn=0;
  loop=function(ts){
    if(document.hidden){fid=requestAnimationFrame(loop);return;}
    sleepLobby(ts);
    if(!lastTs||ts-lastTs>250){lastTs=ts;acc=STEP;}/* first frame / resumed tab */
    var lite=isLite(),title=STATE==='title';
    if(isPaused||(title&&(menuOpen(ts)||document.body.classList.contains('studio-open')))){lastTs=ts;acc=0;if(isPaused||lite){fid=requestAnimationFrame(loop);return;}}
    var d=ts-lastTs;
    var need=title?(lite?3:2):(lite&&curTier()>0?2:1);
    acc+=d;lastTs=ts;
    var n=Math.floor((acc+2)/STEP);
    if(n<need){fid=requestAnimationFrame(loop);return;}
    if(n>4){n=4;acc=4*STEP;}
    var t0=performance.now(),real=ts-(drawn||ts);drawn=ts;
    var simTs=ts-(n-1)*STEP;
    for(var i=0;i<n;i++){step(simTs+i*STEP,i===n-1);acc-=STEP;}
    if(lite&&parts.length>PCAP)parts.splice(0,parts.length-PCAP);
    if(lite&&sparks.length)sparks.length=0;
    watch(real,performance.now()-t0,need);
    fid=requestAnimationFrame(loop);};

  /* ---------- settings UI: Auto / Lite / High ---------- */
  function renderUI(){var sw=el('sw-perf');if(!sw)return;var row=sw.closest('.toggle-row');
    var box=el('perf-levels');
    if(!box){sw.style.display='none';box=document.createElement('div');box.id='perf-levels';box.className='layout-row perf-levels';box.setAttribute('data-testid','perf-levels');
      if(row&&row.parentNode)row.parentNode.insertBefore(box,row.nextSibling);
      box.addEventListener('click',function(e){var b=e.target.closest('[data-perf]');if(!b)return;set(b.dataset.perf);});}
    var lbl=row&&row.querySelector('.tsub');
    var r=resolved();if(lbl)lbl.textContent=level==='auto'?('Auto: using '+(r==='lite'?'Lite':'High')+' on this device'+(watchDropped?' (low frame rate detected)':'')):
      (level==='lite'?'Lite: 30 FPS, no glow or blur. Coolest, best battery':'High: full glow, blur & particles');
    box.innerHTML=[['auto','Auto'],['lite','Lite'],['high','High']].map(function(p){var on=p[0]===level;return '<button class="lbtn'+(on?' active':'')+'" data-perf="'+p[0]+'" data-testid="perf-mode-'+p[0]+'" aria-pressed="'+on+'">'+p[1]+'</button>';}).join('');}
  function set(v){if(v!=='auto'&&v!=='lite'&&v!=='high')return;level=v;watchDropped=false;tier=0;gWork=gN=gLate=0;wSum=wN=0;wStart=0;try{localStorage.setItem(KEY,v);localStorage.setItem('frea_perf',resolved()==='lite'?'1':'0');}catch(e){}apply();
    try{flash('Graphics: '+(v==='auto'?'Auto ('+(isLite()?'Lite':'High')+')':v==='lite'?'Lite':'High'),'#c6ff3d');}catch(e){}}
  /* pause rendering entirely while the tab/app is hidden (saves battery & heat) */
  document.addEventListener('visibilitychange',function(){lastTs=0;});
  apply(true);setTimeout(renderUI,80);setTimeout(renderUI,800);
  return {level:function(){return level;},tier:curTier,dpr:dpr,setTier:setTier,resolved:resolved,set:set,isLite:isLite};
})();
window.FreaPerf=FreaPerf;
/* ---- DOM thrash guards (big win on phones, esp. Hoops): skip no-op text writes and
   coalesce scoreboard rebuilds to ≤ 5/sec (it was rebuilding + re-animating every frame) ---- */
(function(){try{var d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');if(d&&d.set){Object.defineProperty(Node.prototype,'textContent',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){v=v==null?'':String(v);var fc=this.firstChild;if(this.nodeType===1&&fc&&fc===this.lastChild&&fc.nodeType===3&&fc.data===v)return;d.set.call(this,v);}});}}catch(e){}
  try{if(typeof updScore==='function'){var _us=updScore,last=0,pend=0,sig='';updScore=function(){var n=performance.now();
      var k='';try{k=gameMode+'|'+STATE+'|'+fleas.map(function(f){return (f.score|0)+':'+(f.matchPoints|0)+':'+(f.infected?1:0)+':'+(f.hidden?1:0);}).join(',')+'|'+(typeof hoopScore!=='undefined'?hoopScore.home+'-'+hoopScore.away:'');}catch(e){k=String(n);}
      if(k===sig&&n-last<1000)return;if(n-last>=200){last=n;sig=k;return _us.apply(this,arguments);}
      if(!pend)pend=setTimeout(function(){pend=0;last=performance.now();try{sig='';_us();}catch(e){}},200-(n-last));};}}catch(e){}})();
