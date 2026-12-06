/* App entrance after the boot splash: whatever is on screen first (home, any page, the player, a modal, a lock) glides in as the splash melts away */
const AE_EASE='cubic-bezier(.16,1,.3,1)';
const AE_OVERLAYS=['np','queue','profile','searchlay','modal','modal2','ls','instrum-fs','game-frame','lock'];
let _aeLite=false, _aeT=true;
function aeShown(el){ if(!el) return false; const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0) return false; const r=el.getBoundingClientRect(); return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight; }
function aeIn(el,o){
  if(!el||!el.animate||!aeShown(el)) return null;
  const cs=getComputedStyle(el), from={opacity:0}, to={opacity:cs.opacity};
  if(_aeT&&(o.x||o.y)){ from.translate=(o.x||'0px')+' '+(o.y||'0px'); to.translate=cs.translate==='none'?'0px 0px':cs.translate; }
  if(_aeT&&o.s){ from.scale=String(o.s); to.scale=cs.scale==='none'?'1':cs.scale; }
  if(o.blur&&!_aeLite&&cs.filter==='none'){ from.filter='blur('+o.blur+'px)'; to.filter='blur(0px)'; }
  try{ return el.animate([from,to],{duration:Math.round((o.d||850)*(_aeLite?.7:1)),delay:Math.round((o.t||0)*(_aeLite?.6:1)),easing:AE_EASE,fill:'backwards'}); }catch(e){ return null; }
}
function aeViewItems(){
  const v=document.getElementById('view'); if(!v) return [];
  const page=v.querySelector(':scope > .mk-page'); const pool=[...(page?page.children:v.children)];
  const ok=e=>{ const p=getComputedStyle(e).position; return p!=='absolute'&&p!=='fixed'&&aeShown(e); };
  let items=pool.filter(ok);
  for(let n=0;n<2&&items.length===1&&items[0].children.length>1;n++) items=[...items[0].children].filter(ok);
  return items.slice(0,7);
}
function appEnter(swap){
  const de=document.documentElement;
  const reduce=de.classList.contains('a11y-reduce-motion')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  _aeLite=reduce||de.classList.contains('perf-mode'); _aeT=!reduce&&!!(window.CSS&&CSS.supports&&CSS.supports('translate','0px 1px'));
  de.classList.add('ae-run'); setTimeout(()=>de.classList.remove('ae-run'),1600);
  if(!swap) ['bg-layer','mk-pbg','gl-orbs','stars'].forEach(id=>aeIn(document.getElementById(id),{s:1.06,d:1500}));
  const app=document.getElementById('app');
  aeIn(app&&app.querySelector(':scope > aside'),{x:'-26px',t:swap?0:90,d:850});
  aeIn(app&&app.querySelector('header'),{y:'-16px',t:swap?0:130,d:820});
  aeViewItems().forEach((el,i)=>aeIn(el,{y:'30px',s:.985,blur:7,t:(swap?40:190)+i*70,d:950}));
  aeIn(document.getElementById('mobile-nav'),{y:'110%',t:swap?60:250,d:820});
  const mini=document.getElementById('mini'); aeIn(mini&&mini.firstElementChild,{y:'40px',t:swap?90:300,d:850});
  AE_OVERLAYS.forEach(id=>{ const c=document.getElementById(id); const w=c&&c.firstElementChild; if(!w||!aeShown(w)) return;
    const r=w.getBoundingClientRect(), full=r.width>=innerWidth-2&&r.height>=innerHeight-2;
    const panel=full&&[...w.children].find(k=>{ const kr=k.getBoundingClientRect(); return aeShown(k)&&kr.width<innerWidth-24&&kr.height>80&&getComputedStyle(k).position!=='fixed'; });
    if(panel){ aeIn(w,{t:40,d:700}); aeIn(panel,{y:'34px',s:.96,t:110,d:950}); }
    else aeIn(w,{y:full?'18px':'30px',s:full?.985:.96,t:70,d:950});
  });
}
hideSplash=function(){
  const s=document.getElementById('app-splash'); if(!s||s._hiding) return; s._hiding=true;
  const wait=Math.max(0,500-(Date.now()-__splashStart));
  const go=()=>{ s.classList.add('splash-hide'); window.__aeRan=true; requestAnimationFrame(()=>requestAnimationFrame(()=>{ try{ appEnter(false); }catch(e){} })); setTimeout(()=>{ try{ s.remove(); }catch(e){} const q=window.__nbQ; window.__nbQ=null; if(q) setTimeout(()=>{ try{ if(!navNotify(q[0],q[1],q[2])) toast(q[0],q[1],q[2]); }catch(e){} },260); },620); };
  setTimeout(()=>{ if(window.__splashDone) window.__splashDone(go); else go(); },wait);
};
const _init9zzzx=init;
init=function(){ const late=!!window.__aeRan; const r=_init9zzzx.apply(this,arguments); if(late) requestAnimationFrame(()=>{ try{ appEnter(true); }catch(e){} }); return r; };
