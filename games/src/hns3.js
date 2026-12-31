/* ===================== HIDE & SEEK 3: real places, moving hiders, 30 second hunts =====================
   Life-size cutaway worlds. Buildings have storeys, rooms, doorways and stairs; furniture stands on floors.
   Outdoor places have ground-level objects plus things you can really climb. */
var FreaHns3=(function(){
  var M=FreaHnsMaps,C=M.art,SZ=M.sizes,TAU=Math.PI*2,ST=196,cur='house',info=null,spots=[],bg=null,SC=.7;
  function on(){return gameMode==='hns'&&STATE!=='title'&&info;}
  function hs(n){var x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x);}
  function R(c,x,y,w,h,r,f){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r||0);c.fill();}
  function E(c,x,y,a,b,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill();}
  function PL(c,p,f){c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();}
  function LN(c,p,s,w){c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();}
  function G(c,y,h,a,b){var g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
  /* ---------- objects: [w,h,emoji,painter] ---------- */
  var O={
    bench:[92,40,'🪑',function(c,x,y,w,h){R(c,x+8,y+h*.5,5,h*.5,1,'#3d4450');R(c,x+w-13,y+h*.5,5,h*.5,1,'#3d4450');[0,.18].forEach(function(k){R(c,x,y+h*k,w,6,2,'#b3703a');});R(c,x-2,y+h*.5,w+4,7,2,'#c98246');}],
    bush:[74,46,'🌳',function(c,x,y,w,h){E(c,x+w*.25,y+h*.62,w*.27,h*.4,'#2f8a45');E(c,x+w*.74,y+h*.62,w*.27,h*.4,'#2a7d3e');E(c,x+w*.5,y+h*.46,w*.33,h*.46,'#3fa556');E(c,x+w*.42,y+h*.32,w*.14,h*.14,'#5cc274');}],
    oak:[120,170,'🌳',function(c,x,y,w,h){PL(c,[x+w*.43,y+h,x+w*.46,y+h*.45,x+w*.55,y+h*.45,x+w*.6,y+h],'#7a5233');[[.3,.36,.3,'#2f8a45'],[.72,.38,.28,'#2a7d3e'],[.5,.22,.34,'#3fa556'],[.42,.16,.14,'#5cc274']].forEach(function(q){E(c,x+w*q[0],y+h*q[1],w*q[2],h*q[2]*.72,q[3]);});}],
    pine:[92,180,'🌲',function(c,x,y,w,h){R(c,x+w*.44,y+h*.82,w*.12,h*.18,1,'#6b4a30');[[.0,.42,.5],[.22,.66,.7],[.46,.9,1]].forEach(function(q,i){PL(c,[x+w/2,y+h*q[0],x+w/2+w*q[2]/2,y+h*q[1],x+w/2-w*q[2]/2,y+h*q[1]],['#3c9a63','#2f8453','#256f45'][i]);});}],
    trash:[30,44,'🗑️',function(c,x,y,w,h){R(c,x+2,y+8,w-4,h-8,3,'#4f7f6a');R(c,x,y+4,w,6,3,'#3a6353');R(c,x+w*.35,y,w*.3,5,2,'#3a6353');for(var i=1;i<4;i++)R(c,x+w*i/4-1,y+14,2,h-20,1,'#3a6353');}],
    hydrant:[26,40,'🧯',function(c,x,y,w,h){R(c,x+6,y+8,w-12,h-10,3,'#e0483e');E(c,x+w/2,y+9,w*.32,7,'#f0685c');R(c,x,y+h*.4,w,7,3,'#c93a32');R(c,x+3,y+h-5,w-6,5,1,'#a82e28');}],
    picnic:[104,48,'🧺',function(c,x,y,w,h){LN(c,[x+22,y+6,x+12,y+h],'#8a5a30',5);LN(c,[x+w-22,y+6,x+w-12,y+h],'#8a5a30',5);R(c,x+8,y,w-16,8,2,'#cf8f52');R(c,x,y+h*.52,w,6,2,'#b87a42');R(c,x+w*.35,y-1,w*.3,9,1,'#e8564c');}],
    fountain:[116,92,'⛲',function(c,x,y,w,h,k,t){R(c,x,y+h*.7,w,h*.3,8,'#aeb6c4');R(c,x+6,y+h*.68,w-12,8,4,'#6fd0ee');R(c,x+w*.44,y+h*.3,w*.12,h*.4,2,'#c3cad6');R(c,x+w*.26,y+h*.3,w*.48,8,4,'#c3cad6');for(var i=0;i<5;i++){var a=(i-2)*.2;LN(c,[x+w/2,y+4+Math.sin(t*4+i),x+w/2+a*w*.6,y+h*.3],'rgba(160,228,250,.8)',2);}}],
    parasol:[96,108,'⛱️',function(c,x,y,w,h){R(c,x+w/2-2,y+20,4,h-20,1,'#e8e2d4');for(var i=0;i<6;i++)PL(c,[x+w/2,y,x+w*i/6,y+38,x+w*(i+1)/6,y+38],i%2?'#fff':'#ff6b5e');}],
    lounger:[84,40,'🛋️',function(c,x,y,w,h){LN(c,[x+4,y+4,x+30,y+h*.6,x+w,y+h*.6],'#3ab0c9',8);LN(c,[x+30,y+h*.65,x+26,y+h],'#e8e2d4',4);LN(c,[x+w-10,y+h*.65,x+w-8,y+h],'#e8e2d4',4);}],
    castle:[70,50,'🏰',function(c,x,y,w,h){R(c,x,y+h*.45,w,h*.55,2,'#e5bd74');[0,.38,.76].forEach(function(k,i){var u=i===1?0:h*.22;R(c,x+w*k,y+u,w*.24,h-u,2,'#f0cd8a');for(var j=0;j<3;j++)R(c,x+w*k+j*w*.09,y+u-4,w*.05,5,0,'#f0cd8a');});E(c,x+w/2,y+h,7,12,'#a87f42');}],
    surf:[26,104,'🏄',function(c,x,y,w,h){E(c,x+w/2,y+h/2,w/2,h/2,'#ffd45e');E(c,x+w/2,y+h/2,w*.12,h*.46,'#ff6b5e');}],
    cooler:[46,34,'🧊',function(c,x,y,w,h){R(c,x,y+8,w,h-8,4,'#3d8fd8');R(c,x-1,y,w+2,10,4,'#f4f7fb');R(c,x+w*.4,y+14,w*.2,5,2,'#fff');}],
    boat:[128,58,'⛵',function(c,x,y,w,h){PL(c,[x,y+h*.35,x+w,y+h*.35,x+w*.84,y+h,x+w*.14,y+h],'#c8553d');R(c,x-2,y+h*.3,w+4,7,3,'#f3ead9');LN(c,[x+w*.3,y,x+w*.62,y+h*.6],'#b98a55',5);}],
    log:[104,38,'🪵',function(c,x,y,w,h){R(c,x,y+4,w-10,h-4,h/2.4,'#7d5637');for(var i=0;i<4;i++)LN(c,[x+14+i*19,y+12+i%2*8,x+28+i*19,y+12+i%2*8],'#5f4028',2);E(c,x+w-13,y+h/2+2,12,h/2-2,'#d9b07a');E(c,x+w-13,y+h/2+2,6,h/4,'#b98a55');}],
    stump:[48,34,'🪵',function(c,x,y,w,h){PL(c,[x+5,y+6,x+w-5,y+6,x+w,y+h,x,y+h],'#7d5637');E(c,x+w/2,y+7,w/2-4,7,'#d9b07a');E(c,x+w/2,y+7,w/4,3.5,'#b98a55');}],
    tent:[124,84,'⛺',function(c,x,y,w,h){PL(c,[x+w/2,y,x+w,y+h,x,y+h],'#ef8a3a');PL(c,[x+w/2,y,x+w*.66,y+h,x+w*.34,y+h],'#3a2a30');PL(c,[x+w/2,y,x+w*.44,y+h,x+w*.34,y+h],'#ffb066');}],
    fire:[54,40,'🔥',function(c,x,y,w,h,k,t){LN(c,[x+6,y+h-4,x+w-6,y+h-12],'#6b4a30',8);LN(c,[x+w-6,y+h-4,x+6,y+h-12],'#7d5637',8);var f=Math.sin(t*9)*2;PL(c,[x+w/2+f,y,x+w*.72,y+h-12,x+w*.28,y+h-12],'#ff8a2a');PL(c,[x+w/2-f,y+12,x+w*.6,y+h-12,x+w*.4,y+h-12],'#ffd95e');}],
    boulder2:[78,50,'🪨',function(c,x,y,w,h){PL(c,[x,y+h,x+w*.1,y+h*.4,x+w*.38,y,x+w*.74,y+h*.1,x+w,y+h*.6,x+w,y+h],'#8b93a3');PL(c,[x+w*.1,y+h*.4,x+w*.38,y,x+w*.5,y+h*.45],'#a9b1bf');}],
    hay:[60,46,'🌾',function(c,x,y,w,h){R(c,x,y,w,h,5,'#e6b948');for(var i=0;i<10;i++)LN(c,[x+4+hs(i)*(w-14),y+5+hs(i+9)*(h-10),x+12+hs(i)*(w-14),y+6+hs(i+9)*(h-10)],'#c9982f',1.5);R(c,x+w*.28,y,3,h,0,'#b3473a');R(c,x+w*.68,y,3,h,0,'#b3473a');}],
    tractor:[128,86,'🚜',function(c,x,y,w,h){R(c,x+w*.4,y+h*.36,w*.56,h*.34,5,'#d9453a');R(c,x+w*.14,y,w*.36,h*.7,5,'#e85a4d');R(c,x+w*.2,y+8,w*.24,h*.3,3,'#bfe8f5');R(c,x+w*.82,y+h*.1,5,h*.28,1,'#3d4450');E(c,x+w*.26,y+h*.7,h*.3,h*.3,'#2b2f38');E(c,x+w*.26,y+h*.7,h*.13,h*.13,'#ffd45e');E(c,x+w*.84,y+h*.8,h*.2,h*.2,'#2b2f38');E(c,x+w*.84,y+h*.8,h*.08,h*.08,'#ffd45e');}],
    scarecrow:[54,96,'🧑‍🌾',function(c,x,y,w,h){R(c,x+w/2-2,y+30,4,h-30,0,'#8a5a30');R(c,x,y+36,w,8,3,'#4f7fb8');R(c,x+w*.28,y+34,w*.44,34,4,'#4f7fb8');E(c,x+w/2,y+22,11,11,'#efd29a');PL(c,[x+w*.2,y+14,x+w*.8,y+14,x+w*.62,y,x+w*.38,y],'#b98a35');}],
    cart:[60,56,'🛒',function(c,x,y,w,h){PL(c,[x+10,y+8,x+w,y+12,x+w-8,y+h*.62,x+16,y+h*.62],'#c3cad6');for(var i=0;i<4;i++)LN(c,[x+18+i*10,y+10,x+20+i*9,y+h*.6],'#7f8898',1.5);LN(c,[x,y+3,x+10,y+6,x+18,y+h*.8,x+w-6,y+h*.8],'#e0483e',3);E(c,x+20,y+h-5,5,5,'#2b2f38');E(c,x+w-10,y+h-5,5,5,'#2b2f38');}],
    aisle:[112,112,'🏪',function(c,x,y,w,h){R(c,x,y,w,h,3,'#dfe5ee');for(var r=0;r<4;r++){var yy=y+6+r*h/4.1;for(var i=0;i<8;i++)R(c,x+5+i*(w-9)/8,yy+4+hs(r*9+i)*6,(w-12)/8-1.5,h/4.1-12-hs(r*9+i)*6,1.5,['#ff6b5e','#ffd45e','#4cc38a','#4a9be8','#b77ae8'][(r*3+i)%5]);R(c,x,yy+h/4.1-8,w,4,0,'#9aa4b5');}}],
    till:[88,50,'🧾',function(c,x,y,w,h){R(c,x,y+14,w,h-14,3,'#3d8fd8');R(c,x-2,y+10,w+4,7,2,'#2b2f38');R(c,x+w*.62,y-4,22,15,2,'#2b2f38');R(c,x+w*.62+3,y-1,16,8,1,'#9ff0c0');}],
    produce:[92,48,'🥕',function(c,x,y,w,h){for(var i=0;i<12;i++)E(c,x+8+(i%6)*w/6.4,y+10-(i>5?6:0),8,8,['#ff6b5e','#ffb347','#7cc66a'][i%3]);PL(c,[x,y+12,x+w,y+12,x+w-6,y+h,x+6,y+h],'#a8703f');R(c,x-2,y+11,w+4,6,1,'#c98a54');}],
    lockers:[88,116,'🚪',function(c,x,y,w,h){for(var i=0;i<3;i++){R(c,x+i*w/3+1,y,w/3-2,h,2,['#3f86c9','#4a96dc','#3f86c9'][i]);for(var j=0;j<3;j++)R(c,x+i*w/3+7,y+9+j*5,w/3-14,2,0,'#2a5f94');R(c,x+(i+1)*w/3-8,y+h*.5,3,9,1,'#e8edf4');}}],
    sdesk:[60,48,'🏫',function(c,x,y,w,h){LN(c,[x+8,y+8,x+6,y+h],'#8a93a3',4);LN(c,[x+w-8,y+8,x+w-6,y+h],'#8a93a3',4);R(c,x,y+3,w,8,2,'#e3b06a');R(c,x+10,y-2,18,5,1,'#e8564c');}],
    bag:[34,38,'🎒',function(c,x,y,w,h){R(c,x+w*.36,y,w*.28,9,4,'#8a3f8f');R(c,x+1,y+5,w-2,h-5,9,'#b355b8');R(c,x+5,y+h*.52,w-10,h*.36,4,'#d07ad4');}],
    toilet:[42,56,'🚽',function(c,x,y,w,h){R(c,x+w*.55,y,w*.45,h*.5,3,'#f4f7fb');E(c,x+w*.42,y+h*.56,w*.42,8,'#dfe6ee');PL(c,[x+4,y+h*.58,x+w*.86,y+h*.58,x+w*.7,y+h,x+w*.26,y+h],'#f4f7fb');}],
    tub:[112,54,'🛁',function(c,x,y,w,h){for(var i=0;i<7;i++)E(c,x+14+i*14,y+12-(i%2)*4,10,9,'#eafaff');R(c,x,y+12,w,h-20,16,'#fff');R(c,x-2,y+10,w+4,7,4,'#dfe6ee');R(c,x+16,y+h-9,9,9,3,'#e3b341');R(c,x+w-25,y+h-9,9,9,3,'#e3b341');}],
    washer:[52,60,'🧺',function(c,x,y,w,h){R(c,x,y,w,h,5,'#eef2f7');E(c,x+w/2,y+h*.58,17,17,'#8fa1b8');E(c,x+w/2,y+h*.58,12,12,'#4a6fa0');R(c,x+6,y+6,16,5,2,'#9fb0c4');}],
    box:[46,40,'📦',function(c,x,y,w,h){R(c,x,y+5,w,h-5,2,'#cf9a5e');PL(c,[x,y+6,x+6,y,x+w-6,y,x+w,y+6],'#e0b27a');R(c,x+w/2-4,y,8,h,0,'#e9cfa4');}],
    mailbox:[28,58,'📮',function(c,x,y,w,h){R(c,x+w/2-2,y+20,5,h-20,0,'#8a5a30');R(c,x,y,w,24,9,'#3d8fd8');R(c,x+w-4,y+3,4,11,0,'#e0483e');}]
  };
  Object.keys(O).forEach(function(k){SZ[k]=[O[k][0],O[k][1]];HNS_EMOJI[k]=O[k][2];C[k]=O[k][3];});
  /* ---------- places. rooms: [name, wall colour, floor colour, wall decor, [things on the floor]] from the ground up ---------- */
  var W3={
    house:{name:'Family House',ico:'🏡',w:1840,sky:['#7cc7f5','#dff3ff'],grass:'#5fae55',wall:'#f3e3cf',roof:'#b5523f',yard:['oak','mailbox','bush','trash'],fl:[
      [['Garage','#b9c2cf','#8b93a3','tools',['washer','box','barrel','box']],['Kitchen','#ffe9b8','#e6cfa4','cupb',['fridge','stove','counter','table','chair']],['Living room','#cfe3d6','#b67c4a','pics',['couch','floorlamp','fireplace','armchair','bigplant']]],
      [['Bathroom','#bfe6ee','#dfe9ee','tiles',['tub','toilet','plant']],['Bedroom','#d9d0f0','#b67c4a','pics',['bed','dresser','lamp','beanbag']],['Playroom','#ffd3dc','#c98f5c','pics',['teddy','blocks','easel','trampoline','ball']]],
      [['Attic','#c9a47c','#94663c','beam',['box','clock','mirror','box','globe','gift']],['Study','#a9bfd0','#94663c','books',['desk','bookshelf','armchair','bookstack']]]]},
    haunted:{name:'Haunted House',ico:'👻',w:1840,dark:1,sky:['#1d1838','#5b4a86'],grass:'#33473a',wall:'#4b4260',roof:'#2b2440',yard:['deadtree','tombstone','lantern','cross'],fl:[
      [['Crypt cellar','#3c3a4e','#4a4458','stone',['coffin','barrel','coffin','skull']],['Old kitchen','#4d4a42','#5b4a3c','cupb',['cauldron','table','jar','stove']],['Grand hall','#5a3548','#4d3228','pics',['sheetchair','piano','candelabra','clock','fireplace']]],
      [['Library','#3b4a45','#4d3228','books',['bookshelf','armchair','bookshelf','globe','candle']],['Portrait room','#54395f','#4d3228','pics',['mirror','sheetchair','vase','dresser']]],
      [['Attic','#4b3c34','#3c2c24','beam',['box','sheetchair','skull','mirror','box','pumpkin','clock']]]]},
    school:{name:'School',ico:'🏫',w:2000,sky:['#8fd0f5','#eaf7ff'],grass:'#6cb85f',wall:'#d98a5b',roof:'#7a4a3a',flat:1,yard:['bench','bush','trash','oak'],fl:[
      [['Hallway','#e8dcc0','#b9c2cf','board',['lockers','bench','trash','lockers','bag']],['Cafeteria','#cfe8d0','#dfe5ee','board',['picnic','produce','picnic','cooler']],['Gym','#ffd9a0','#d79a58','pics',['trampoline','ball','bench','ball']]],
      [['Classroom','#d5e6d2','#c98f5c','chalk',['desk','sdesk','bag','sdesk','sdesk','globe']],['Art room','#ffd9e2','#c98f5c','pics',['easel','table','easel','pot','vase']],['Library','#cbd8ea','#94663c','books',['bookshelf','bookstack','armchair','bookshelf']]]]},
    market:{name:'Supermarket',ico:'🛒',w:2000,sky:['#ffc98a','#fff0d8'],grass:'#9aa2ad',wall:'#e9edf3',roof:'#2f8a5b',flat:1,yard:['cart','trash','bench','hydrant'],fl:[
      [['Checkouts','#fff3d6','#e4e9f0','board',['till','cart','till','bag']],['Aisles','#e3f0fb','#e4e9f0','board',['aisle','cart','aisle','box','aisle']],['Fresh food','#dff3dc','#e4e9f0','board',['produce','fridge','produce','fridge']]],
      [['Stock room','#c4b79f','#9aa2ad','beam',['box','barrel','box','box','cooler','box']],['Staff room','#d9d0f0','#b9c2cf','pics',['couch','table','fridge','lockers','plant']]]]},
    park:{name:'City Park',ico:'🌳',w:2000,out:1,sky:['#7cc7f5','#e6f7ff'],grass:'#62b257',far:'city',items:['oak','bench','bush','fountain','trash','oak','picnic','bush','hydrant','bench','lantern','oak','bush','ball','picnic'],
      climb:function(P,g){P(520,g-86,90,'deck');P(610,g-150,86,'deck');P(700,g-86,80,'deck');P(1380,g-120,150,'gazebo');P(1100,g-175,110,'branch');P(260,g-170,100,'branch');P(1740,g-165,110,'branch');}},
    beach:{name:'Sunny Beach',ico:'🏖️',w:2000,out:1,sky:['#5cc3f2','#fff0cf'],grass:'#f0cf8c',far:'sea',items:['parasol','lounger','cooler','castle','surf','ball','boat','parasol','lounger','boulder2','surf','castle','cooler','bag','barrel'],
      climb:function(P,g){P(420,g-150,120,'tower');P(360,g-74,60,'deck');P(1280,g-54,520,'pier');P(1500,g-160,150,'hut');P(900,g-130,100,'branch');}},
    forest:{name:'Deep Forest',ico:'🌲',w:2000,out:1,sky:['#a5dcc8','#eefbe8'],grass:'#4a8a48',far:'pines',items:['pine','log','bush','stump','tent','fire','pine','boulder2','oak','log','mushroom','bush','pine','stump','barrel','bag'],
      climb:function(P,g){P(640,g-190,190,'treehouse');P(560,g-96,70,'branch');P(1160,g-120,110,'branch');P(1290,g-210,110,'branch');P(1600,g-150,130,'branch');P(220,g-140,110,'branch');}},
    farm:{name:'Happy Farm',ico:'🚜',w:2000,out:1,sky:['#8fd0f5','#fff6dc'],grass:'#7cb850',far:'hills',items:['hay','tractor','scarecrow','bush','barrel','hay','pumpkin','oak','hay','box','produce','pumpkin','trash','bench'],
      climb:function(P,g){P(300,g-110,230,'loft');P(300,g-215,230,'loft');P(560,g-60,70,'deck');P(1450,g-120,130,'gazebo');P(1100,g-170,110,'branch');}}
  };
  var KEYS=Object.keys(W3);
  function pick(){var v=null;try{v=localStorage.getItem('frea_hns_map');}catch(e){}return W3[v]?v:KEYS[Math.random()*KEYS.length|0];}
  function next(){cur=pick();return cur;}
  function size(bw,bh){next();var d=W3[cur];return [Math.max(d.w,bw+40),Math.max(bh,(d.out?560:(d.fl.length*ST+(d.flat?150:250))))];}
  /* ---------- build ---------- */
  function mk(type,x,gy){var s=SZ[type]||[40,40],k=.96+hs(x+gy)*.1,w=s[0]*k|0,h=s[1]*k|0,p=new Platform({kind:'rect',x:x-w/2,y:gy-h,w:w,h:h});p.deco=type;p.decoCol='hsl('+(hs(x*3+gy)*360|0)+',52%,58%)';return p;}
  function slab(x,y,w,h,k){var p=new Platform({kind:'rect',x:x,y:y,w:w,h:h});p._h3=k;platforms.push(p);return p;}
  function build(){var d=W3[cur],g=WORLD_H-60;platforms.length=Math.min(3,platforms.length);info={d:d,g:g,rooms:[],trees:[]};spots=[];var props=[],i,x;bg=null;
    function put(type,px,gy){props.push([type,px,gy]);}
    function row(items,x0,x1,gy){var tot=0;items.forEach(function(t){tot+=(SZ[t]||[40])[0];});var gap=Math.max(6,(x1-x0-tot)/(items.length+1)),cx=x0+gap;items.forEach(function(t,n){var w=(SZ[t]||[40])[0];if(cx+w>x1+6)return;put(t,cx+w/2,gy);if(gap>30)spots.push({x:cx+w+gap/2,y:gy});cx+=w+gap;});spots.push({x:x0+24,y:gy});}
    if(d.out){d.climb(function(px,y,w,k){slab(px,y,w,12,k);info.trees.push([px,y,w,k]);spots.push({x:px+w*.3,y:y},{x:px+w*.75,y:y});},g);row(d.items.slice().sort(function(){return Math.random()-.5;}),40,WORLD_W-40,g);}
    else{var L=210,Rr=WORLD_W-210;info.L=L;info.R=Rr;
      row(d.yard.slice(0,2),14,L-8,g);row(d.yard.slice(2),Rr+8,WORLD_W-14,g);
      d.fl.forEach(function(rooms,f){var fy=g-f*ST,top=fy-ST,last=f===d.fl.length-1,sl=f%2===0,sw=150,sx=sl?Rr-sw:L;
        /* ceiling / next floor, with a stairwell opening */
        if(last)slab(L-16,top,Rr-L+32,14,d.flat?'roof':'slab');else{if(sl)slab(L,top,Rr-L-sw,14,'slab');else slab(L+sw,top,Rr-L-sw,14,'slab');
          for(i=0;i<5;i++){var n=sl?i:4-i;slab(sx+6+n*28,fy-(i+1)*ST/6,30,8,'step');}info.rooms.push({stair:1,x:sx,y:top,w:sw,h:ST,dir:sl?1:-1,fy:fy});}
        /* outside walls: door at ground level, solid above */
        slab(L-12,top,12,f?ST:ST-84,'wall');slab(Rr,top,12,f?ST:ST-84,'wall');
        var x0=L+(sl?0:(last?0:sw)),x1=Rr-(sl&&!last?sw:0);if(!sl&&last)x0=L;var below=f>0?((f-1)%2===0?[Rr-sw,Rr]:[L,L+sw]):null,rw=(x1-x0)/rooms.length;
        rooms.forEach(function(r,k){var rx=x0+k*rw;info.rooms.push({n:r[0],x:rx,y:top+14,w:rw,h:ST-14,c:r[1],f:r[2],d:r[3],fy:fy});if(k)slab(rx-5,top+14,10,ST-14-88,'wall');
          var a=rx+12,b=rx+rw-12;if(below){if(below[0]<b&&below[1]>=b)b=below[0]-8;if(below[1]>a&&below[0]<=a)a=below[1]+8;}
          var it=r[4].slice().sort(function(){return Math.random()-.5;});row(it,a,b,fy);});});}
    props.forEach(function(q){var p=mk(q[0],q[1],q[2]);p._hnsReal=true;platforms.push(p);});
    info.types=props.map(function(q){return q[0];}).filter(function(t,n,a){return a.indexOf(t)===n&&(SZ[t]||[0])[0]<=92&&(SZ[t]||[0,0])[1]<=104;});}
  /* ---------- paint ---------- */
  function decor(c,r,k){var x=r.x,y=r.y,w=r.w,h=r.h,i,dk=W3[cur].dark;
    function win(wx){R(c,wx-34,y+34,68,72,3,dk?'#2a2340':'#fff');R(c,wx-29,y+39,58,62,1,G(c,y+39,62,W3[cur].sky[0],W3[cur].sky[1]));R(c,wx-2,y+39,4,62,0,dk?'#2a2340':'#fff');R(c,wx-29,y+68,58,4,0,dk?'#2a2340':'#fff');}
    if(k==='tiles'){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.5;for(i=0;i<w;i+=22)LN(c,[x+i,y,x+i,y+h],'rgba(255,255,255,.55)',1.5);for(i=0;i<h;i+=22)LN(c,[x,y+i,x+w,y+i],'rgba(255,255,255,.55)',1.5);win(x+w*.5);}
    else if(k==='stone'){for(i=0;i<9;i++)for(var j=0;j<w/52;j++)R(c,x+j*52+(i%2)*26,y+i*21,49,18,3,'rgba(255,255,255,'+(.03+hs(i*7+j)*.05)+')');}
    else if(k==='beam'){for(i=60;i<w;i+=130){R(c,x+i,y,12,h,0,'rgba(60,35,15,.28)');LN(c,[x+i+6,y+44,x+i+50,y],'rgba(60,35,15,.28)',9);}win(x+w*.5);}
    else if(k==='chalk'){R(c,x+w*.24,y+34,w*.52,64,3,'#a8703f');R(c,x+w*.24+5,y+39,w*.52-10,54,1,'#2f6b52');for(i=0;i<3;i++)LN(c,[x+w*.3,y+52+i*13,x+w*(.45+hs(i)*.22),y+52+i*13],'rgba(255,255,255,.7)',2);}
    else if(k==='board'){R(c,x+w*.5-62,y+22,124,28,6,'rgba(30,40,70,.82)');c.fillStyle='#fff';c.font="700 17px 'Baloo 2',sans-serif";c.textAlign='center';c.fillText(r.n,x+w/2,y+42);win(x+w*.16);win(x+w*.84);}
    else if(k==='tools'){R(c,x+w*.3,y+34,w*.4,58,3,'#a8703f');for(i=0;i<5;i++)LN(c,[x+w*.35+i*w*.075,y+44,x+w*.35+i*w*.075,y+76],['#e0483e','#3d4450','#ffd45e','#3d8fd8','#3d4450'][i],5);}
    else if(k==='cupb'){for(i=0;i<3;i++){R(c,x+w*.5-96+i*66,y+22,60,46,3,dk?'#5b4a3c':'#fff8ea');E(c,x+w*.5-44+i*66,y+58,2.5,2.5,'#a8703f');}win(x+w*.12+24);}
    else if(k==='books'){for(var s=0;s<2;s++){R(c,x+w*.5-70,y+48+s*34,140,5,1,'#7a5233');for(i=0;i<15;i++){var bh=15+hs(i+s*20)*10;R(c,x+w*.5-66+i*9,y+48+s*34-bh,7,bh,1,['#8a3f4a','#3f5f8a','#c08f3f','#3f7a5a'][(i+s)%4]);}}win(x+w*.14+22);}
    else{win(x+w*.26);win(x+w*.74);R(c,x+w*.5-27,y+40,54,42,2,'#c9973f');R(c,x+w*.5-22,y+45,44,32,1,dk?'#3a4a45':'#8fc7b8');E(c,x+w*.5,y+64,9,11,dk?'#a99cc0':'#ef8f5a');}}
  function paint(){var d=info.d,g=info.g,WW=WORLD_W,HH=WORLD_H,cv=document.createElement('canvas');SC=Math.min(.75,2048/WW);cv.width=WW*SC;cv.height=HH*SC;var c=cv.getContext('2d'),i,x;c.scale(SC,SC);
    c.fillStyle=G(c,0,g,d.sky[0],d.sky[1]);c.fillRect(0,0,WW,HH);
    if(d.dark){for(i=0;i<60;i++)E(c,hs(i)*WW,hs(i+70)*g*.6,1.6,1.6,'#fff');E(c,WW*.82,90,42,42,'#f4eed0');}else{E(c,WW*.86,86,40,40,'#fff3b8');for(i=0;i<9;i++){x=hs(i+3)*WW;var cy=40+hs(i+20)*130;E(c,x,cy,58,15,'rgba(255,255,255,.75)');E(c,x-16,cy-11,26,16,'rgba(255,255,255,.75)');E(c,x+20,cy-7,22,13,'rgba(255,255,255,.75)');}}
    if(d.far==='sea'){R(c,0,g-150,WW,110,0,G(c,g-150,110,'#2f9fd0','#7fdbe6'));for(i=0;i<40;i++)R(c,hs(i)*WW,g-140+hs(i+50)*80,40,2.5,1,'rgba(255,255,255,.45)');PL(c,[0,g-42,WW*.3,g-52,WW*.7,g-38,WW,g-50,WW,g,0,g],'#f5dba0');}
    else for(var l=0;l<2;l++)for(i=-1;i<WW/90;i++){x=i*90+l*45;var q=hs(i*3+l*50),b=g-(l?0:16);if(d.far==='city')R(c,x,b-110-q*150+l*70,70,HH,2,l?'#9cc9b8':'#a9cfe8');else if(d.far==='pines')PL(c,[x+45,b-190-q*110+l*60,x+105,b,x-15,b],l?'#6fb08a':'#9accb0');else E(c,x+45,b+20,130,(d.far==='hills'?95:60)+q*60-l*24,d.dark?(l?'#2f2a4a':'#3f3763'):(l?'#8fcb86':'#aedbb0'));}
    if(!d.out){var L=info.L,Rr=info.R,top=g-d.fl.length*ST;
      if(!d.flat){PL(c,[L-50,top+6,L+190,top-120,Rr-190,top-120,Rr+50,top+6],d.roof);for(i=0;i<5;i++)LN(c,[L-38+i*44,top-6-i*24,Rr+38-i*44,top-6-i*24],'rgba(0,0,0,.16)',3);R(c,Rr-330,top-165,46,90,0,d.wall);R(c,Rr-336,top-172,58,12,2,d.roof);}
      R(c,L-12,top,Rr-L+24,g-top,0,d.wall);
      info.rooms.forEach(function(r){if(r.stair){R(c,r.x,r.y,r.w,r.h+2,0,d.dark?'#453b58':'#e9dcc6');var x0=r.dir>0?r.x+4:r.x+r.w-4,dx=r.dir*28;PL(c,[x0,r.fy,x0,r.fy-ST/6+6,x0+dx*5,r.fy-ST*5/6+6,x0+dx*5,r.fy],d.dark?'#3a2f45':'#c99b69');LN(c,[x0,r.fy-ST/6-46,x0+dx*5,r.fy-ST*5/6-46],d.dark?'#2a2236':'#8a5a30',5);for(i=0;i<6;i++)LN(c,[x0+dx*i,r.fy-ST*(i+1)/6*.98-40,x0+dx*i,r.fy-ST*Math.min(5,i+1)/6],d.dark?'#2a2236':'#a8703f',2.5);return;}
        R(c,r.x,r.y,r.w,r.h,0,r.c);R(c,r.x,r.y,r.w,16,0,'rgba(0,0,0,.07)');decor(c,r,r.d);R(c,r.x,r.fy-12,r.w,12,0,r.f);R(c,r.x,r.fy-13,r.w,2.5,0,'rgba(255,255,255,.4)');});}
    info.trees.forEach(function(t){var tx=t[0],ty=t[1],w=t[2],k=t[3],a=tx+w*.5;
      if(k==='branch'){if(cur==='beach'){LN(c,[a-26,g,a-14,(g+ty)/2,a,ty-60],'#a8794a',13);for(i=0;i<6;i++){var an=-2.9+i*.55;LN(c,[a,ty-60,a+Math.cos(an)*64,ty-60+Math.sin(an)*28+14],'#3f9a57',11);}}else{PL(c,[a-15,g,a-9,ty-60,a+9,ty-60,a+16,g],'#6f4b2f');E(c,a,ty-78,w*.72,54,cur==='forest'?'#3b8a55':'#4fa558');E(c,a-26,ty-96,w*.36,32,cur==='forest'?'#4aa368':'#68c072');}}
      else if(k==='treehouse'){PL(c,[a-22,g,a-15,ty-130,a+15,ty-130,a+24,g],'#6f4b2f');E(c,a,ty-150,150,66,'#3b8a55');R(c,tx+18,ty-92,w-36,92,2,'#c08a52');PL(c,[tx,ty-88,a,ty-138,tx+w,ty-88],'#9c4d3c');R(c,a-16,ty-54,32,54,2,'#5b3c26');}
      else if(k==='gazebo'){R(c,tx+8,ty,8,g-ty,0,'#fff');R(c,tx+w-16,ty,8,g-ty,0,'#fff');PL(c,[tx-14,ty+6,a,ty-46,tx+w+14,ty+6],'#d9695a');}
      else if(k==='loft'){R(c,tx-14,g-300,w+28,300,0,ty<g-150?'rgba(0,0,0,0)':'#b8473a');if(ty>g-150){PL(c,[tx-30,g-296,tx+20,g-372,tx+w-20,g-372,tx+w+30,g-296],'#7d3029');R(c,tx,g-206,w,98,0,'#8a3a30');R(c,tx,g-98,w,98,0,'#8a3a30');LN(c,[tx,g,tx+w,g-98],'rgba(255,255,255,.16)',6);LN(c,[tx+w,g,tx,g-98],'rgba(255,255,255,.16)',6);}}
      else if(k==='tower'||k==='hut'){LN(c,[tx+10,g,tx+20,ty],'#c98a54',8);LN(c,[tx+w-10,g,tx+w-20,ty],'#c98a54',8);R(c,tx+14,ty-70,w-28,70,2,k==='hut'?'#4cb5b0':'#fff');R(c,tx+30,ty-52,w-60,30,2,'#a8e0ee');PL(c,[tx-6,ty-68,a,ty-108,tx+w+6,ty-68],'#ff6b5e');}
      else{for(i=8;i<w;i+=Math.max(40,w/8))R(c,tx+i,ty,7,g-ty,0,'#a8703f');if(k==='deck'&&cur==='park')LN(c,[tx,ty-34,tx+w,ty-34],'#ffd45e',4);}});
    return cv;}
  var _bg=drawBG;drawBG=function(){if(!on())return _bg.apply(this,arguments);if(!bg)bg=paint();ctx.fillStyle=info.d.sky[0];ctx.fillRect(0,0,W,H);ctx.drawImage(bg,camera.x*SC,camera.y*SC,W*SC,H*SC,0,0,W,H);};
  var _pd=Platform.prototype.draw,MC={slab:['#c99b69','#8a5a30'],step:['#dcae78','#a8703f'],wall:['#fff6e6','#d9c5a5'],roof:['#5b6472','#3d4450'],branch:['#8a6038','#6b4a2c'],treehouse:['#c08a52','#8a5a30'],deck:['#d99a5a','#a8703f'],gazebo:['#d9695a','#b04a3e'],loft:['#d9a566','#8a5a30'],tower:['#e8b878','#b07a42'],hut:['#e8b878','#b07a42'],pier:['#c99b69','#8a6038']};
  Platform.prototype.draw=function(cx,cy){if(!on()||this.deco)return _pd.apply(this,arguments);var x=this.bx-cx,y=this.by-cy,w=this.bw,h=this.bh;if(x>W||x+w<0||y>H||y+h<0)return;
    if(this===platforms[0]){var gr=info.d.grass;ctx.fillStyle=gr;ctx.fillRect(0,y,W,h+4);ctx.fillStyle='rgba(0,0,0,.16)';ctx.fillRect(0,y+13,W,h);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(0,y,W,3);return;}
    var k=this._h3;if(!k)return;var m=MC[k]||MC.slab;if(info.d.dark)m=k==='wall'?['#6a5f82','#463c5a']:['#5c4a55','#33283a'];ctx.fillStyle=m[1];ctx.fillRect(x,y,w,h);ctx.fillStyle=m[0];if(k==='wall')ctx.fillRect(x+2,y,w-5,h);else ctx.fillRect(x,y,w,Math.max(4,h*.45));};
  /* only the haunted house is dark, and only softly */
  if(typeof drawHnsFog==='function'){var _fog=drawHnsFog;drawHnsFog=function(){if(on()&&!info.d.dark)return;ctx.save();ctx.globalAlpha=.62;try{return _fog.apply(this,arguments);}finally{ctx.restore();}};}
  /* ---------- round setup ---------- */
  makeProp=(function(o){return function(t,x,y){return gameMode==='hns'&&info&&SZ[t]?mk(t,x,y):o.apply(this,arguments);};})(makeProp);
  hnsSpots=function(){return spots.slice().sort(function(){return Math.random()-.5;});};
  setupHideSeek=function(){build();var f,i,ais=fleas.filter(function(q){return !q.isP;}),fr=(location.search.match(/[?&]hnsrole=(seeker|hider)/)||[])[1];
    hnsSeeker=fr==='seeker'||!ais.length?player:fr==='hider'?ais[0]:Math.random()<.5?player:ais[Math.random()*ais.length|0];
    hnsPhase='hide';HNS_HIDE_MS=hnsSeeker===player?9000:15000;hnsHideLeft=HNS_HIDE_MS;hnsFound=0;hnsWrong=0;hnsTheme=cur;hnsPool=info.types;_hnsSpots=hnsSpots();_hnsUsed=[];
    var hd=fleas.filter(function(q){return q!==hnsSeeker;});hnsTotal=hd.length;
    fleas.forEach(function(q,n){q._objType=null;q._objProp=null;q._morphing=false;q._prop3=null;q._hop3=null;q.hidden=false;q.found=false;q._disguised=false;q._seekTarget=null;q.vx=q.vy=0;q.angle=0;q.x=WORLD_W/2-120+n*46;q.y=info.g-q.h-2;q.stuck=true;q.platform=null;});
    hd.forEach(function(q){q.hnsRole='hider';q.hideType=info.types[Math.random()*info.types.length|0];q._previewDisguise=q.hideType;q.lastStuckPos={x:q.x,y:q.y,t:Date.now()};q.hideSpot=hnsTakeSpot(110);q._mv=0;});
    hnsSeeker.hnsRole='seeker';T3={left:hnsSeeker===player?{point:3,glow:1,time:1}:{decoy:2,swap:3,smoke:1},glow:0,point:null};flash(info.d.ico+'  '+info.d.name,'#ffd23d');bar(true);};
  /* ---------- hiders keep moving, as their object ---------- */
  var T3={left:{},glow:0,point:null};
  function propOf(f){for(var i=platforms.length-1;i>2;i--)if(platforms[i]._hnsHider===f)return platforms[i];return null;}
  function hop(f,x,gy){var p=propOf(f);if(!p||p._hp)return;x=Math.max(p.bw/2+6,Math.min(WORLD_W-p.bw/2-6,x));p._hp={x0:p.bx,y0:p.by,x1:x-p.bw/2,y1:gy-p.bh,t:0,T:Math.max(260,Math.min(620,Math.hypot(x-p.bx,gy-p.by)*1.7))};try{jpfx(p.cenx,p.by+p.bh,'#fff');}catch(e){}}
  function moveProps(dt){for(var i=3;i<platforms.length;i++){var p=platforms[i],h=p._hp;if(!h)continue;h.t+=dt;var k=Math.min(1,h.t/h.T),e=k*k*(3-2*k);p._shift(h.x0+(h.x1-h.x0)*e-p.bx,h.y0+(h.y1-h.y0)*e-Math.sin(k*Math.PI)*34-p.by);var f=p._hnsHider;if(f){f.x=p.cenx-f.w/2;f.y=p.ceny-f.h/2;}if(k>=1)p._hp=null;}}
  function brain(f){var t=Date.now(),s=hnsSeeker,d=Math.hypot(s.cx-f.cx,s.cy-f.cy);if(!f._mv)f._mv=t+2500+Math.random()*6000;if(t<f._mv)return;f._mv=t+3500+Math.random()*7000;if(d<130&&Math.random()<.7)return; /* freeze when the seeker is right there */
    var c=spots.filter(function(q){var a=Math.hypot(q.x-f.cx,q.y-f.cy);return a>50&&a<380&&Math.hypot(q.x-s.cx,q.y-s.cy)>150&&!fleas.some(function(o){return o!==f&&o._disguised&&Math.hypot(o.cx-q.x,o.cy-q.y)<80;});});if(c.length){var q=c[Math.random()*c.length|0];hop(f,q.x,q.y);}}
  var _l=Flea.prototype.launch;Flea.prototype.launch=function(vx,vy){if(gameMode==='hns'&&hnsPhase==='seek'&&this.hidden&&this._disguised){if(this.isP){var p=propOf(this),l;if(!p||p._hp)return;var i=platforms.indexOf(p);platforms.splice(i,1);try{l=predictLanding(vx,vy);}finally{platforms.splice(i,0,p);}var gy=info.g;platforms.forEach(function(q){if(q!==p&&q._h3&&q._h3!=='wall'&&l.x>q.bx&&l.x<q.bx+q.bw&&q.by>=l.y-16&&q.by<gy)gy=q.by;});hop(this,l.x,gy);}return;}return _l.apply(this,arguments);};
  hnsBlockInput=function(){return gameMode==='hns'&&((hnsPhase==='hide'&&hnsSeeker===player)||(hnsPhase==='seek'&&hnsSeeker!==player&&player.found));};
  wrongGuess=function(p){if(p){p._inspected=true;p._wob=Date.now();}hnsWrong++;if(hnsSeeker&&hnsSeeker.isP){camera.shake=3;flash('Just a '+String(p?p.deco:'thing').replace(/\d/,'')+'. Keep looking!','#ffd23d');}};
  hnsInspect=function(wx,wy){for(var j=platforms.length-1;j>=3;j--){var p=platforms[j];if(!p.deco||!p.contains(wx,wy,10))continue;var c=propCenter(p);if(Math.hypot(c.x-hnsSeeker.cx,c.y-hnsSeeker.cy)>330)return false;hnsSeeker.face=c.x>=hnsSeeker.cx?1:-1;if(window.FreaTouch)FreaTouch.gest(hnsSeeker,'point',700);if(p._hnsHider)revealHider(p);else if(p._hnsReal&&!p._inspected)wrongGuess(p);else if(p._decoy){p._inspected=true;flash('A decoy!','#ff8ad1');}return true;}return false;};
  pickSeekTarget=function(f){var a=[],mv=null;for(var i=3;i<platforms.length;i++){var p=platforms[i];if(!p.deco||p._inspected)continue;var c=propCenter(p),d=Math.hypot(c.x-f.cx,c.y-f.cy);if(p._hp&&p._hnsHider&&d<320)mv={p:p,c:c,d:d};a.push({p:p,c:c,d:d*(p._hnsHider?.8:1)+Math.random()*160});}if(mv)return mv;a.sort(function(x,y){return x.d-y.d;});return a[0]||null;};
  var _t=hnsTick;hnsTick=function(dt){moveProps(dt);if(hnsPhase==='seek')for(var i=0;i<fleas.length;i++){var f=fleas[i];if(f!==hnsSeeker&&!f.isP&&!f.found&&f._disguised)brain(f);}var r=_t.apply(this,arguments);bar();return r;};
  /* ---------- limited helpers ---------- */
  var DEF={point:['🧭','Point','Arrow to the closest hider'],glow:['👁','Reveal','Every hider glows for 3 seconds'],time:['⏱','+10s','Ten extra seconds'],decoy:['🎭','Decoy','Leave a fake copy of yourself'],swap:['🔄','Swap','Turn into something else'],smoke:['💨','Escape','Vanish to a far hiding spot']};
  function use(k){if(gameMode!=='hns'||STATE!=='play'||isPaused||!(T3.left[k]>0))return;var p=propOf(player);if(hnsPhase!=='seek'){flash('Ready when the seeking starts','#ffd23d');return;}if(hnsSeeker!==player&&!p)return;T3.left[k]--;var now=Date.now();
    if(k==='point')T3.point=now+4000;else if(k==='glow')T3.glow=now+3000;else if(k==='time'){hnsSeekLeft+=10000;flash('+10 seconds','#c6ff3d');}
    else if(k==='decoy'){var q=mk(p.deco,p.cenx,p.by+p.bh);q._decoy=1;q.decoCol=p.decoCol;platforms.push(q);var s=spots.slice().sort(function(a,b){return Math.hypot(a.x-p.cenx,a.y-p.by)-Math.hypot(b.x-p.cenx,b.y-p.by);}).filter(function(a){return Math.abs(a.x-p.cenx)>60;})[0];if(s)hop(player,s.x,s.y);flash('Decoy dropped','#ff8ad1');}
    else if(k==='swap'){var ty=info.types.filter(function(t){return t!==p.deco;}),n=mk(ty[Math.random()*ty.length|0],p.cenx,p._hp?p._hp.y1+p.bh:p.by+p.bh);n._hnsHider=player;platforms[platforms.indexOf(p)]=n;player.hideType=n.deco;jpfx(n.cenx,n.ceny,'#fff');jpfx(n.cenx,n.ceny,'#ff8ad1');}
    else if(k==='smoke'){var far=spots.slice().sort(function(a,b){return Math.hypot(b.x-hnsSeeker.cx,b.y-hnsSeeker.cy)-Math.hypot(a.x-hnsSeeker.cx,a.y-hnsSeeker.cy);})[Math.random()*5|0];p._hp=null;for(var i=0;i<3;i++)jpfx(p.cenx,p.ceny,'#fff');p._shift(far.x-p.cenx,far.y-p.bh-p.by);player.x=p.cenx-player.w/2;player.y=p.ceny-player.h/2;jpfx(p.cenx,p.ceny,'#fff');}
    try{FreaSound.play('pick');}catch(e){}bar(true);}
  var el=null,sig='';function bar(force){var show=gameMode==='hns'&&STATE==='play'&&!player.found&&!isPaused,s=show+JSON.stringify(T3.left)+hnsPhase;if(!force&&s===sig)return;sig=s;if(!el){el=document.createElement('div');el.id='hns-tools';el.setAttribute('data-testid','hns-tools');document.body.appendChild(el);el.addEventListener('click',function(e){var b=e.target.closest('button');if(b)use(b.dataset.k);});}
    el.className=show?'show'+(hnsPhase==='seek'?'':' wait'):'';el.innerHTML=Object.keys(T3.left).map(function(k){var d=DEF[k];return '<button data-k="'+k+'" data-testid="hns-tool-'+k+'" title="'+d[2]+'" aria-label="'+d[1]+': '+d[2]+', '+T3.left[k]+' left"'+(T3.left[k]?'':' disabled')+'><i>'+d[0]+'</i><b>'+d[1]+'</b><em>'+T3.left[k]+'</em></button>';}).join('');}
  setInterval(function(){if(el&&el.className&&(gameMode!=='hns'||STATE!=='play'))el.className='';},300);
  var _de=drawEmotes;drawEmotes=function(){var r=_de.apply(this,arguments);if(!on()||hnsPhase!=='seek'||hnsSeeker!==player){if(on()&&hnsPhase==='seek'&&!player.found){var m=propOf(player);if(m){ctx.save();ctx.font="800 13px 'Baloo 2',sans-serif";ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(20,12,50,.8)';ctx.fillStyle='#7af0ff';ctx.strokeText('YOU',m.cenx-camera.x,m.by-camera.y-8);ctx.fillText('YOU',m.cenx-camera.x,m.by-camera.y-8);ctx.restore();}}return r;}
    var now=Date.now(),best=null,bd=1e9;platforms.forEach(function(p){if(!p._hnsHider)return;var d=Math.hypot(p.cenx-player.cx,p.ceny-player.cy);if(d<bd){bd=d;best=p;}if(now<T3.glow){ctx.save();ctx.strokeStyle='#c6ff3d';ctx.lineWidth=4+Math.sin(now/90);ctx.beginPath();ctx.roundRect(p.bx-camera.x-7,p.by-camera.y-7,p.bw+14,p.bh+14,12);ctx.stroke();ctx.restore();}});
    if(best&&now<T3.point){var a=Math.atan2(best.ceny-player.cy,best.cenx-player.cx),x=player.cx-camera.x+Math.cos(a)*62,y=player.cy-camera.y+Math.sin(a)*62;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#c6ff3d';ctx.strokeStyle='#1a1040';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(-8,-13);ctx.lineTo(-2,0);ctx.lineTo(-8,13);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();}
    return r;};
  Object.keys(M.themes).forEach(function(k){delete M.themes[k];});KEYS.forEach(function(k){M.themes[k]=W3[k];M.keys.push(k);});
  return {size:size,worlds:W3,current:function(){return cur;},use:use,state:function(){return {map:cur,phase:hnsPhase,left:hnsSeekLeft,seeker:hnsSeeker&&hnsSeeker.isP,found:hnsFound,tools:T3.left,hiders:fleas.filter(function(f){return f!==hnsSeeker;}).map(function(f){var p=propOf(f);return [f.name,p&&p.deco,p&&Math.round(p.cenx),p&&Math.round(p.by+p.bh)];}),cam:[camera.x,camera.y,VZ_UI],w:[WORLD_W,WORLD_H]};}};
})();
window.FreaHns3=FreaHns3;
