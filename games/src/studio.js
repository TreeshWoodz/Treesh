/* =====================================================================
   CHARACTER STUDIO — standalone, visual character creator (own modal)
   Replaces the old form-style "Customize" tab. Every option is a tile that
   shows YOUR flea wearing it. Works directly on the game's `saved` roster
   (frea_v4) and keeps the legacy form in sync via applyToUI().
   ===================================================================== */
var Studio=(function(){
  var SW=['#2de2ff','#39ff7a','#c6ff3d','#ffd23d','#ff9a3d','#ff5a5a','#ff3db5','#ff9ac8','#b98cff','#8a5cff','#5a7aff','#8af0ff','#f4efff','#9aa4c0','#3a3a52','#1a1a28','#b77a44','#6a3f24'];
  var EYE_SW=['#101018','#2a0030','#1d3b8a','#0f6a4a','#6a2a10','#8a0a3a','#5a2a9a','#e8f4ff'];
  var HAIR_SW=['#2a1a2a','#6a3f24','#b77a44','#ffd23d','#ff7a3d','#ff3db5','#9b6bff','#2de2ff','#39ff7a','#f4efff'];
  /* sections: [id,label,icon,[fields]]  field: [key,label,kind(sel|col),legacyId,zoom] */
  var SECTIONS=[
    ['sculpt','Sculpt','🤏',[]],
    ['body','Body','🫧',[['color','Body color','col','edit-color',0,SW],['secondary','Accent color','col','edit-secondary',0,SW],['shape','Shape','sel','edit-shape',1],['size','Size','sel','edit-size',1],['pattern','Pattern','sel','edit-pattern',1]]],
    ['face','Face','😊',[['eyes','Eyes','sel','edit-eyes',2],['eyeColor','Eye color','col','edit-eyecolor',0,EYE_SW],['mouth','Mouth','sel','edit-mouth',2],['brows','Brows','sel','edit-brows',2],['cheek','Cheeks','sel','edit-cheek',2],['glasses','Glasses','sel','edit-glasses',2]]],
    ['hair','Hair','💇',[['hair','Hair style','sel','edit-hair',2],['hairColor','Hair color','col','edit-haircolor',0,HAIR_SW]]],
    ['head','Hats','🎩',[['hat','Hat','sel','edit-hat',2],['ant','Antennae','sel','edit-ant',2]]],
    ['back','Wings','🦋',[['wings','Wings','sel','edit-wings',1],['cape','Cape','sel','edit-cape',1]]],
    ['legs','Legs','🦵',[['legShape','Leg shape','sel','edit-legshape',3],['legStyle','Leg style','sel','edit-legstyle',3],['legs','Leg color','sel','edit-legs',3]]],
    ['extra','Extras','🧣',[['accessory','Accessory','sel','edit-accessory',1]]],
    ['fx','Effects','✨',[['aura','Aura glow','sel','edit-aura',1],['trail','Trail','sel','edit-trail',1]]],
    ['voice','Voice','🎤',[]]
  ];
  var root=null,sec='sculpt',raf=0,face=1,shut={},frameN=0,prev=null,undo=[],open=false;
  function el(id){return document.getElementById(id);}
  function cur(){return saved.find(function(f){return f.id===activeId;})||saved[0];}
  function opts(legacyId){var s=el(legacyId);if(!s||!s.options)return [];return [].map.call(s.options,function(o){return [o.value,o.textContent];});}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  /* ---------- rendering a flea into any canvas ---------- */
  function paint(cv,rec,zoom,frame){var q=cv.getContext('2d'),W=cv.width,H=cv.height;q.clearRect(0,0,W,H);
    var f=new Flea(0,0,true,'',specOf(rec));f.stuck=true;f.face=1;f.angle=0;f.hideName=true;
    if(frame!=null){f.la=frame;f.ea=frame*.4;f.sq=1+Math.sin(frame*.7)*.06;}
    /* zoom: 0/1 whole body · 2 head close-up · 3 legs */
    var Z=zoom===2?W/34:zoom===3?W/44:W/62,oy=zoom===2?H*.74:zoom===3?H*.22:H*.58;
    var s=ctx;ctx=q;q.save();q.translate(W/2,oy);q.scale(Z,Z);try{f.draw(f.cx,f.cy);}catch(e){}q.restore();ctx=s;}
  /* ---------- live stage: crisp at any size, 30fps, drag to sculpt ---------- */
  var geo={Z:1,ox:0,oy:0},hot=null,dragP=null,act='',actT=0,lastF=0;
  function loop(ts){if(!open)return;raf=requestAnimationFrame(loop);if(ts-lastF<31)return;var dt=Math.min(60,ts-lastF);lastF=ts;var cv=el('st-stage'),w=el('st-stage-wrap');if(!cv||!w)return;
    var d=Math.min(2,window.devicePixelRatio||1),cw=w.clientWidth,ch=w.clientHeight;if(cv.width!==Math.round(cw*d)||cv.height!==Math.round(ch*d)){cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);}
    prev=(prev||0)+.12*dt/16;var q=cv.getContext('2d');q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,cw,ch);
    var f=new Flea(0,0,true,'',specOf(cur()));f.stuck=true;f.face=face;f.hideName=true;f.la=prev;f.ea=prev*.4;f.sq=1+Math.sin(prev*.7)*(dragP?0:.035);if(actT>0){actT-=dt;f.action=act;f.actionT=1500+(900-actT);}
    var fh=ch-60,Z=Math.min(cw/74,fh/62)/Math.max(1,(f.sf||1)*.9);geo.Z=Z*(f.sf||1);geo.ox=cw/2;geo.oy=fh*.56;
    q.fillStyle='rgba(0,0,0,.35)';q.beginPath();q.ellipse(geo.ox,geo.oy+Z*23,Z*19,Z*3.2,0,0,7);q.fill();
    var s=ctx;ctx=q;q.save();q.translate(geo.ox,geo.oy);q.scale(Z,Z);try{f.draw(f.cx,f.cy);}catch(e){}q.restore();ctx=s;
    var h=dragP||hot;if(h||sec==='sculpt')guides(q,h&&h.part);}
  var PARTS={body:'Body',eyes:'Eyes',mouth:'Mouth',ant:'Antennae',wings:'Wings',legs:'Legs'};
  function M(){var c=cur();return Object.assign({bw:1,bh:1,ew:1,mw:1,al:1,aw:1,ws:1,lw:1,ll:1},c.morph||{});}
  function box(part){var m=M(),sh=SHAPES[cur().shape]||SHAPES.round,rx=sh.rx*m.bw,ry=sh.ry*m.bh;
    if(part==='eyes')return {x:2*face,y:-4,w:10*m.ew,h:6.5*m.ew};if(part==='mouth')return {x:2*face,y:4,w:4.5*m.mw,h:2.8*m.mw};
    if(part==='ant')return {x:0,y:-ry-7*m.al,w:9*m.aw,h:7.5*m.al};if(part==='wings')return {x:0,y:-3,w:(rx+13)*Math.max(.8,m.ws),h:10*m.ws};
    if(part==='legs')return {x:0,y:ry+5*m.ll,w:12*m.lw,h:7*m.ll};return {x:0,y:0,w:rx,h:ry};}
  function hit(px,py){var x=(px-geo.ox)/geo.Z,y=(py-geo.oy)/geo.Z,b,o=['mouth','eyes','ant','legs','body','wings'];if(!cur().wings||cur().wings==='none')o.pop();
    for(var i=0;i<o.length;i++){b=box(o[i]);if(Math.abs(x-b.x)<=b.w+1.5&&Math.abs(y-b.y)<=b.h+1.5)return {part:o[i],x:x,y:y};}return null;}
  function guides(q,on){Object.keys(PARTS).forEach(function(p){if(p==='wings'&&(!cur().wings||cur().wings==='none'))return;if(p==='ant'&&cur().ant==='none')return;var b=box(p),x=geo.ox+b.x*geo.Z,y=geo.oy+b.y*geo.Z,w=b.w*geo.Z,h=b.h*geo.Z,act=p===on;if(on&&!act)return;
      if(act){q.save();q.setLineDash([7,6]);q.lineWidth=2.5;q.strokeStyle='#fff';q.beginPath();q.ellipse(x,y,w+5,h+5,0,0,7);q.stroke();q.restore();q.font="800 15px 'Baloo 2',sans-serif";q.textAlign='center';var t=PARTS[p];var tw=q.measureText(t).width+20;q.fillStyle='#fff';q.beginPath();q.roundRect(x-tw/2,Math.max(6,y-h-38),tw,25,12);q.fill();q.fillStyle='#1a1040';q.textBaseline='middle';q.fillText(t,x,Math.max(6,y-h-38)+13.5);q.textBaseline='alphabetic';}
      [[1,0],[-1,0],[0,p==='legs'?1:-1]].forEach(function(k){if((p==='mouth'||p==='eyes')&&!act)return;q.beginPath();q.arc(x+k[0]*(w+5),y+k[1]*(h+5),act?7:4.5,0,7);q.fillStyle=act?'#2de2ff':'rgba(255,255,255,.75)';q.fill();q.lineWidth=2;q.strokeStyle='rgba(20,12,50,.75)';q.stroke();});});}
  var LIM={bw:[.65,1.5],bh:[.65,1.45],ew:[.6,1.6],mw:[.5,2],al:[.4,1.8],aw:[.5,1.8],ws:[.5,1.7],lw:[.6,1.6],ll:[.5,1.7]};
  function setMorph(k,v){var c=cur(),m=Object.assign({},c.morph||{});m[k]=Math.round(Math.max(LIM[k][0],Math.min(LIM[k][1],v))*100)/100;c.morph=m;var r=root.querySelector('[data-morph="'+k+'"]');if(r&&+r.value!==m[k]*100){r.value=m[k]*100;}if(r&&r.nextElementSibling)r.nextElementSibling.textContent=Math.round(m[k]*100)+'%';}
  function stageInput(cv){function pt(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
    cv.addEventListener('pointerdown',function(e){var p=pt(e),h=hit(p[0],p[1]);if(!h){return;}e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(x){}snapshot();dragP={part:h.part,x0:p[0],y0:p[1],sx:h.x<0?-1:1,sy:h.part==='legs'?1:(h.part==='body'&&h.y>0?1:-1),m:M(),moved:0};});
    cv.addEventListener('pointermove',function(e){var p=pt(e);if(!dragP){hot=e.pointerType==='mouse'?hit(p[0],p[1]):null;cv.style.cursor=hot?'grab':'default';return;}
      var dx=(p[0]-dragP.x0)/geo.Z*dragP.sx,dy=(p[1]-dragP.y0)/geo.Z*dragP.sy,m=dragP.m;dragP.moved=Math.max(dragP.moved,Math.abs(dx)+Math.abs(dy));cv.style.cursor='grabbing';
      if(dragP.part==='body'){setMorph('bw',m.bw+dx/13);setMorph('bh',m.bh+dy/13);}else if(dragP.part==='legs'){setMorph('lw',m.lw+dx/12);setMorph('ll',m.ll+dy/12);}
      else if(dragP.part==='ant'){setMorph('aw',m.aw+dx/10);setMorph('al',m.al+dy/14);}
      else{var k={eyes:'ew',mouth:'mw',wings:'ws'}[dragP.part];setMorph(k,m[k]+(Math.abs(dx)>Math.abs(dy)?dx:dy)/(k==='mw'?6:12));}
      if(window.FreaSound)FreaSound.play('stretch',{k:(M().bw+M().bh)/2});});
    function up(){if(!dragP)return;var tap=dragP.moved<.6;dragP=null;if(tap){undo.pop();el('st-undo').disabled=!undo.length;act=['cheer','wave','dance','flex','laugh'][Math.random()*5|0];actT=900;if(window.FreaSound)FreaSound.voice(cur(),'happy');}else{commit();renderRoster();}}
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',function(){hot=null;});}
  /* ---------- special panels ---------- */
  function slider(label,k,v,lo,hi,attr){return '<label class="st-sl"><span>'+label+'</span><input type="range" min="'+lo+'" max="'+hi+'" value="'+v+'" '+attr+'="'+k+'" data-testid="studio-'+k+'-slider"><b>'+v+'%</b></label>';}
  function sculptHTML(){var m=M(),R=function(l,k){return slider(l,k,Math.round(m[k]*100),LIM[k][0]*100,LIM[k][1]*100,'data-morph');};
    return '<p class="st-tip">Grab any part of your flea and drag. Pull outward to make it bigger, push in to make it smaller.</p>'+[['Body',R('Width','bw')+R('Height','bh')],['Face',R('Eyes','ew')+R('Mouth','mw')],['Antennae',R('Length','al')+R('Spread','aw')],['Wings and legs',R('Wing size','ws')+R('Leg spread','lw')+R('Leg length','ll')]].map(function(g){return fold('m-'+g[0],g[0],'',g[1]);}).join('')+'<button class="st-reset" id="st-mreset" data-testid="studio-sculpt-reset">Reset shape</button>';}
  var VT=[['chirp','Chirpy'],['squeak','Squeaky'],['hum','Hummy'],['bubble','Bubbly'],['buzz','Buzzy'],['kazoo','Kazoo']];
  function voiceHTML(){var v=window.FreaSound?FreaSound.voiceOf(cur()):{p:1,s:1,w:.3,t:'chirp'};
    return '<p class="st-tip">This is how your flea sounds when it talks, hops, wins and gets bumped.</p><div class="st-chips">'+VT.map(function(t){return '<button class="'+(v.t===t[0]?'on':'')+'" data-vt="'+t[0]+'" data-testid="studio-voice-'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>'+
      slider('Pitch','p',Math.round(v.p*100),55,190,'data-voice')+slider('Speed','s',Math.round(v.s*100),60,170,'data-voice')+slider('Wobble','w',Math.round(v.w*100),0,100,'data-voice')+
      '<div class="st-say">'+[['hello','Say hi'],['happy','Happy'],['sad','Sad'],['angry','Grumpy'],['scared','Scared'],['laugh','Laugh']].map(function(x){return '<button data-say="'+x[0]+'" data-testid="studio-say-'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div><button class="st-reset" id="st-vrand" data-testid="studio-voice-random">Surprise voice</button>';}
  function setVoice(k,v){var c=cur(),o=Object.assign({},FreaSound.voiceOf(c));o[k]=v;c.voice=o;}
  function wirePanels(pane){[].forEach.call(pane.querySelectorAll('[data-morph]'),function(r){r.onpointerdown=snapshot;r.oninput=function(){setMorph(r.dataset.morph,r.value/100);};r.onchange=function(){commit();renderRoster();};});
    [].forEach.call(pane.querySelectorAll('[data-voice]'),function(r){r.oninput=function(){setVoice(r.dataset.voice,r.value/100);r.nextElementSibling.textContent=r.value+'%';};r.onchange=function(){commit();FreaSound.voice(cur(),'hello');};});
    [].forEach.call(pane.querySelectorAll('[data-vt]'),function(b){b.onclick=function(){snapshot();setVoice('t',b.dataset.vt);commit();renderSection();FreaSound.voice(cur(),'hello');};});
    [].forEach.call(pane.querySelectorAll('[data-say]'),function(b){b.onclick=function(){act={happy:'cheer',sad:'cry',angry:'tantrum',scared:'squish',laugh:'laugh',hello:'wave'}[b.dataset.say];actT=900;FreaSound.voice(cur(),b.dataset.say);};});
    var r=el('st-mreset');if(r)r.onclick=function(){snapshot();cur().morph=null;commit();renderSection();renderRoster();};
    var vr=el('st-vrand');if(vr)vr.onclick=function(){snapshot();cur().voice={p:.6+Math.random()*1.25,s:.7+Math.random()*.9,w:Math.random(),t:VT[Math.random()*VT.length|0][0]};commit();renderSection();FreaSound.voice(cur(),'hello');};}
  /* collapsible group used everywhere in the panel */
  function fold(id,title,val,body){var c=!!shut[id];return '<div class="st-field'+(c?' shut':'')+'"><button class="st-fh" data-fold="'+id+'" aria-expanded="'+!c+'" data-testid="studio-fold-'+id.replace(/\W+/g,'-').toLowerCase()+'"><b>'+title+'</b><small>'+val+'</small><i class="st-chev"></i></button><div class="st-fb">'+(c?'':body)+'</div></div>';}
  /* ---------- state changes ---------- */
  function commit(){saveFreas();try{repopulate();applyToUI();}catch(e){}try{updateLobbyProfile();}catch(e){}try{if(window.FreaProfile)window.FreaProfile.refresh();}catch(e){}}
  function snapshot(){undo.push(JSON.stringify(cur()));if(undo.length>30)undo.shift();el('st-undo').disabled=false;}
  function setVal(key,val){var c=cur();if(c[key]===val)return;if(window.FreaShop&&FreaShop.locked(key,val)){FreaShop.offer(key,val,function(){setVal(key,val);});return;}snapshot();c[key]=val;commit();var P0=el('st-pane').scrollTop;renderSection();el('st-pane').scrollTop=P0;renderRoster();bounce();}
  function bounce(){var s=el('st-stage-wrap');if(!s)return;s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');act='cheer';actT=700;if(window.FreaSound){FreaSound.play('pick');FreaSound.voice(cur(),'happy');}}
  function randomize(){snapshot();var c=cur();c.morph={bw:.8+Math.random()*.45,bh:.8+Math.random()*.4,ew:.85+Math.random()*.4,al:.7+Math.random()*.7,ws:.8+Math.random()*.5,lw:.8+Math.random()*.5,ll:.8+Math.random()*.5};SECTIONS.forEach(function(S){S[3].forEach(function(fd){if(fd[2]==='col'){var p=fd[5];c[fd[0]]=p[(Math.random()*p.length)|0];}else{var o=opts(fd[3]).filter(function(x){return !(window.FreaShop&&FreaShop.locked(fd[0],x[0]));});if(o.length)c[fd[0]]=o[(Math.random()*o.length)|0][0];}});});
    /* keep it cute: fewer "everything on" combos */ if(Math.random()<.5)c.cape='none';if(Math.random()<.5)c.glasses='none';if(Math.random()<.4)c.hat='none';
    commit();render();bounce();}
  /* ---------- UI ---------- */
  function build(){root=document.createElement('div');root.id='studio';root.setAttribute('data-testid','character-studio');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Character Studio');
    root.innerHTML='<div class="st-card">'+
      '<header class="st-top"><div class="st-title">Character <span>Studio</span></div><div class="st-top-acts"><button class="st-ib" id="st-flip" data-testid="studio-flip" title="Turn around" aria-label="Turn around">⇄</button><button class="st-ib" id="st-undo" data-testid="studio-undo" title="Undo" aria-label="Undo" disabled>↶</button><button class="st-ib" id="st-rand" data-testid="studio-randomize" title="Surprise me" aria-label="Randomize">🎲</button><button class="st-close" id="st-close" data-testid="studio-close" aria-label="Close">✕</button></div></header>'+
      '<div class="st-body">'+
        '<section class="st-right" id="st-right"><nav class="st-tabs" id="st-tabs" role="tablist"></nav><div class="st-panel"><button class="st-grab" id="st-grab" aria-label="Collapse menu" data-testid="studio-collapse"><i></i></button><div class="st-pane" id="st-pane"></div></div></section>'+
        '<div class="st-stage-wrap" id="st-stage-wrap"><canvas id="st-stage" data-testid="studio-preview"></canvas><label class="st-name"><input id="st-name" maxlength="14" placeholder="Name your Frea" aria-label="Name" data-testid="studio-name-input"></label></div>'+
        '<aside class="st-left"><div class="st-roster-h"><b>Your fleas</b><small id="st-count"></small></div><div class="st-roster" id="st-roster" data-testid="studio-roster"></div><button class="st-done" id="st-done" data-testid="studio-done">Done</button></aside>'+
      '</div>'+
    '</div>';
    document.body.appendChild(root);
    root.addEventListener('click',function(e){if(e.target===root)close();});
    stageInput(el('st-stage'));el('st-flip').onclick=function(){face=-face;};el('st-grab').onclick=function(){root.classList.toggle('st-min');};
    el('st-close').onclick=close;el('st-done').onclick=close;el('st-rand').onclick=randomize;
    el('st-undo').onclick=function(){var s=undo.pop();if(!s)return;var o=JSON.parse(s),c=cur();Object.keys(o).forEach(function(k){c[k]=o[k];});commit();render();el('st-undo').disabled=!undo.length;};
    el('st-name').addEventListener('input',function(e){var c=cur();c.name=(e.target.value||'').trim()||'Frea';commit();renderRoster();});
    document.addEventListener('keydown',function(e){if(!open)return;if(e.key==='Escape')close();if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();el('st-undo').click();}});}
  function renderTabs(){el('st-tabs').innerHTML=SECTIONS.map(function(S){return '<button role="tab" aria-selected="'+(S[0]===sec)+'" class="'+(S[0]===sec?'on':'')+'" data-sec="'+S[0]+'" data-testid="studio-tab-'+S[0]+'"><i>'+S[2]+'</i><span>'+S[1]+'</span></button>';}).join('');
    [].forEach.call(el('st-tabs').querySelectorAll('[data-sec]'),function(b){b.onclick=function(){if(sec===b.dataset.sec)root.classList.toggle('st-min');else root.classList.remove('st-min');sec=b.dataset.sec;renderTabs();renderSection();el('st-pane').scrollTop=0;};});}
  function renderSection(){var S=SECTIONS.filter(function(x){return x[0]===sec;})[0],c=cur(),pane=el('st-pane'),h='';
    if(sec==='sculpt')h=sculptHTML();else if(sec==='voice')h=voiceHTML();
    S[3].forEach(function(fd,n){var key=fd[0],id='f-'+key,b='';if(shut[id]==null)shut[id]=n>2;
      var val=fd[2]==='col'?'<u style="background:'+esc(c[key])+'"></u>':esc((opts(fd[3]).filter(function(o){return o[0]===c[key];})[0]||['',''])[1]);
      if(fd[2]==='col'){b='<div class="st-swatches">'+fd[5].map(function(col){return '<button class="st-sw'+(String(c[key]).toLowerCase()===col?' on':'')+'" style="--c:'+col+'" data-k="'+key+'" data-v="'+col+'" aria-label="'+fd[1]+' '+col+'" data-testid="studio-swatch-'+key+'-'+col.slice(1)+'"></button>';}).join('')+
        '<label class="st-sw custom" title="Custom color" data-testid="studio-custom-'+key+'"><input type="color" data-k="'+key+'" value="'+(c[key]||'#ffffff')+'"><span>＋</span></label></div>';}
      else if(!shut[id]){b='<div class="st-tiles">'+opts(fd[3]).map(function(o){var lk=window.FreaShop&&FreaShop.locked(key,o[0]);return '<button class="st-tile'+(c[key]===o[0]?' on':'')+(lk?' locked':'')+'" data-k="'+key+'" data-v="'+esc(o[0])+'" data-z="'+fd[4]+'" data-testid="studio-opt-'+key+'-'+esc(o[0])+'"><canvas width="112" height="112"></canvas><span>'+esc(o[1])+'</span>'+(lk?'<em class="st-lock">🔒 ✦'+FreaShop.price(key,o[0])+'</em>':'')+'</button>';}).join('')+'</div>';}
      h+=fold(id,fd[1],val,b);});
    pane.innerHTML='<h3 class="st-sech">'+S[1]+'</h3>'+h;wirePanels(pane);
    [].forEach.call(pane.querySelectorAll('[data-fold]'),function(b){b.onclick=function(){shut[b.dataset.fold]=!shut[b.dataset.fold];var y=pane.scrollTop;renderSection();pane.scrollTop=y;};});
    /* draw tile previews progressively (keeps the modal snappy) */
    var tiles=[].slice.call(pane.querySelectorAll('.st-tile')),i=0;(function step(){var n=0;while(i<tiles.length&&n<6){var t=tiles[i++],rec=Object.assign({},c);rec[t.dataset.k]=t.dataset.v;paint(t.querySelector('canvas'),rec,+t.dataset.z,2);n++;}if(i<tiles.length)requestAnimationFrame(step);})();
    [].forEach.call(pane.querySelectorAll('[data-k][data-v]'),function(b){b.onclick=function(){setVal(b.dataset.k,b.dataset.v);};});
    [].forEach.call(pane.querySelectorAll('input[type=color]'),function(inp){inp.onchange=function(){setVal(inp.dataset.k,inp.value);};inp.oninput=function(){var cc=cur();cc[inp.dataset.k]=inp.value;};});}
  function renderRoster(){var r=el('st-roster');if(!r)return;r.innerHTML='';
    saved.forEach(function(f){var b=document.createElement('button');b.className='st-mini'+(f.id===activeId?' on':'');b.title=f.name;b.setAttribute('data-testid','studio-flea-'+f.id);var cv=document.createElement('canvas');cv.width=cv.height=112;paint(cv,f,1,2);b.appendChild(cv);var s=document.createElement('span');s.textContent=f.name;b.appendChild(s);
      b.onclick=function(){if(f.id===activeId)return;activeId=f.id;undo=[];el('st-undo').disabled=true;commit();render();bounce();};r.appendChild(b);});
    var add=document.createElement('button');add.className='st-mini add';add.setAttribute('data-testid','studio-new-flea');add.innerHTML='<b>＋</b><span>New</span>';add.onclick=function(){if(saved.length>=8){tipMsg('You can keep up to 8 fleas');return;}var id='f_'+Date.now();saved.push(normalize({id:id,name:'Neo '+(saved.length+1),color:SW[(Math.random()*SW.length)|0],secondary:SW[(Math.random()*SW.length)|0]}));activeId=id;undo=[];commit();render();bounce();};r.appendChild(add);
    el('st-count').innerHTML=saved.length+' / 8'+(saved.length>1?' · <button id="st-del" data-testid="studio-delete-flea">Delete '+esc(cur().name)+'</button>':'');
    var d=el('st-del');if(d)d.onclick=function(){if(!confirm('Delete '+cur().name+'?'))return;saved=saved.filter(function(f){return f.id!==activeId;});activeId=saved[0].id;undo=[];commit();render();};
    el('st-name').value=cur().name;}
  function tipMsg(m){var h=el('st-hint-tmp');if(!h){h=document.createElement('div');h.id='st-hint-tmp';h.className='st-toast';root.appendChild(h);}h.textContent=m;h.classList.add('show');setTimeout(function(){h.classList.remove('show');},1800);}
  function render(){renderTabs();renderSection();renderRoster();}
  function openStudio(){if(!root)build();open=true;undo=[];el('st-undo').disabled=true;render();root.classList.add('show');document.body.classList.add('studio-open');cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);setTimeout(function(){try{el('st-done').focus();}catch(e){}},50);}
  function close(){if(!open)return;open=false;cancelAnimationFrame(raf);root.classList.remove('show');document.body.classList.remove('studio-open');commit();}
  /* ---------- take over every "Customize" entry point ---------- */
  function wire(){var b=el('cust-toggle');if(b){var nb=b.cloneNode(true);b.parentNode.replaceChild(nb,b);nb.addEventListener('click',function(e){e.preventDefault();openStudio();});}
    var tab=document.querySelector('[data-testid="pm-tab-customize"]');if(tab)tab.style.display='none';
    document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-open-studio]');if(t){e.preventDefault();try{custModal.classList.remove('open');}catch(x){}openStudio();}});}
  openCust=function(){try{custModal.classList.remove('open');}catch(e){}openStudio();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
  return {open:openStudio,close:close,isOpen:function(){return open;}};
})();
window.FreaStudio=Studio;
