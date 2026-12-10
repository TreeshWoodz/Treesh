/* ---------- P9zzzsu: popup + profile bug sweep (mobile surfaces keep the top bar and bottom nav) ---------- */
const FX_MQ=matchMedia('(max-width:639px)');
function fxBounds(){ const H=document.documentElement, hd=document.querySelector('#app .gl-main > header, #app header'), nv=document.getElementById('mobile-nav'), vis=el=>el&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
  const hr=vis(hd)?hd.getBoundingClientRect():null, nr=vis(nv)?nv.getBoundingClientRect():null, t=hr&&hr.bottom>0&&hr.bottom<innerHeight*.45?Math.round(hr.bottom):0, b=nr&&nr.top>innerHeight*.6&&nr.top<innerHeight?Math.round(innerHeight-nr.top):0;
  if(H._fxT===t+'/'+b) return; H._fxT=t+'/'+b; H.style.setProperty('--fx-t',t+'px'); H.style.setProperty('--fx-b',b+'px'); }
(function(){ let iv=0; const on=()=>!!document.querySelector('#pfe:not(.is-out), #nt-root .nt-panel, #sp-ed');
  const tick=()=>{ if(!FX_MQ.matches||!on()){ clearInterval(iv); iv=0; return; } fxBounds(); };
  new MutationObserver(()=>{ if(FX_MQ.matches&&on()){ fxBounds(); if(!iv) iv=setInterval(tick,400); } }).observe(document.body,{childList:true,subtree:false,attributes:true,attributeFilter:['class']});
  addEventListener('resize',()=>{ if(on()) fxBounds(); },{passive:true}); })();
MSH_NAMES['user-profile-menu-modal']=['More options','ellipsis']; MSH_NAMES['profile-options-modal']=['Profile options','user-round'];
/* a menu sheet already has a back arrow, so plain "Close"/"Cancel" rows go */
{ const _dd=mshDedupe; mshDedupe=function(p,t){ _dd.apply(this,arguments); const menu=p.querySelectorAll('button').length>3&&!p.querySelector('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea');
  p.querySelectorAll('button').forEach(b=>{ if(b.closest('.msh-top')||b.classList.contains('msh-hide')) return; const tx=b.textContent.trim().toLowerCase(); if(tx==='close'||(tx==='cancel'&&menu&&/close|cancel|-x$/.test(b.dataset.act||''))) b.classList.add('msh-hide'); }); }; }
/* profile top-bar menu becomes a sheet on phones */
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('#pfb [data-act="pfb-menu"]'); if(!t||!FX_MQ.matches) return; const menu=document.querySelector('#pfb .pfb-menu'); if(!menu) return; document.getElementById('pfb').classList.remove('menu-open');
  e.preventDefault(); e.stopImmediatePropagation(); const items=[...menu.querySelectorAll('button')].map((b,i)=>{ b.dataset.pfbmI=i; return `<button type="button" data-pfbm="${i}" data-testid="profile-options-${(b.dataset.testid||'item-'+i).replace(/^pfb-/,'')}" class="pm-item press w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-[15px] font-semibold hover:bg-white/10">${b.innerHTML}</button>`; }).join('');
  const nm=((document.querySelector('#pfb [data-testid=topbar-profile-name]')||{}).textContent||'').trim()||'Profile options';
  $("#modal").innerHTML=modalWrap(`<div class="p-3"><h3 class="px-2 pb-2 text-lg font-bold">${esc(nm)}</h3>${items}</div>`,'profile-options-modal','sm'); icons(); },true);
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-pfbm]'); if(!b) return; const src=document.querySelector(`#pfb .pfb-menu [data-pfbm-i="${b.dataset.pfbm}"]`); closeModal(); if(src) setTimeout(()=>src.click(),30); },true);
/* opening someone else's profile closes your edit-profile sheet */
{ const _sxo=sxOpenProfile; sxOpenProfile=function(){ if(state.settingsEditProfile){ state.settingsEditProfile=false; try{ pfeSync(); }catch(e){} } return _sxo.apply(this,arguments); }; }
/* notifications on phones: page steps aside, swipe right to close */
{ const _no=ntcOpen, _nc=ntcClose; ntcOpen=function(){ const r=_no.apply(this,arguments); if(FX_MQ.matches){ fxBounds(); document.documentElement.classList.add('ntc-on'); } return r; }; ntcClose=function(){ document.documentElement.classList.remove('ntc-on'); return _nc.apply(this,arguments); }; }
(function(){ let S=null; document.addEventListener('touchstart',e=>{ const p=e.target.closest&&e.target.closest('#nt-root .nt-panel'); S=null; if(!p||!FX_MQ.matches||e.target.closest('input,textarea,.nt-seg,.nt-tabs,.overflow-x-auto,.nt-menu,.nt-row-wrap')) return; const t=e.touches[0]; S={p,x:t.clientX,y:t.clientY,on:false,dx:0}; },{passive:true});
  document.addEventListener('touchmove',e=>{ if(!S||S.dead) return; const t=e.touches[0], dx=t.clientX-S.x, dy=t.clientY-S.y; if(!S.on){ if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){ S.dead=true; return; } if(dx>12&&dx>Math.abs(dy)*1.4){ S.on=true; S.p.classList.add('nt-drag'); } else return; } S.dx=Math.max(0,dx); S.p.style.transform=`translate3d(${S.dx}px,0,0)`; },{passive:true});
  document.addEventListener('touchend',()=>{ const s=S; S=null; if(!s||!s.on) return; s.p.classList.remove('nt-drag'); if(s.dx>Math.min(110,innerWidth*.28)){ s.p.style.transition='transform .26s cubic-bezier(.4,0,.8,.5)'; s.p.style.transform='translate3d(100%,0,0)'; setTimeout(()=>{ ntcClose(); },200); } else { s.p.style.transition='transform .3s cubic-bezier(.22,1,.36,1)'; s.p.style.transform=''; setTimeout(()=>{ s.p.style.transition=''; },320); } },{passive:true}); })();
