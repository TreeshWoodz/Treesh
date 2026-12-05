/* ---------- P9zzzs: the player grows out of the mini player and folds back into it (phones), the app behind dims and returns smoothly ---------- */
const NPA={open:0,close:0,t:0,sh:0,geo:null};
const NPM_IN=.6, NPM_OUT=.48, NPM_EASE='cubic-bezier(.32,.72,0,1)';
/* ms left in the current open/close motion (<=0 when idle) */
function npmLeft(){ const n=performance.now(); return state.npOpen?NPA.open+NPM_IN*1000+180-n:NPA.close+NPM_OUT*1000+360-n; }
/* nothing re-lays out the whole app while the player is moving: page lock, overlay checks and the cover check wait until it lands */
const _ssl9zzzs=syncScrollLock; syncScrollLock=function(){ const a=arguments, self=this, left=npmLeft();
  if(!dnpMQ.matches&&left>0){ clearTimeout(NPA.t); NPA.t=setTimeout(()=>{ NPA.t=0; syncScrollLock.apply(self,a); },left+20); return; }
  clearTimeout(NPA.t); NPA.t=0; return _ssl9zzzs.apply(this,arguments); };
const _sht9zzzs=shTick; shTick=function(){ const left=npmLeft(); if(left>0){ _shRaf=0; clearTimeout(NPA.sh); NPA.sh=setTimeout(shSoon,left+30); return; } return _sht9zzzs.apply(this,arguments); };
const _cvc9zzzs=cvCover; cvCover=function(){ return npmLeft()>0?null:_cvc9zzzs.apply(this,arguments); };
function npmReduced(){ const de=document.documentElement; return de.classList.contains('a11y-reduce-motion')||de.classList.contains('perf-mode')||matchMedia('(prefers-reduced-motion: reduce)').matches; }
function npmMini(){ const m=document.querySelector('#mini [data-mini-root]'); if(!m||!m.offsetHeight) return null; const card=m.querySelector('.gl-mini')||m, cov=m.querySelector('[data-act="mini-open"] > div:first-child');
  const cr=card.getBoundingClientRect(); if(cr.bottom<=0||cr.top>=innerHeight||!cr.width) return null; return {card:cr,cov:cov?cov.getBoundingClientRect():null,vw:innerWidth}; }
function npmScrim(){ let s=document.getElementById('npm-scrim'); if(!s){ s=document.createElement('div'); s.id='npm-scrim'; s.setAttribute('aria-hidden','true'); s.setAttribute('data-testid','np-scrim'); document.body.appendChild(s); } return s; }
function npmScrimOff(){ const s=document.getElementById('npm-scrim'); if(s){ s.classList.remove('on'); s.style.transition='none'; s.style.opacity='0'; } }
/* the cover stays put; everything else in the player fades as one */
function npmParts(r){ const st=r.querySelector('.np9-stage'), art=st&&st.querySelector(':scope > .np9-art'), sh=r.querySelector(':scope > .np9-shell'), fade=[];
  const walk=el=>{ for(const c of el.children){ if(c===st||c.tagName==='STYLE') continue; if(st&&c.contains(st)) walk(c); else fade.push(c); } };
  if(sh) walk(sh); for(const c of r.children) if(c!==sh&&!c.classList.contains('np9-bg')) fade.push(c);
  return {st,art,bg:[...r.querySelectorAll(':scope > .np9-bg')],fade}; }
function npmMeasure(r,P){ return P.st&&P.art?{R:r.getBoundingClientRect(),S:P.st.getBoundingClientRect(),A:P.art.getBoundingClientRect()}:null; }
/* where the panel sits when it is folded into the mini player (or just below the screen when there is no mini player) */
function npmGeo(mini,vh){ const c=mini&&mini.card; if(!c) return {s:1,tx:0,ty:vh||innerHeight,rad:26,bare:true}; const s=c.width/mini.vw; return {s,tx:c.left,ty:c.top,rad:Math.round(22/s)}; }
function npmRootT(g){ return `translate3d(${g.tx.toFixed(1)}px,${g.ty.toFixed(1)}px,0) scale(${g.s.toFixed(4)})`; }
/* the stage transform (inside the moving panel) that puts the big cover exactly on the mini cover */
function npmArtT(P,M,cov,g){ const {R,S,A}=M; P.st.style.transformOrigin=`${(A.left-S.left).toFixed(1)}px ${(A.top-S.top).toFixed(1)}px`;
  const lx=(cov.left-g.tx)/g.s, ly=(cov.top-g.ty)/g.s; return `translate3d(${(lx-(A.left-R.left)).toFixed(1)}px,${(ly-(A.top-R.top)).toFixed(1)}px,0) scale(${(cov.width/g.s/A.width).toFixed(4)})`; }
