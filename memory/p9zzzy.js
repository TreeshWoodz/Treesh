/* ---------- P9zzzy: short numbers (1.2K, 3.4M, 1B) with tap-to-see-all on Starlites + desktop mouse wheel scrolls sideways rows ---------- */
fmtNum=function(n){ n=Math.round(+n||0); const a=Math.abs(n), sg=n<0?'-':''; if(a<1000) return ''+n;
  const U=[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']]; for(const [v,s] of U){ if(a>=v){ const x=a/v; const t=x>=100?Math.floor(x):Math.floor(x*10)/10; return sg+String(t).replace(/\.0$/,'')+s; } } return ''+n; };
const fullNum=n=>Math.round(+n||0).toLocaleString();
const _usd9zzzy=updateStarDisplays; updateStarDisplays=function(){ const r=_usd9zzzy.apply(this,arguments); try{ stCountDeco(); }catch(e){} return r; };
function stCountDeco(root){ const v=Math.round((state.stars&&state.stars.points)||0); (root||document).querySelectorAll('[data-star-count]').forEach(el=>{
  const own=el.hasAttribute('data-star-raw')?+el.getAttribute('data-star-raw'):v; const big=Math.abs(own)>=1000;
  el.classList.toggle('stc-tap',big); if(big){ el.setAttribute('role','button'); el.setAttribute('tabindex','0'); el.setAttribute('aria-label',fullNum(own)+' Starlites. Tap to switch'); el.title=fullNum(own); } else { el.removeAttribute('role'); el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); el.removeAttribute('title'); }
  el.textContent=el.classList.contains('is-full')&&big?fullNum(own):fmtNum(own); }); }
function stCountToggle(el){ const v=el.hasAttribute('data-star-raw')?+el.getAttribute('data-star-raw'):Math.round((state.stars&&state.stars.points)||0); if(Math.abs(v)<1000) return false;
  const full=!el.classList.contains('is-full'); el.classList.toggle('is-full',full); el.textContent=full?fullNum(v):fmtNum(v); el.classList.remove('stc-pop'); void el.offsetWidth; el.classList.add('stc-pop'); return true; }
document.addEventListener('click',e=>{ const el=e.target&&e.target.closest&&e.target.closest('[data-star-count]'); if(!el||!stCountToggle(el)) return; e.preventDefault(); e.stopPropagation(); },true);
document.addEventListener('keydown',e=>{ if(e.key!=='Enter'&&e.key!==' ') return; const el=e.target&&e.target.closest&&e.target.closest('[data-star-count].stc-tap'); if(el&&stCountToggle(el)){ e.preventDefault(); e.stopPropagation(); } },true);
new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes){ if(n.nodeType===1&&(n.matches('[data-star-count]')||n.querySelector('[data-star-count]'))){ clearTimeout(stCountDeco._t); stCountDeco._t=setTimeout(()=>stCountDeco(),30); return; } } }).observe(document.documentElement,{childList:true,subtree:true});

/* desktop: a normal mouse wheel scrolls sideways rows (chips, tabs, carousels) in pages and modals, then hands back to the page at the ends */
const hsX=el=>{ const cs=getComputedStyle(el); return /(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1; };
const hsY=(el,dy)=>{ const cs=getComputedStyle(el); if(!/(auto|scroll)/.test(cs.overflowY)||el.scrollHeight<=el.clientHeight+(hsX(el)?10:1)) return false; return dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0; };
let _hsLock=0;
document.addEventListener('wheel',e=>{ if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey) return; const dx=e.deltaX, dy=e.deltaY; if(!dy||Math.abs(dy)<=Math.abs(dx)) return;
  for(let el=e.target instanceof Element?e.target:null; el&&el!==document.body&&el!==document.documentElement; el=el.parentElement){
    if(hsY(el,dy)) return;
    if(!hsX(el)) continue; const max=el.scrollWidth-el.clientWidth; if(!((dy>0&&el.scrollLeft<max-1)||(dy<0&&el.scrollLeft>0))) continue;
    e.preventDefault(); const k=e.deltaMode===1?32:e.deltaMode===2?el.clientWidth:1;
    if(/mandatory/.test(getComputedStyle(el).scrollSnapType||'')){ const now=Date.now(); if(now<_hsLock) return; _hsLock=now+320; el.scrollBy({left:Math.sign(dy)*Math.max(el.clientWidth*.8,120),behavior:'smooth'}); }
    else el.scrollLeft+=dy*k; return; }
},{passive:false});