/* a double tap that opens Style my space must not close it with its second tap */
{ const _so=spEdOpen, _sc=spEdClose; spEdOpen=function(){ spEdOpen._t=Date.now(); return _so.apply(this,arguments); }; spEdClose=function(silent){ if(!silent&&Date.now()-(spEdOpen._t||0)<450) return; return _sc.apply(this,arguments); }; }
{ const _cp=closeProfile; closeProfile=function(){ if(Date.now()-(spEdOpen._t||0)<450) return; return _cp.apply(this,arguments); }; }
/* new sheets get their final position before they start sliding in */
{ const _mb=mshBounds; mshBounds=function(bd){ const fresh=bd&&bd.classList&&bd.classList.contains('pm-bd')&&!bd._mshT; if(fresh) bd.style.transition='none'; const r=_mb.apply(this,arguments); if(fresh){ bd.offsetHeight; requestAnimationFrame(()=>requestAnimationFrame(()=>{ bd.style.transition=''; })); } return r; }; }
/* bottom-nav taps while someone else's profile is open go straight to that tab */
window.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#mobile-nav [data-act="nav"], #app aside.nav-glass [data-act="nav"]'); if(!b||!(typeof _sxV!=='undefined'&&_sxV)) return; const v=b.dataset.view||b.dataset.val; if(v) setTimeout(()=>{ if(state.view!==v) navigate(v); },80); },true);
/* phones: the notification sheet's actions live in the top bar, like a profile's */
{ const _ps=pfbSrc; pfbSrc=function(){ const r=document.getElementById('nt-root'); if(FX_MQ.matches&&state.ntOpen&&r&&!r.classList.contains('is-out')){ const h=r.querySelector('.nt-head-r'); if(h) return {kind:'nt',root:r,L:[r.querySelector('.nt-x')].filter(Boolean),R:[...h.querySelectorAll(':scope > button:not(.nt-x)')],title:''}; } return _ps.apply(this,arguments); };
  const _pn=pfbName; pfbName=function(S){ return S&&S.kind==='nt'?'':_pn.apply(this,arguments); };
  const _no=ntcOpen, _nc=ntcClose; ntcOpen=function(){ const r=_no.apply(this,arguments); pfbSync(); setTimeout(pfbSync,60); return r; }; ntcClose=function(){ const r=_nc.apply(this,arguments); pfbSync(); setTimeout(pfbSync,320); return r; };
  const _nh=ntcHead; ntcHead=function(){ const r=_nh.apply(this,arguments); if(state.ntOpen) pfbSync(); return r; };
  const _ma=ntcMenuAt; ntcMenuAt=function(m,anchor){ if(anchor&&!anchor.offsetWidth&&anchor.dataset&&anchor.dataset.testid){ const t=document.querySelector(`#pfb [data-testid="topbar-profile-${anchor.dataset.testid}"]`); if(t) anchor=t; } return _ma.call(this,m,anchor); }; }
/* flag browsers without backdrop blur so the solid fallback kicks in even where @supports lies */
try{ if(!(CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)'))) document.documentElement.classList.add('no-blur'); }catch(e){}