const npmSet=(el,css)=>{ if(el) Object.assign(el.style,css); };
function npmOpen(r,mini){ const phone=!dnpMQ.matches, P=npmParts(r), set=npmSet;
  r.classList.add('npm'); if(phone){ r.classList.add('npm-ph'); r.classList.remove('np-entering'); }
  const M=npmMeasure(r,P), flip=!!(M&&mini&&mini.cov);
  if(!phone){ if(flip) set(P.st,{transition:'none',transform:npmArtT(P,M,mini.cov,{s:1,tx:0,ty:0})}); else set(P.st,{transition:'none',opacity:'0',transform:'translate3d(0,24px,0) scale(.94)'});
    void r.offsetHeight; requestAnimationFrame(()=>{ set(P.st,{transition:`transform .7s ${NPM_EASE}, opacity .4s ease`,transform:'',opacity:''}); setTimeout(()=>npmClean(r,[P.st]),820); }); return; }
  const g=npmGeo(mini), D=NPM_IN, artT=flip?npmArtT(P,M,mini.cov,g):null, sc=npmScrim();
  set(r,{transition:'none',transformOrigin:'0 0',transform:npmRootT(g),borderRadius:g.rad+'px',backgroundColor:g.bare?'':'transparent'});
  if(flip) set(P.st,{transition:'none',transform:artT}); else set(P.st,{transition:'none',opacity:'0',transform:'translate3d(0,24px,0) scale(.94)'});
  if(!g.bare) P.bg.forEach(el=>set(el,{transition:'none',opacity:'0'}));
  P.fade.forEach(el=>set(el,{transition:'none',opacity:'0',transform:'translate3d(0,18px,0)'}));
  sc.classList.add('on'); set(sc,{transition:'none',opacity:'0'});
  void r.offsetHeight;
  requestAnimationFrame(()=>{
    set(r,{transition:`transform ${D}s ${NPM_EASE}, border-radius ${D}s ${NPM_EASE}`,transform:'',borderRadius:''});
    set(P.st,{transition:`transform ${D}s ${NPM_EASE}, opacity .35s ease`,transform:'',opacity:''});
    P.bg.forEach(el=>set(el,{transition:'opacity .26s ease',opacity:''}));
    P.fade.forEach(el=>{ const dl=el.classList.contains('np9-top')?.08:.14; set(el,{transition:`opacity .4s ease ${dl}s, transform .55s ${NPM_EASE} ${dl}s`,opacity:'',transform:''}); });
    set(sc,{transition:`opacity ${D*.8}s ease`,opacity:'1'});
    setTimeout(()=>npmClean(r,[P.st,...P.bg,...P.fade]),D*1000+120); }); }
function npmClean(r,els){ if(!r||!state.npOpen||!r.isConnected||r.classList.contains('npm-out')) return; npmScrimOff();
  r.classList.remove('npm','npm-ph','np-anim'); ['transition','borderRadius','transform','transformOrigin','backgroundColor'].forEach(k=>r.style[k]='');
  els.forEach(el=>{ if(!el) return; el.style.transition=''; el.style.transformOrigin=''; }); if(!dnpMQ.matches) document.documentElement.classList.add('np-cover'); }
function npmClose(r,mini,M0,hidden,vh,swipe){ const P=npmParts(r), g=npmGeo(mini,vh), D=NPM_OUT, set=npmSet, E=swipe?NPM_EASE:'cubic-bezier(.4,0,.1,1)';
  r.classList.add('npm','npm-ph','np-anim','npm-out'); r.classList.remove('np-entering','np-leaving');
  const M=M0||npmMeasure(r,P), flip=!!(M&&mini&&mini.cov), artT=flip?npmArtT(P,M,mini.cov,g):null, sc=npmScrim();
  set(r,{transformOrigin:'0 0',backgroundColor:g.bare?'':'transparent'});
  if(!sc.classList.contains('on')){ sc.classList.add('on'); set(sc,{transition:'none',opacity:'1'}); }
  document.documentElement.classList.remove('np-cover');
  const go=()=>{
    set(r,{transition:`transform ${D}s ${E}, border-radius ${D}s ${E}`,transform:npmRootT(g),borderRadius:g.rad+'px'});
    if(flip) set(P.st,{transition:`transform ${D}s ${E}`,transform:artT}); else set(P.st,{transition:`opacity .22s ease, transform ${D}s ease`,opacity:'0',transform:'scale(.92)'});
    P.fade.forEach(el=>set(el,{transition:'opacity .16s ease, transform .3s ease',opacity:'0',transform:'translate3d(0,14px,0)'}));
    if(!g.bare) P.bg.forEach(el=>set(el,{transition:`opacity ${(D*.44).toFixed(2)}s ease ${(D*(swipe?.42:.5)).toFixed(2)}s`,opacity:'0'}));
    set(sc,{transition:`opacity ${D}s cubic-bezier(.4,0,.2,1)`,opacity:'0'});
    setTimeout(()=>{ if(state.npOpen) return; npmScrimOff(); if(r.isConnected) document.getElementById('np').innerHTML=''; },D*1000+60); };
  /* the app behind is drawn first while the player still covers it; the motion starts once frames are back to normal (no jump on the first frames) */
  if(!hidden){ requestAnimationFrame(go); return; }
  let n=0, last=0, t0=0; const wait=t=>{ n++; const dt=last?t-last:99; last=t; if(!t0) t0=t; if(n>=3&&(dt<24||t-t0>90)) go(); else requestAnimationFrame(wait); }; requestAnimationFrame(wait); }