/* Bar notifications: every alert slides out of the top bar (or the bottom bar when chosen in Settings); the bar grows to reveal it */
const nnrMQ=matchMedia('(max-width:1023px)');
const NB={ top:{q:()=>document.querySelector('header .topbar-surface'),cur:null,T:0,U:0}, bottom:{q:()=>{ const n=document.getElementById('mobile-nav'); return n&&getComputedStyle(n).display!=='none'?n:null; },cur:null,T:0,U:0} };
let _nbSticky=null;
function nbFree(el){ if(!el) return false; const r=el.getBoundingClientRect(); if(r.width<40||r.height<20||r.bottom<0||r.top>innerHeight) return false; const y=el.id==='mobile-nav'?r.bottom-Math.min(22,r.height/2):r.top+Math.min(22,r.height/2); const hit=document.elementFromPoint(r.left+r.width/2,y); return !!hit&&el.contains(hit); }
function nbSide(){ const pref=state.notifInBottom&&NB.bottom.q()?'bottom':'top'; if(nbFree(NB[pref].q())) return pref; const alt=pref==='top'?'bottom':'top'; return nbFree(NB[alt].q())?alt:null; }
function nbEnsure(side){ const h=NB[side].q(); if(!h) return null; h.classList.add('nnr-host'); if(side==='bottom') h.classList.add('nnr-bottom'); let row=h.querySelector(':scope > .nnr');
  if(!row){ if(!h.querySelector(':scope > .nnr-veil')) h.insertAdjacentHTML('afterbegin','<span class="nnr-veil" aria-hidden="true"></span>'); row=document.createElement('div'); row.className='nnr'; row.id=side==='top'?'nav-notif-row':'nav-notif-row-bottom'; row.setAttribute('aria-live','polite'); row.dataset.testid=row.id; h.appendChild(row); }
  return row; }
function nnrCard(msg,sub,opts){ const ic=opts.star?'<span class="nnr-ic is-star"><i data-lucide="sparkles"></i></span>':'<span class="nnr-ic"><i data-lucide="bell"></i></span>';
  return `<div class="nnr-card" data-testid="nav-notif-card">${ic}<div class="min-w-0 flex-1"><div class="nnr-t clamp-1">${esc(msg)}</div>${sub?`<div class="nnr-s clamp-2">${esc(sub)}</div>`:''}</div><button type="button" data-act="nav-notif-close" aria-label="Dismiss" class="nnr-x press" data-testid="nav-notif-close"><i data-lucide="x"></i></button></div>`; }
function nbPin(side,h){ if(h.dataset.nnrPin) return; const r=h.getBoundingClientRect(); h.dataset.nnrPin=String(Math.round(r.height)); if(!(side==='bottom'&&document.documentElement.classList.contains('mdk'))) h.style.setProperty('border-radius',Math.round(r.height/2)+'px','important');
  if(side==='top'){ const hd=h.closest('header'); if(hd) hd.style.height=hd.getBoundingClientRect().height+'px'; } else document.documentElement.classList.add('nnb-anim'); }
function nbUnpin(side){ const h=NB[side].q(); if(!h||!h.dataset.nnrPin) return; h.style.removeProperty('border-radius'); h.style.removeProperty('--nnr-h'); delete h.dataset.nnrPin;
  if(side==='top'){ const hd=h.closest('header'); if(hd) hd.style.height=''; } else { try{ syncNavHeight(); }catch(e){} setTimeout(()=>{ if(!NB.bottom.cur) document.documentElement.classList.remove('nnb-anim'); },520); } }
function nbFill(side,h,row){ row.innerHTML=NB[side].cur.html; icons(); const rh=row.offsetHeight; h.style.setProperty('--nnr-h',rh+'px');
  if(side==='bottom') document.documentElement.style.setProperty('--nav-h',(+h.dataset.nnrPin+rh+8)+'px'); }
function nbOpen(side,animate){ const B=NB[side], h=B.q(); if(!h||!B.cur) return; clearTimeout(B.U); nbPin(side,h); const row=nbEnsure(side); nbFill(side,h,row);
  if(!animate){ h.classList.add('nnr-noanim','nnr-open'); requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.remove('nnr-noanim'))); return; }
  void h.offsetHeight; requestAnimationFrame(()=>h.classList.add('nnr-open')); }
function nbClose(side){ const B=NB[side]; B.cur=null; clearTimeout(B.T); const h=B.q(); if(!h||!h.classList.contains('nnr-open')){ nbUnpin(side); return; }
  const card=h.querySelector(':scope > .nnr > .nnr-card'); if(card&&!card.classList.contains('is-leave')&&!document.documentElement.classList.contains('perf-mode')){ card.classList.remove('is-swap'); card.classList.add('is-leave'); clearTimeout(B.L); B.L=setTimeout(()=>{ if(!B.cur) nbCollapse(side,h); },230); return; }
  nbCollapse(side,h); }
