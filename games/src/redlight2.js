/* ===================== RED LIGHT, GREEN LIGHT 2 =====================
   1. Fair rules on every screen: red judges what you DO, not where you are.
      · The moment it turns red every flea in the air brakes and drops straight down.
      · A short reaction window blocks late flings without a penalty.
      · After that ANY fling (ground, wall, ceiling or mid-air) = caught, sent back, out until green.
      · Being pushed, carried or sliding never counts against you.
   2. CPU fleas fling exactly like people: aim, visible slingshot wind-up, release, same top
      speed, mid-air re-flings, reaction time and slip-ups (all scaled by CPU Skill).
   3. Obstacle course: walls, gates, hanging pillars, lifts and swinging hammers in the way,
      plus mud, webs and headwinds that slow everyone down. Moving parts freeze on red. */
var FreaRL=(function(){
  var X=EXTRA_MODES.redlight;if(!X)return null;
  var O={list:[],mud:[],web:[],fan:[],ham:[],pads:[],t:0,redId:0},AI_BASE=AI_MAX,GRACE=600,START=X.START;
  var stats={flings:0,air:0,caught:0,blocked:0,hits:0};
  function on(){return gameMode==='redlight';}
  function live(){return on()&&STATE==='play';}
  function S(){try{return FreaModes.state()||{};}catch(e){return {};}}
  function red(){return live()&&S().ph==='red';}
  function now(){return Date.now();}
  function rnd(a,b){return a+Math.random()*(b-a);}
  function party(){try{return !!(window.FreaParty&&FreaParty.status());}catch(e){return false;}}
  function skill(){try{return FreaModeSettings.skill();}catch(e){return 'normal';}}
  var SK={easy:{wait:[650,1350],wind:[420,700],err:.17,air:.12,slip:.24,pow:.8},normal:{wait:[260,680],wind:[280,480],err:.08,air:.4,slip:.13,pow:.95},pro:{wait:[110,300],wind:[190,320],err:.03,air:.7,slip:.05,pow:1}};
  function sk(){return SK[skill()]||SK.normal;}
  function feed(t,c){try{FreaHud2.feed(t,c,'bolt');}catch(e){}}
  function poof(x,y,c,n){for(var i=0;i<n;i++){var a=Math.random()*7,s=1.5+Math.random()*4;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,l:1,r:2+Math.random()*3,c:c});}}
  function floorY(){return WORLD_H-60;}
  function onFloor(f){return f.stuck&&f.y+f.h>floorY()-4;}

  /* ======================= course ======================= */
  function solid(x,y,w,h,k){var p=new Platform({kind:'rect',x:x,y:y,w:w,h:h});p._kind='rect';p._rl=k;p.draw=drawSolid;platforms.push(p);O.list.push({k:k,x:x,w:w});return p;}
  var MAKE={
    wall:function(x){var h=(floorY())*rnd(.34,.54);solid(x-18,floorY()-h,36,h,'wall');},
    gate:function(x){var F=floorY(),gap=Math.max(180,F*.27),y=rnd(F*.18,F*.72-gap*.5);solid(x-18,0,36,y,'gate');solid(x-18,y+gap,36,F-y-gap,'gate');},
    hang:function(x){var F=floorY(),h=F-Math.max(165,F*rnd(.26,.36));solid(x-18,0,36,h,'hang');},
    lift:function(x){var F=floorY(),h=Math.max(130,F*.26),top=F*.12,bot=F-h-70,p=solid(x-22,(top+bot)/2,44,h,'lift');p._mv={axis:'y',range:(bot-top)/2,speed:.00135};p.mv=p._mv;},
    hammer:function(x){var L=floorY()*rnd(.7,.8);O.ham.push({x:x,L:L,r:27,ph:Math.random()*6,bx:x,by:L});O.list.push({k:'hammer',x:x-40,w:80});},
    mud:function(x){var w=rnd(220,300);O.mud.push({x:x-w/2,w:w});O.list.push({k:'mud',x:x-w/2,w:w});},
    web:function(x){var F=floorY(),h=F*rnd(.5,.64),low=Math.random()<.4,w=rnd(120,170);O.web.push({x:x-w/2,y:low?F-h:0,w:w,h:h,low:low});O.list.push({k:'web',x:x-w/2,w:w});},
    fan:function(x){var w=rnd(260,340);O.fan.push({x:x-w/2,w:w});O.list.push({k:'fan',x:x-w/2,w:w});}
  };
  function level(){if(party())return 'normal';try{return FreaModeSettings.get('redlight','obs')||'normal';}catch(e){return 'normal';}}
  X.build=function(){O={list:[],mud:[],web:[],fan:[],ham:[],pads:[],t:0,redId:0};
    var lv=level(),gap={off:[0,0],few:[1050,1350],normal:[600,790],lots:[430,540]}[lv]||[600,790],end=WORLD_W-220-380,bag=[],last='';
    function next(){if(!bag.length)bag=Object.keys(MAKE).sort(function(){return Math.random()-.5;});var k=bag.pop();if(k===last&&bag.length){bag.unshift(k);k=bag.pop();}last=k;return k;}
    var xs=[],x=880;if(lv!=='off')while(x<end){xs.push(x);MAKE[xs.length===1?'wall':next()](x);x+=rnd(gap[0],gap[1]);}
    /* resting ledges and boost pads live in the open stretches between obstacles */
    var pts=xs.length?xs:[];if(!pts.length)for(x=880;x<end;x+=700)pts.push(x);
    for(var i=0;i<pts.length;i++){var a=pts[i],b=i+1<pts.length?pts[i+1]:a+700,room=b-a;
      if(room>520&&Math.random()<.55){var w=rnd(90,130),p=new Platform({kind:'rect',x:a+room/2-w/2,y:floorY()-rnd(110,Math.min(240,floorY()*.4)),w:w,h:18});p._kind='rect';platforms.push(p);}
      if(i%3===1&&room>500)O.pads.push(a+room/2-55);}
    return true;};
  function freeSpot(f,x){var y=floorY()-f.h-2;for(var i=0;i<80&&x>20;i++){if(!window.FreaUnstick||FreaUnstick.free(x,y,f.w,f.h))break;x-=12;}return {x:Math.max(20,x),y:y};}

  /* ======================= rules ======================= */
  var _set=X.set;
  X.set=function(ph){var r=_set.apply(this,arguments),s=S(),t=now();
    platforms.forEach(function(p){if(p._mv)p.mv=ph==='red'?null:p._mv;});
    if(ph==='red'){O.redId++;s.grace=GRACE;var c=sk();
      fleas.forEach(function(f){f._slip=!f.isP&&Math.random()<c.slip?t+GRACE+rnd(150,900):0;if(!f._slip)f._wind=null;});
      try{if(player&&navigator.vibrate)navigator.vibrate(70);}catch(e){}}
    else fleas.forEach(function(f){f._slip=0;if(!f.isP)f._next=t+rnd(120,ph==='green'?520:300);});
    return r;};
  X.caught=function(f){if(f._rlOut===O.redId)return;f._rlOut=O.redId;stats.caught++;f._wind=null;f._vault=null;
    var back=Math.min(900,Math.max(500,WORLD_W*.06)),p;poof(f.cx,f.cy,'#ff3b5c',16);p=freeSpot(f,f.x-back);
    f.x=p.x;f.y=p.y;f.vx=0;f.vy=0;f.stuck=true;f.onG=true;f.platform=platforms[0]||null;f.angle=0;f.frozen=now()+900;f.lastStuckPos={x:f.x,y:f.y,t:now()};
    if(f.isP){aim.on=false;aim.dragging=false;camera.shake=12;flash('CAUGHT MOVING! BACK YOU GO','#ff3b5c');}else maybeSay(f,'Nooo!',1000);};
  X.tick=function(dt){var s=S();s.pt-=dt;if(s.pt<=0)X.set(s.ph==='green'?'yellow':(s.ph==='yellow'?'red':'green'));
    var isRed=s.ph==='red';if(isRed){if(s.grace>0)s.grace-=dt;}else O.t+=dt;
    O.ham.forEach(function(h){var a=Math.sin(O.t*.0019+h.ph)*.95;h.bx=h.x+Math.sin(a)*h.L;h.by=Math.cos(a)*h.L;h.a=a;});
    for(var i=0;i<fleas.length;i++){var f=fleas[i];
      if(!f.stuck&&!(f.frozen&&now()<f.frozen)){vault(f);if(isRed){f.vx*=.78;if(f.vy<0)f.vy*=.72;}else hazards(f);}
      else if(!isRed&&!(f.frozen&&now()<f.frozen))hammer(f);
      f.rlProg=Math.max(0,Math.min(100,(f.cx-START)/(s.fin-START)*100));if(f.cx>=s.fin){endGame(f);return;}}};
  /* every fling in this mode goes through here: people and CPUs get the same rules */
  var _launch=Flea.prototype.launch;
  Flea.prototype.launch=function(vx,vy){
    if(!live())return _launch.apply(this,arguments);
    if(red()){if(S().grace>0||this._rlOut===O.redId||(this.frozen&&now()<this.frozen)){stats.blocked++;if(this.isP&&now()-(O.hint||0)>900){O.hint=now();flash(this._rlOut===O.redId?'WAIT FOR GREEN':'RED! HOLD STILL','#ff3b5c');}return;}
      X.caught(this);return;}
    if(inMud(this)){vx*=.5;vy*=.62;poof(this.cx,this.y+this.h,'#8a5a34',8);if(this.isP)feed('Mud: weak fling','#c98a4e');}
    var side=sideOf(this),v=null;
    if(side&&vx*side.d>0&&Math.abs(vy)>1.5){v={p:side.p,vx:vx,d:side.d,up:vy<0,t:now()};this.x-=side.d*1.5;vx=0;}
    var r=_launch.call(this,vx,vy);this._vault=v;stats.flings++;return r;};
  /* flinging up (or down) along a wall you cling to: slide past its edge, then carry on forward */
  function sideOf(f){var p=f.stuck&&f.platform;if(!p||p.kind!=='rect'||p.w>WORLD_W*.5)return null;if(f.y+f.h<=p.y+1||f.y>=p.y+p.h-1)return null;if(Math.abs(f.x+f.w-p.x)<3)return {p:p,d:1};if(Math.abs(f.x-p.x-p.w)<3)return {p:p,d:-1};return null;}
  function vault(f){var v=f._vault;if(!v)return;if(now()-v.t>1800||(v.up&&f.vy>0)){f._vault=null;return;}
    if(v.up?f.y+f.h<v.p.y-2:f.y>v.p.y+v.p.h+2){f.vx=v.vx*.85;f._vault=null;}}
  function inMud(f){if(!onFloor(f))return false;return O.mud.some(function(m){return f.cx>m.x&&f.cx<m.x+m.w;});}
  function inWeb(x,y){for(var i=0;i<O.web.length;i++){var w=O.web[i];if(x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)return w;}return null;}
  function inFan(x){for(var i=0;i<O.fan.length;i++){var w=O.fan[i];if(x>w.x&&x<w.x+w.w)return w;}return null;}
  function slow(o,x,y){if(inWeb(x,y)){var sp=Math.hypot(o.vx,o.vy);if(sp>4.5){o.vx*=.86;o.vy*=.86;}return 'web';}if(inFan(x)){if(o.vx>-4)o.vx-=.62;return 'fan';}return '';}
  function hazards(f){var k=slow(f,f.cx,f.cy);if(k&&f._rlIn!==k){if(f.isP)feed(k==='web'?'Cobweb: slowed down':'Headwind: fling harder',k==='web'?'#dfe6ff':'#8fe8ff');}f._rlIn=k;hammer(f);}
  function hammer(f){for(var i=0;i<O.ham.length;i++){var h=O.ham[i];if(Math.abs(h.bx-f.cx)>90||(f._hamT&&now()-f._hamT<900))continue;if(Math.hypot(h.bx-f.cx,h.by-f.cy)<h.r+f.w*.42){f._hamT=now();stats.hits++;f._wind=null;f._vault=null;f.stuck=false;f.platform=null;f.onG=false;f.vx=-11;f.vy=-7;f.sq=.6;poof(f.cx,f.cy,'#ffd23d',12);if(f.isP){camera.shake=10;feed('Bonk! Watch the hammer','#ffd23d');}}}}

  /* ======================= CPU fleas fling like people ======================= */
  function top(){var st=.82;try{st=FreaGameplay.feel().strength;}catch(e){}return PLAYER_MAX*st;}
  function sim(f,vx,vy,near){var x=f.cx,y=f.cy,o={vx:vx,vy:vy},hw=f.w*.42,hh=f.h*.42,sd=sideOf(f),v=null,F=floorY(),n=0;
    if(sd&&vx*sd.d>0&&Math.abs(vy)>1.5){v=sd;o.vx=0;x-=sd.d*1.5;}
    if(inMud(f)){o.vx*=.5;o.vy*=.62;if(v)vx*=.5;}
    for(;n<130;n++){o.vy+=GRAV;var sp=Math.hypot(o.vx,o.vy);if(sp>PLAYER_MAX){o.vx*=PLAYER_MAX/sp;o.vy*=PLAYER_MAX/sp;}
      var st=Math.max(1,Math.ceil(Math.max(Math.abs(o.vx),Math.abs(o.vy))/14));
      for(var s=0;s<st;s++){x+=o.vx/st;y+=o.vy/st;if(y>F-hh)return {x:x,y:F-hh,t:n,fl:1};if(y<16)return {x:x,y:16,t:n};
        for(var k=0;k<near.length;k++){var p=near[k];if(x+hw>p.x&&x-hw<p.x+p.w&&y+hh>p.y&&y-hh<p.y+p.h&&!(n<3&&v&&p===v.p))return {x:x,y:y,t:n,p:p};}}
      o.vx*=.985;o.vy*=.985;slow(o,x,y);
      if(v){if(vy<0?(o.vy>0):false)v=null;else if(vy<0?y+hh<v.p.y-2:y-hh>v.p.y+v.p.h+2){o.vx=vx*.85;v=null;}}
      if(x>=WORLD_W-220)return {x:x,y:y,t:n,win:1};}
    return {x:x,y:y,t:n};}
  function plan(f,c){var near=platforms.filter(function(p,i){return i>=3&&!p.gone&&p.kind==='rect'&&p.x<f.cx+2400&&p.x+p.w>f.cx-260;}),best=null,bs=-1e9,mx=top();
    for(var a=-1.5;a<=1.01;a+=.19)for(var u=.35;u<=1.01;u+=.2166){var pw=Math.pow(u,1.4)*c.pow,vx=Math.cos(a)*mx*pw,vy=Math.sin(a)*mx*pw,r=sim(f,vx,vy,near),d=r.x-f.cx;
      if(onFloor(f)&&vy>-1)continue;
      var sc=d-r.t*5.5+(r.win?500:0)+rnd(0,60);
      if(r.fl&&O.mud.some(function(m){return r.x>m.x-6&&r.x<m.x+m.w+6;}))sc-=230;
      if(d<30){var q=r.p||(f.platform!==platforms[0]&&f.platform);sc-=120;if(q&&r.p===q&&r.y<f.cy)sc+=Math.min(150,(f.cy-r.y)*.5);}
      if(sc>bs){bs=sc;best={a:a,u:pw,d:d};}}
    if(!best)return null;
    /* wedged with no good line: back off a little like a person would */
    if(best.d<30&&(f._stall=(f._stall||0)+1)>1){f._stall=0;best={a:-Math.PI+rnd(.7,1.1),u:.36};}else if(best.d>=30)f._stall=0;
    best.a+=rnd(-1,1)*c.err;best.u*=1+rnd(-1,.6)*c.err;var V=mx*Math.max(.15,Math.min(1,best.u));return {vx:Math.cos(best.a)*V,vy:Math.sin(best.a)*V,u:best.u};}
  function wind(f,c,air){var v=plan(f,c);if(!v)return;var t=now();f._wind={t:t,d:air?rnd(130,220):rnd(c.wind[0],c.wind[1]),vx:v.vx,vy:v.vy,u:v.u,air:air};f.face=v.vx>=0?1:-1;}
  function drive(f){if(f.hidden||(f.frozen&&now()<f.frozen))return;var s=S(),t=now(),c=sk(),w=f._wind;
    if(s.ph==='red'){if(f._slip&&t>f._slip){f._slip=0;f.launch(6,-8);}return;}
    if(w){if(!f.stuck&&!w.air){f._wind=null;return;}if(!w.air)f.sq=1-Math.min(1,(t-w.t)/w.d)*.38*(.5+w.u*.5);
      if(t-w.t>=w.d){f._wind=null;f.launch(w.vx,w.vy);f.face=w.vx>=0?1:-1;f._next=t+rnd(c.wait[0],c.wait[1]);f._airT=Math.random()<c.air?t+rnd(420,900):0;if(w.air)stats.air++;}return;}
    if(f.stuck){if(!f._was){f._was=1;f._next=Math.max(f._next||0,t+rnd(c.wait[0],c.wait[1]));}if(t>=(f._next||0)&&(s.ph==='green'||s.pt>420)){if(O.budget>0){O.budget--;wind(f,c,false);}}}
    else{f._was=0;if(f._airT&&t>f._airT&&f.vy>0&&!f._vault&&O.budget>0){f._airT=0;O.budget--;wind(f,c,true);}}}
  var _ai=Flea.prototype.aiUpdate;Flea.prototype.aiUpdate=function(dt){if(!on())return _ai.apply(this,arguments);if(live()&&!this.isP)drive(this);};
  X.aiHold=function(){return true;}; /* the generic crawl / unstuck helpers stay out of this mode */
  /* look a little ahead so narrow phone screens see what is coming */
  X.camTarget=function(){return player?{cx:player.cx+W*.2,cy:player.cy}:null;};

  /* ======================= drawing ======================= */
  var COL={wall:['#ff9d5c','#d9541e'],gate:['#b58cff','#6a3fd6'],hang:['#ff7fb8','#c22a74'],lift:['#6fe3ff','#1d86c9']};
  function drawSolid(cx,cy){var x=this.x-cx,y=this.y-cy,w=this.w,h=this.h;if(x>W+12||x+w<-12||y>H||y+h<0)return;var c=COL[this._rl]||COL.wall,g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,c[1]);g.addColorStop(.35,c[0]);g.addColorStop(1,c[1]);
    ctx.save();ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x+5,y+4,w,h-4);ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.fill();ctx.save();ctx.clip();
    ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=9;var y0=Math.max(-40,y-(y<-40?(y%34):0));ctx.beginPath();for(var yy=y+((Math.floor((y0-y)/34))*34);yy<Math.min(H+40,y+h+40);yy+=34){ctx.moveTo(x-6,yy+20);ctx.lineTo(x+w+6,yy-12);}ctx.stroke();ctx.restore();
    ctx.strokeStyle='rgba(20,10,40,.55)';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.stroke();
    ctx.fillStyle=c[0];[this._rl==='hang'||this._rl==='lift'||this.y<=0?y+h-14:null,this._rl!=='hang'&&this.y>0?y:null].forEach(function(v){if(v===null)return;ctx.beginPath();ctx.roundRect(x-6,v,w+12,14,7);ctx.fill();ctx.stroke();});
    if(this._rl==='lift'){ctx.fillStyle='rgba(255,255,255,.9)';var m=x+w/2,q=y+h/2;ctx.beginPath();ctx.moveTo(m,q-24);ctx.lineTo(m+9,q-10);ctx.lineTo(m-9,q-10);ctx.closePath();ctx.moveTo(m,q+24);ctx.lineTo(m+9,q+10);ctx.lineTo(m-9,q+10);ctx.closePath();ctx.fill();}
    ctx.restore();}
  function zones(cx,cy){var F=floorY()-cy,t=O.t/1000;
    O.fan.forEach(function(z){var x=z.x-cx;if(x>W+50||x+z.w<-50)return;ctx.save();var g=ctx.createLinearGradient(x,0,x+z.w,0);g.addColorStop(0,'rgba(143,232,255,0)');g.addColorStop(1,'rgba(143,232,255,.2)');ctx.fillStyle=g;ctx.fillRect(x,-cy,z.w,floorY());
      ctx.strokeStyle='rgba(220,248,255,.6)';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();for(var i=0;i<12;i++){var yy=-cy+30+i*(floorY()-60)/12,k=((t*(1.1+(i%3)*.25)+i*.37)%1),xx=x+z.w*(1-k),l=26+(i%4)*9;if(xx-l<x)continue;ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx-l/2,yy-6,xx-l,yy);}ctx.stroke();
      var fx=x+z.w,fy=F-46;ctx.fillStyle='#31405f';ctx.beginPath();ctx.roundRect(fx-5,fy,10,46,4);ctx.fill();ctx.translate(fx,fy);ctx.fillStyle='#22304c';ctx.beginPath();ctx.arc(0,0,29,0,7);ctx.fill();ctx.strokeStyle='#8fe8ff';ctx.lineWidth=3;ctx.stroke();ctx.rotate(t*14);ctx.fillStyle='#bdf3ff';for(i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.ellipse(12,0,12,6,.35,0,7);ctx.fill();}ctx.restore();});
    O.web.forEach(function(z){var x=z.x-cx,y=z.y-cy;if(x>W+20||x+z.w<-20)return;ctx.save();ctx.fillStyle='rgba(225,232,255,.1)';ctx.beginPath();ctx.roundRect(x,y,z.w,z.h,16);ctx.fill();ctx.clip();ctx.strokeStyle='rgba(235,240,255,.62)';ctx.lineWidth=1.6;var ox=x+z.w/2,oy=z.low?y+z.h:y,dir=z.low?-1:1,R=Math.hypot(z.w,z.h);ctx.beginPath();
      for(var i=0;i<=8;i++){var a=i/8*Math.PI;ctx.moveTo(ox,oy);ctx.lineTo(ox+Math.cos(a)*R,oy+dir*Math.sin(a)*R);}
      for(var r=26;r<R;r+=34)for(i=0;i<8;i++){var a1=i/8*Math.PI,a2=(i+1)/8*Math.PI,am=(a1+a2)/2;ctx.moveTo(ox+Math.cos(a1)*r,oy+dir*Math.sin(a1)*r);ctx.quadraticCurveTo(ox+Math.cos(am)*r*.86,oy+dir*Math.sin(am)*r*.86,ox+Math.cos(a2)*r,oy+dir*Math.sin(a2)*r);}ctx.stroke();ctx.restore();});
    O.mud.forEach(function(z){var x=z.x-cx;if(x>W+20||x+z.w<-20)return;ctx.save();var g=ctx.createLinearGradient(0,F-8,0,F+22);g.addColorStop(0,'#9a673c');g.addColorStop(1,'#4d2f1a');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,F+4);ctx.bezierCurveTo(x+z.w*.1,F-10,x+z.w*.3,F-8,x+z.w*.5,F-6);ctx.bezierCurveTo(x+z.w*.7,F-10,x+z.w*.9,F-8,x+z.w,F+4);ctx.quadraticCurveTo(x+z.w*.5,F+34,x,F+4);ctx.fill();
      for(var i=0;i<6;i++){var k=(t*.5+i*.31)%1;ctx.globalAlpha=1-k;ctx.fillStyle='#b98352';ctx.beginPath();ctx.arc(x+z.w*(.12+i*.15),F-2-k*7,3+k*4,0,7);ctx.fill();}ctx.restore();});
    O.ham.forEach(function(h){var x=h.x-cx,bx=h.bx-cx,by=h.by-cy;if(Math.max(x,bx)<-60||Math.min(x,bx)>W+60)return;ctx.save();ctx.strokeStyle='#39425e';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,-cy);ctx.lineTo(bx,by);ctx.stroke();ctx.strokeStyle='#8c9ac0';ctx.lineWidth=2.5;ctx.stroke();var g=ctx.createRadialGradient(bx-9,by-10,3,bx,by,h.r);g.addColorStop(0,'#fff3b0');g.addColorStop(.4,'#ffc02e');g.addColorStop(1,'#c9680a');ctx.fillStyle=g;ctx.strokeStyle='#5b2d05';ctx.lineWidth=3;ctx.beginPath();ctx.arc(bx,by,h.r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#5b2d05';for(var i=0;i<8;i++){var a=i/8*Math.PI*2;ctx.beginPath();ctx.arc(bx+Math.cos(a)*h.r*.68,by+Math.sin(a)*h.r*.68,2.6,0,7);ctx.fill();}ctx.restore();});}
  /* the same slingshot people see, drawn for every CPU that is winding up */
  function slings(cx,cy){var t=now();fleas.forEach(function(f){var w=f._wind;if(!w||f.isP)return;var x=f.cx-cx,y=f.cy-cy;if(x<-40||x>W+40)return;var k=Math.min(1,(t-w.t)/w.d),V=Math.hypot(w.vx,w.vy)||1,nx=w.vx/V,ny=w.vy/V,L=(16+34*w.u)*k;ctx.save();ctx.strokeStyle=f.col||'#fff';ctx.fillStyle=f.col||'#fff';ctx.globalAlpha=.85;ctx.lineWidth=3;ctx.lineCap='round';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-nx*L,y-ny*L);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(x-nx*L,y-ny*L,4.5,0,7);ctx.fill();
      var px=x,py=y,vx=w.vx,vy=w.vy;for(var i=0;i<7;i++){vx*=.985;vy+=GRAV;px+=vx*.8;py+=vy*.8;ctx.globalAlpha=.6*k*(1-i/7);ctx.beginPath();ctx.arc(px,py,3.4*(1-i/10),0,7);ctx.fill();}ctx.restore();});}
  var _db=X.drawBack;X.drawBack=function(cx,cy){zones(cx,cy);var r=_db.apply(this,arguments);slings(cx,cy);return r;};
  var _df=X.drawFront;X.drawFront=function(cx,cy){O.budget=2;/* at most two route plans per frame */
    var r=_df.apply(this,arguments);if(player&&red()){var x=player.cx-cx,y=player.y-cy-24;ctx.save();ctx.font="900 15px 'Baloo 2',sans-serif";ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(20,0,10,.75)';ctx.fillStyle='#ff8a9d';var m=player._rlOut===O.redId?'WAIT FOR GREEN':'DON\u2019T FLING';ctx.strokeText(m,x,y);ctx.fillText(m,x,y);ctx.restore();}return r;};

  /* ======================= round start ======================= */
  var _sg=startGame;startGame=function(){AI_MAX=on()?Math.max(AI_BASE,PLAYER_MAX):AI_BASE;var r=_sg.apply(this,arguments);
    if(on()){AI_MAX=Math.max(AI_BASE,PLAYER_MAX);O.budget=2;stats={flings:0,air:0,caught:0,blocked:0,hits:0};fleas.forEach(function(f){f._wind=f._vault=null;f._slip=0;f._rlOut=-1;f._next=0;f._was=0;f._airT=0;f._stall=0;f._hamT=0;});
      try{FreaPlus.state().pads=O.pads.map(function(x){return {x:x,w:110,rl:true};});}catch(e){}}
    return r;};
  return {state:function(){var s=S();return {ph:s.ph,pt:s.pt,grace:s.grace,left:s.left,fin:s.fin,w:WORLD_W,aiMax:AI_MAX,state:STATE,stats:stats,list:O.list.map(function(o){return o.k+'@'+Math.round(o.x);}),
      fleas:fleas.map(function(f){return {n:f.name,p:!!f.isP,x:Math.round(f.x),y:Math.round(f.y),vx:+(f.vx||0).toFixed(1),vy:+(f.vy||0).toFixed(1),stuck:!!f.stuck,prog:Math.round(f.rlProg||0),out:f._rlOut===O.redId,wind:!!f._wind,caught:f._caught||0};})};},
    set:function(p,ms){X.set(p);if(ms)S().pt=ms;},put:function(x,y){player.x=x;player.y=y;player.stuck=false;player.platform=null;player.vx=player.vy=0;}};
})();
window.FreaRL=FreaRL;
