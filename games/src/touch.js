/* ===================== TOUCH: fleas really touch what they use =====================
   edge()     finds the VISIBLE outline of an item (tree trunk, lamp pole…), not its bounding box
   approach() hops a flea right up against that outline (or on top / inside), then runs the action
   reach()    keeps the hands on the item for as long as the action lasts (used by actions.js)
   emo()      every emoji bubble gets a matching body gesture, for the player and CPU fleas */
var FreaTouch=(function(){
  var P=Flea.prototype,N=24,cache={};
  function now(){return Date.now();}
  function R(f){return SHAPES[f.shape]||SHAPES.round;}
  /* ---- visible outline, 24 rows of [left,right] fractions ---- */
  function edge(type,w,h,st){var k=type+(st&&st.open?'o':'');if(cache[k])return cache[k];var L=[],Q=[],i,ok=false;
    try{if(window.Furni&&Furni.has(type)){var S=72,cv=document.createElement('canvas');cv.width=cv.height=S;var q=cv.getContext('2d',{willReadFrequently:true});q.scale(S/w,S/h);Furni.draw(q,type,0,0,w,h,{t:1.2,s:st||{},on:false});
      var d=q.getImageData(0,0,S,S).data;for(i=0;i<N;i++){var y=Math.min(S-1,Math.round((i+.5)*S/N)),a=-1,b=-1;for(var x=0;x<S;x++)if(d[(y*S+x)*4+3]>120){if(a<0)a=x;b=x;}L.push(a<0?null:a/S);Q.push(a<0?null:(b+1)/S);if(a>=0)ok=true;}}}catch(e){}
    if(!ok){L=[];Q=[];for(i=0;i<N;i++){L.push(0);Q.push(1);}}
    return cache[k]={L:L,R:Q};}
  function circ(){if(cache._c)return cache._c;var L=[],Q=[];for(var i=0;i<N;i++){var v=(i+.5)/N*2-1,c=Math.sqrt(1-v*v)/2;L.push(.5-c);Q.push(.5+c);}return cache._c={L:L,R:Q};}
  function rect(p){return {x:p.bx,y:p.by,w:p.bw,h:p.bh,e:p.kind==='circle'?circ():edge(p.deco||'',p.bw,p.bh,p.zenState)};}
  /* contact point on rect r for a hand at (fx,wy) */
  function contact(r,fx,wy){var i=Math.max(0,Math.min(N-1,Math.floor((wy-r.y)/r.h*N))),j=i;for(var s=0;s<N;s++){if(r.e.L[i+s]!=null&&i+s<N){j=i+s;break;}if(i-s>=0&&r.e.L[i-s]!=null){j=i-s;break;}}
    var left=fx<r.x+r.w/2,x=r.x+(left?r.e.L[j]:r.e.R[j])*r.w,y=j===i?Math.max(r.y,Math.min(r.y+r.h,wy)):r.y+(j+.5)/N*r.h;return {x:x+(left?2:-2),y:y,s:left?1:-1};}
  /* ---- where to stand ---- */
  function ground(p,x,w){var g=WORLD_H-60;for(var i=0;i<platforms.length;i++){var q=platforms[i];if(q===p||q._heldBy||q.carriedBy||q.gone||q.kind!=='rect')continue;if(x+w*.7<q.x||x+w*.3>q.x+q.w)continue;if(q.y>p.by+p.bh*.5&&q.y<g)g=q.y;}return g;}
  function spot(f,p,where){var r=rect(p),cx=r.x+r.w/2,sf=f.sf||1,y,x,b=r.y+r.h;
    if(where==='on')return {x:cx-f.w/2,y:r.y-f.h+2,s:0};
    if(where==='in')return {x:cx-f.w/2,y:b-f.h-1,s:0};
    var side=f.cx<cx?-1:1,best=null;
    for(var k=0;k<2;k++,side=-side){
      var body=R(f).rx*.86*sf,off=where==='watch'?Math.max(70,r.w*.9)-r.w/2:body+8*sf;
      var g=ground(p,cx+side*(r.w/2+off)-f.w/2,f.w);if(g>b+46)g=b;           /* floating item: flutter beside it */
      y=g-f.h-1;var c=where==='watch'?{x:cx+side*r.w/2}:contact(r,cx+side*(r.w/2+40),y+f.h/2+3);
      x=c.x+side*off-f.w/2;if(x<8||x+f.w>WORLD_W-8)continue;
      var free=true;try{for(var i=3;i<platforms.length;i++){var q=platforms[i];if(q===p||q.deco||q.gone)continue;if(q.contains(x+f.w/2,y+f.h*.4,0)){free=false;break;}}}catch(e){}
      var o={x:x,y:y,s:-side};if(free)return o;best=best||o;}
    return best||{x:cx-f.w/2,y:r.y-f.h+2,s:0};}
  /* ---- hop there ---- */
  function go(f,x,y,cb,face){var d=Math.hypot(x-f.x,y-f.y);f._anc=null;f.stuck=true;f.vx=f.vy=0;f.angle=0;f.ragUntil=0;
    if(d<5){f.x=x;f.y=y;f._go=null;if(face)f.face=face;if(cb)cb();return 0;}
    var T=Math.max(170,Math.min(560,d*2.2));f._go={x0:f.x,y0:f.y,x1:x,y1:y,t0:now(),T:T,h:Math.min(46,8+d*.28),cb:cb,face:face};f.face=x>=f.x?1:-1;try{jpfx(f.cx,f.y+f.h,'#fff');}catch(e){}return T;}
  function pin(f,p,ms){f._anc={x:f.x,y:f.y,p:p,px:p?p.cenx:0,py:p?p.ceny:0,until:now()+(ms||1500)};}
  function approach(f,p,where,cb){if(!f||!p){if(cb)cb();return 0;}var s=spot(f,p,where||'side');return go(f,s.x,s.y,function(){pin(f,p,900);if(cb)cb();},s.s);}
  function release(f){f._go=null;f._anc=null;f._reach=null;}
  function reach(f,p,style,ms){if(!f)return;f._reach=style?{p:p,k:style,t0:now(),until:now()+(ms||1200)}:null;if(p&&f._anc)f._anc.until=now()+(ms||1200);}
  var _u=P.update;P.update=function(dt){
    var g=this._go;if(g){var k=Math.min(1,(now()-g.t0)/g.T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;this.x=g.x0+(g.x1-g.x0)*e;this.y=g.y0+(g.y1-g.y0)*e-Math.sin(k*Math.PI)*g.h;this.vx=this.vy=0;this.stuck=true;this.angle=0;this.la=(this.la||0)+.35;this.sq=1+Math.sin(k*Math.PI)*.12;this.actionT=0;
      if(k>=1){this._go=null;this.sq=.82;if(g.face)this.face=g.face;if(g.cb)try{g.cb();}catch(x){console.warn(x);}}return;}
    var r=_u.apply(this,arguments),a=this._anc;
    if(a){if(now()>a.until||(a.p&&Math.hypot(a.p.cenx-a.px,a.p.ceny-a.py)>26)){this._anc=null;if(!this._zenSeat&&!this.carry){this.stuck=false;this.onG=false;}}else{this.x=a.x;this.y=a.y;this.vx=this.vy=0;this.stuck=true;this.onG=true;this.angle=0;this.stickTime=now();}}
    emoWatch(this);return r;};
  var _l=P.launch;P.launch=function(){if(!this.isP&&gameMode==='zen'&&!this._free&&(this._go||(this._anc&&now()<this._anc.until)))return;release(this);return _l.apply(this,arguments);};
  /* ---- hands: offsets from the flea's centre (world units) ---- */
  function hands(f){var t=now(),r=f._reach,o=null,c=f.carry,sf=f.sf||1,face=f.face<0?-1:1;
    if(r&&t>r.until)r=f._reach=null;
    if(r&&r.k==='head'){var hy=-(R(f).ry+5)*sf;return {two:1,a:[9*sf,hy],b:[-9*sf,hy]};}
    if(!r&&f._prop&&t<f._prop.until&&f._prop.k!=='zzz'&&f._prop.k!=='snack'){var px=face*f.w*.42,py=f.h*.05;return f._prop.k==='book'?{two:1,a:[px+face*8,py+4],b:[px-face*9,py+4]}:{a:[px,py+(f._prop.k==='mic'?7:5)]};}
    if(!r&&c&&c.bw){var q=rect(c);if(f.carryMode==='push'||f.carryMode==='roll'){var c1=contact(q,f.cx,f.cy-5*sf),c2=contact(q,f.cx,f.cy+6*sf);return {two:1,far:1,a:[c1.x-f.cx,c1.y-f.cy],b:[c2.x-f.cx,c2.y-f.cy]};}
      var w=Math.min(13*sf,q.w*.42);return {two:1,far:1,a:[w,q.y+q.h-2-f.cy],b:[-w,q.y+q.h-2-f.cy]};}
    if(!r||f._go)return null;
    var q2=r.r?r.r():(r.p&&r.p.bw?rect(r.p):null);if(!q2)return null;var T=(t-r.t0)/1000,fx=r.o?r.o().x:f.cx,fy=r.o?r.o().y:f.cy,Z=r.o?r.z||1:1;sf*=Z;
    function at(dy){var c=contact(q2,fx,fy+dy*sf);return [(c.x-fx)/Z,(c.y-fy)/Z,c.s];}
    var A=at(2),B;switch(r.k){
      case 'press':var pk=.5+.5*Math.sin(T*9);o={a:[A[0]-A[2]*pk*6,A[1]-pk*1.5]};break;
      case 'keys':A=at(-1);B=at(4);o={two:1,a:[A[0]+A[2]*7,A[1]-Math.abs(Math.sin(T*11))*5],b:[B[0]+A[2]*1,B[1]-Math.abs(Math.cos(T*11))*5]};break;
      case 'hold':A=at(-5);B=at(7);var j=Math.sin(T*22)*1.6;o={two:1,a:[A[0]+j,A[1]],b:[B[0]+j,B[1]]};break;
      case 'hug':A=at(-4);B=at(8);o={two:1,a:[A[0]+A[2]*8,A[1]],b:[B[0]+A[2]*7,B[1]]};break;
      case 'can':A=at(-14);o={a:[A[0]-A[2]*4,A[1]-6+Math.sin(T*5)*1.5],can:A[2]};break;
      case 'eat':var u=(T%1.05)/1.05,m=u<.25?0:u<.5?(u-.25)/.25:u<.8?1:1-(u-.8)/.2;m=m*m*(3-2*m);var mx=face*3*(f.sf||1),my=5*(f.sf||1);o={a:[A[0]+(mx-A[0])*m,A[1]+(my-A[1])*m],bite:u>.22&&u<.72?1:0};if(u>.55&&u<.62&&!r._c){r._c=1;f.sq=.9;try{for(var i=0;i<4;i++)parts.push({x:f.cx+mx,y:f.cy+my,vx:(Math.random()-.5)*2,vy:-.6-Math.random(),l:.6,r:1.6,c:'#ffd9a0'});}catch(e){}}else if(u>.8)r._c=0;break;
      default:o={a:[A[0],A[1]+Math.sin(T*4.5)*7]};}
    return o;}
  /* ---- emoji → gesture ---- */
  var EM={},add=function(k,s){s.split(' ').forEach(function(e){EM[e.replace(/\ufe0f/g,'')]=k;});};
  add('hop','😊 😄 😃 😀 🙂 🤩 ✨ 🌟 ⭐ 😎 😉 🎁 🥳 🙃 😸 🤸 🌈 🍀');add('heart','❤ 💖 😍 🥰 💕 💞 💗 💙 💜 😘');add('laugh','😂 🤣 😆 😹');add('wave','👋 🖐 🙋');add('munch','🍎 😋 🍓 🍪 🍕 🍿 🍦 🍩 🌮 🍳 ☕ 🍽 🍲 🧁');
  add('cheer','🎉 🎊 🏆 👑 🙌 🏅 🥇');add('cry','😢 😭 🥺 😞 😔 💔');add('tantrum','😠 😡 😤 🤬 💢');add('slash','🔪 ⚔ 🗡 🥊');add('faint','💀 😵 🫠 🤢 🤮 ☠');add('spook','👻 🎃');add('scream','😱 😨 😰 🙀 😮 😲 😬 😧 🥶 🔥');
  add('peek','👀 🫣 🔍 🔎');add('sleepy','😴 💤 🥱 😌');add('dance','🎶 🎵 🕺 💃 🎸 🪩 🎹 🎧');add('clap','👏 🤝');add('flex','💪 ⚡');add('shrug','🤷 😕 🤔 ⏳ 😐');add('sneeze','🤧');add('salute','🫡');add('hug','🤗 🫂');add('point','👆 👉 💨 ⚽ 🏀 🐶 📣 ⏰');add('water','💧 🌱 🌸 🪴');
  function gest(f,k,ms){f._ges={k:k,t0:now(),until:now()+(ms||1300)};}
  function emo(f,e,ms){if(!f||!e)return;gest(f,EM[String(e).replace(/\ufe0f/g,'')]||'nod',ms);}
  function emoWatch(f){if(f.emoteT>0&&f.emoteEmoji&&(f._eT==null||f.emoteT>f._eT+1||f._eE!==f.emoteEmoji))emo(f,f.emoteEmoji,Math.min(2000,f.emoteT));f._eT=f.emoteT;f._eE=f.emoteEmoji;
    if(f.reactEmoteT>0&&f.reactEmote&&(f._rT==null||f.reactEmoteT>f._rT+1))emo(f,f.reactEmote,Math.min(1400,f.reactEmoteT));f._rT=f.reactEmoteT;}
  /* action id → how the hands move */
  var STY=[[/^(eat|lick|snack|berries|roast|slice|get|blow)$/,'eat'],[/^water$/,'can'],[/^(play|band|type|drum|cook)$/,'keys'],[/^(hug|cuddle|love)$/,'hug'],[/^(shake|rustle|trim|open|door|untie|make|set|sort|carve|flex|hat|scarf|fill|refill|spin|find|pillow|splash|gaze|aim|climb|vroom)$/,'hold'],[/^(feed|smell|polish|charge|grow|bloom|wish|admire|inspect|glow|color|letter|flavor|sun|float|fire|light|warm)$/,'rub'],[/^(bounce|mega|boing|nap|sit|flop|hide|relax|watch|kick|pass|header|skip|roll|push|fetch|party|sing|snowball|share|royal|chill|pose|read|ride|hold|pop|shout|horn)$/,'']];
  function style(id){for(var i=0;i<STY.length;i++)if(STY[i][0].test(id))return STY[i][1];return 'press';}
  function where(id){return /^(bounce|mega|boing|nap|sit|flop|ride|climb)$/.test(id)?'on':id==='hide'?'in':'side';}
  return {approach:approach,go:go,pin:pin,spot:spot,reach:reach,release:release,hands:hands,edge:edge,rect:rect,emo:emo,gest:gest,style:style,where:where,EM:EM};
})();
window.FreaTouch=FreaTouch;
