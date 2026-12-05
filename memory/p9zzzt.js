/* ---------- P9zzzt: the queue opens inside the player (on the player's own backdrop); "most played" flame mark; playlist cover stacks that never cover the names ---------- */
function nqOn(){ return !!(state.npOpen&&!(state.karaoke&&state.karFull)&&npiRoot()); }
function nqQ(){ return document.getElementById('queue'); }
/* where the panel sits: phones fill the player below its top row, desktop takes the right side of the player */
function nqGeom(host){ const q=host||nqQ(), r=npiRoot(); if(!q||!r) return; const R=r.getBoundingClientRect(), T=r.querySelector('.np9-top'), tb=T?T.getBoundingClientRect().bottom:R.top+12, desk=dnpMQ.matches;
  const S=(k,v)=>q.style.setProperty(k,Math.round(v)+'px'); S('--nq-t',desk?tb+8:tb+2); S('--nq-b',innerHeight-R.bottom+(desk?18:0)); S('--nq-r',innerWidth-R.right+(desk?18:0)); S('--nq-l',R.left);
  const w=Math.min(460,Math.max(340,R.width*.36)); S('--nq-w',w);
  if(!desk) return; const b=r.querySelector('.np9-body'), m=b&&(b.querySelector(':scope > .np9-main')||b); if(!b||!m) return;
  b.style.transition='none'; const had=r.classList.contains('nq-open'); r.classList.remove('nq-open'); void b.offsetHeight;
  const B=b.getBoundingClientRect(), C=m.getBoundingClientRect(), L=R.left+28, Rt=R.right-18-w-28, s=Math.min(1,Math.max(.6,(Rt-L)/C.width));
  r.style.setProperty('--nq-x',((L+Rt)/2-(C.left+C.width/2)).toFixed(1)+'px'); r.style.setProperty('--nq-s',s.toFixed(3));
  r.style.setProperty('--nq-o',`${(C.left-B.left+C.width/2).toFixed(1)}px ${(C.top-B.top+Math.min(C.height,b.clientHeight)/2).toFixed(1)}px`);
  if(had) r.classList.add('nq-open'); void b.offsetHeight; b.style.transition=''; }
const _rq9zzzt=renderQueue; renderQueue=function(){ const q=nqQ(), on=!!(state.queueOpen&&nqOn()); if(q) q.classList.toggle('nq',on);
  const res=_rq9zzzt.apply(this,arguments); if(!on) return res;
  try{ const r=npiRoot(); nqGeom(); if(r&&!r.classList.contains('nq-open')){ void r.offsetHeight; r.classList.add('nq-open'); }
    const pn=q.querySelector('.queue-panel.drawer-in'), l=pn&&pn.querySelector('[data-reorder="queue"]'), cs=curSong(), row=l&&cs&&l.querySelector(`[data-rid="${CSS.escape(cs.id)}"]`); if(row) l.scrollTop=Math.max(0,row.offsetTop-l.offsetTop-8); }catch(e){ console.warn('nq',e); } return res; };
const _cq9zzzt=closeQueue; closeQueue=function(){ const r=npiRoot(), q=nqQ(); if(r) r.classList.remove('nq-open'); const res=_cq9zzzt.apply(this,arguments);
  if(q&&q.classList.contains('nq')) setTimeout(()=>{ if(!state.queueOpen) q.classList.remove('nq'); },330); return res; };
const _rnp9zzzt=renderNP; renderNP=function(){ const res=_rnp9zzzt.apply(this,arguments); try{ const q=nqQ(); if(state.queueOpen&&q&&q.classList.contains('nq')){ const r=npiRoot(); if(r){ r.classList.add('nq-open'); nqGeom(); } } }catch(e){} return res; };
const _cnp9zzzt=closeNP; closeNP=function(){ const q=nqQ(); if(state.queueOpen&&q&&q.classList.contains('nq')) closeQueue(); return _cnp9zzzt.apply(this,arguments); };
window.addEventListener('resize',()=>{ const q=nqQ(); if(!state.queueOpen||!q||!q.classList.contains('nq')) return; clearTimeout(window._nqRz); window._nqRz=setTimeout(nqGeom,90); },{passive:true});

/* most played: a small flame mark next to the title instead of a pill squeezed between the buttons */
const MP_RX=/<span title="Most played" data-testid="most-played-badge-[^"]*" class="[^"]*"><i data-lucide="flame"[^>]*><\/i><\/span>/;
function mpMark(id){ return `<span class="mp-mark" title="Your most played" aria-label="Your most played" data-testid="most-played-badge-${esc(id)}"><i data-lucide="flame"></i></span>`; }
const _sc9zzzt=songCard; songCard=function(s){ let h=_sc9zzzt.apply(this,arguments); if(!MP_RX.test(h)) return h; h=h.replace(MP_RX,'');
  return h.replace(/<div class="mt-2\.5 min-w-0">(<p class="clamp-1 text-sm font-semibold[^"]*">[\s\S]*?<\/p>)/,(m,p)=>`<div class="mt-2.5 min-w-0"><div class="mp-ttl">${p}${mpMark(s.id)}</div>`); };
const _sr9zzzt=songRow; songRow=function(s){ let h=_sr9zzzt.apply(this,arguments); if(!MP_RX.test(h)) return h; h=h.replace(MP_RX,'');
  return h.replace(/(<div class="flex items-center gap-2"><p class="clamp-1 text-sm font-semibold[^"]*">[\s\S]*?<\/p>)/,(m,p)=>p+mpMark(s.id)); };