/* a close tap: read the layout before the app behind comes back (that read is free now, costly a moment later) */
function npmStash(){ const r=document.querySelector('#np [data-np-root]'), de=document.documentElement; if(!r||dnpMQ.matches||!state.npOpen) return;
  NPA.geo={t:performance.now(),r,mini:npmMini(),M:npmMeasure(r,npmParts(r)),vh:innerHeight,hid:de.classList.contains('cv-hide')||de.classList.contains('np-cover')}; }
window.addEventListener('click',e=>{ const t=e.target; if(t&&t.closest&&t.closest('#np [data-act="np-close"]')) npmStash(); },true);
const _rnp9zzzs=renderNP; renderNP=function(){ const old=document.querySelector('#np [data-np-root].npm-out');
  if(old){ if(!state.npOpen) return; document.getElementById('np').innerHTML=''; }
  const opening=state.npOpen&&!document.querySelector('#np [data-np-root]'), mini=opening?npmMini():null; if(opening) NPA.open=performance.now();
  const res=_rnp9zzzs.apply(this,arguments);
  if(opening){ const r=document.querySelector('#np [data-np-root]'); if(r&&!npmReduced()&&r.matches('.np9')){ if(!dnpMQ.matches) r.classList.add('np-anim'); try{ npmOpen(r,mini); }catch(e){ console.warn('npm',e); npmClean(r,[]); } } }
  return res; };
const _cnp9zzzs=closeNP; closeNP=function(){ const r=document.querySelector('#np [data-np-root]'), wasOpen=state.npOpen, de=document.documentElement;
  const anim=!!(wasOpen&&!dnpMQ.matches&&r&&!r.classList.contains('npm-out')&&!npmReduced()&&r.matches('.np9'));
  const sw=!!NPA.swipe; NPA.swipe=0; const G=(anim&&NPA.geo&&NPA.geo.r===r&&performance.now()-NPA.geo.t<500)?NPA.geo:null; NPA.geo=null;
  const hidden=!!(G?G.hid:(de.classList.contains('cv-hide')||de.classList.contains('np-cover'))), mini=anim?(G?G.mini:npmMini()):null;
  if(wasOpen) NPA.close=performance.now(); window.__npOutMs=anim?1500:0;
  let res; try{ res=_cnp9zzzs.apply(this,arguments); } finally{ window.__npOutMs=0; }
  if(anim&&state.npOpen) npmDrag(-1);
  if(anim&&!state.npOpen&&r.isConnected){ try{ npmClose(r,mini,G&&G.M,hidden,G&&G.vh,sw); }catch(e){ console.warn('npm',e); de.classList.remove('np-cover'); } } else if(!state.npOpen) de.classList.remove('np-cover');
  return res; };
/* dragging the player down: the app behind comes back and brightens as the player follows the finger */
function npmDrag(d){ if(dnpMQ.matches||npmReduced()) return; const sc=npmScrim();
  if(d<0){ sc.style.transition='opacity .38s ease'; sc.style.opacity='1'; setTimeout(()=>{ const r=document.querySelector('#np [data-np-root]'); if(state.npOpen&&r&&!r.style.transform&&!r.classList.contains('npm')){ npmScrimOff(); document.documentElement.classList.add('np-cover'); } },420); return; }
  if(!sc.classList.contains('on')){ sc.classList.add('on'); }
  sc.style.transition='none'; sc.style.opacity=Math.max(0,1-d/(innerHeight*.85)).toFixed(3); }
/* a flick down hands the motion straight to the fold into the mini player */
function npmSwipeClose(r){ if(dnpMQ.matches||npmReduced()||!r||!r.matches('.np9')) return false; r.style.willChange=''; NPA.swipe=1; closeNP(); NPA.swipe=0; return true; }
let _npmTy=null; document.addEventListener('touchstart',e=>{ _npmTy=document.documentElement.classList.contains('np-cover')&&e.touches[0]?e.touches[0].clientY:null; },{capture:true,passive:true});
document.addEventListener('touchmove',e=>{ if(_npmTy==null||!e.touches[0]) return; if(e.touches[0].clientY-_npmTy>4){ document.documentElement.classList.remove('np-cover'); _npmTy=null; } },{capture:true,passive:true});