function nbCollapse(side,h){ const B=NB[side]; h.classList.remove('nnr-open');
  if(side==='bottom'&&h.dataset.nnrPin) document.documentElement.style.setProperty('--nav-h',h.dataset.nnrPin+'px');
  B.U=setTimeout(()=>{ if(B.cur) return; const row=h.querySelector(':scope > .nnr'); if(row) row.innerHTML=''; nbUnpin(side); },500); }
function nbShow(side,html,ms,key){ const B=NB[side], h=B.q(); if(!h) return false; const other=NB[side==='top'?'bottom':'top']; if(other.cur) nbClose(side==='top'?'bottom':'top');
  const again=!!B.cur&&h.classList.contains('nnr-open'); B.cur={html,key};
  clearTimeout(B.L); if(again&&!h.querySelector(':scope > .nnr > .is-leave')){ const row=nbEnsure(side); nbFill(side,h,row); const c=row.firstElementChild; if(c) c.classList.add('is-swap'); } else nbOpen(side,true);
  clearTimeout(B.T); if(ms) B.T=setTimeout(()=>nbDone(side),ms); return true; }
function nbDone(side){ if(_nbSticky){ const s=nbSide()||side; if(s!==side) nbClose(side); nbShow(s,_nbSticky.html,0,_nbSticky.key); } else nbClose(side); }
const _nn9zzzy=navNotify; navNotify=function(msg,sub,opts){ opts=opts||{}; const sp=document.getElementById('app-splash'); if(sp){ window.__nbQ=[msg,sub,opts]; return true; } const side=nbSide(); if(!side) return false;
  if(side==='top'&&!nnrMQ.matches&&!_nbSticky){ const z=document.getElementById('nav-notif'); if(z&&z.getBoundingClientRect().width>=280) return _nn9zzzy.apply(this,arguments); }
  return nbShow(side,nnrCard(msg,sub,opts),4200,'toast'); };
const _cnn9zzzy=clearNavNotify; clearNavNotify=function(){ ['top','bottom'].forEach(s=>{ if(NB[s].cur&&NB[s].cur.key==='toast') nbDone(s); }); return _cnn9zzzy.apply(this,arguments); };
function nbSticky(key,html){ _nbSticky={key,html}; const side=nbSide(); if(!side){ _nbSticky=null; return false; } ['top','bottom'].forEach(s=>{ if(s!==side&&NB[s].cur) nbClose(s); }); return nbShow(side,html,0,key); }
function nbUnsticky(key){ if(!_nbSticky||_nbSticky.key!==key) return false; _nbSticky=null; ['top','bottom'].forEach(s=>{ if(NB[s].cur&&NB[s].cur.key===key) nbClose(s); }); return true; }
const _rsh9zzzy=renderShell; renderShell=function(){ const r=_rsh9zzzy.apply(this,arguments); try{ ['top','bottom'].forEach(s=>{ if(NB[s].cur) nbOpen(s,false); }); }catch(e){} return r; };
const _vs9zzzy=verShow; verShow=function(){ const j=_ver.next; if(!j) return; let later=''; try{ later=sessionStorage.getItem('treesh_ver_later')||''; }catch(e){} if(later===j.v) return;
  if(_nbSticky&&_nbSticky.key==='ver'&&_nbSticky.v===j.v) return;
  const html=`<div class="nnr-card nnr-upd" id="vb-root" data-v="${esc(j.v)}" data-testid="update-banner" role="status"><span class="nnr-ic nnr-logo"><img src="icons/icon-192.png" alt="" width="34" height="34" decoding="async" data-testid="update-banner-logo"></span><div class="min-w-0 flex-1"><div class="nnr-t clamp-2" data-testid="update-banner-title">A new version of Treesh is ready</div>${j.notes?`<div class="nnr-s clamp-1" data-testid="update-banner-notes">${esc(String(j.notes).slice(0,140))}</div>`:''}</div><button type="button" data-act="vb-refresh" class="nnr-go press" data-testid="update-banner-refresh"><i data-lucide="refresh-cw"></i>Refresh</button><button type="button" data-act="vb-later" class="nnr-x press" aria-label="Later" title="Later" data-testid="update-banner-dismiss"><i data-lucide="x"></i></button></div>`;
  const old=document.querySelector('body > #vb-root'); if(old) old.remove();
  if(nbSticky('ver',html)){ _nbSticky.v=j.v; return; }
  return _vs9zzzy.apply(this,arguments); };
const _vl9zzzy=verLater; verLater=function(){ if(_nbSticky&&_nbSticky.key==='ver'){ try{ sessionStorage.setItem('treesh_ver_later',(_ver.next&&_ver.next.v)||''); }catch(e){} nbUnsticky('ver'); return; } return _vl9zzzy.apply(this,arguments); };
nnrMQ.addEventListener&&nnrMQ.addEventListener('change',()=>{ ['top','bottom'].forEach(s=>{ if(NB[s].cur&&NB[s].cur.key==='toast') nbClose(s); }); });
