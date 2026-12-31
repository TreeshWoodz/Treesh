/* ---------- P9zzzs6: game / app windows. Minimized: only maximize + menu. Drag edges to resize. Snap to halves and corners like Windows 11 ---------- */
const GFW_MIN={w:240,h:170};
function gfwShell(){ return document.querySelector('#game-frame .gf-shell'); }
function gfwInsets(){ const mob=matchMedia('(max-width:1023px)').matches, nav=document.getElementById('mobile-nav'); return {t:8, b:mob&&nav?Math.max(8,innerHeight-nav.getBoundingClientRect().top+8):8, l:8, r:8}; }
function gfwZone(x,y){ const E=22, mob=matchMedia('(max-width:1023px)').matches; const top=y<E, bot=y>innerHeight-E, lef=x<E, rig=x>innerWidth-E;
  if(mob){ if(top) return 'top'; if(bot) return 'bottom'; return null; }
  if(top&&lef) return 'tl'; if(top&&rig) return 'tr'; if(bot&&lef) return 'bl'; if(bot&&rig) return 'br'; if(lef) return 'left'; if(rig) return 'right'; if(top) return 'max'; return null; }
function gfwRect(z){ const I=gfwInsets(), W=innerWidth-I.l-I.r, H=innerHeight-I.t-I.b, g=8, hw=(W-g)/2, hh=(H-g)/2;
  const R={left:[I.l,I.t,hw,H],right:[I.l+hw+g,I.t,hw,H],tl:[I.l,I.t,hw,hh],tr:[I.l+hw+g,I.t,hw,hh],bl:[I.l,I.t+hh+g,hw,hh],br:[I.l+hw+g,I.t+hh+g,hw,hh],top:[I.l,I.t,W,hh],bottom:[I.l,I.t+hh+g,W,hh]}[z]; return R?{left:R[0],top:R[1],width:R[2],height:R[3]}:null; }
function gfwApply(sh,r){ ['left','top','width','height'].forEach(k=>sh.style[k]=Math.round(r[k])+'px'); }
function gfwSave(sh){ const G=state.gameFrame; if(!G||!sh) return; G.pos={left:sh.style.left,top:sh.style.top}; if(sh.style.width) G.size={w:sh.style.width,h:sh.style.height}; }
function gfwPreview(z){ let p=document.getElementById('gfw-snap'); if(!z||z==='max'&&false){ if(p) p.classList.remove('on'); } if(!p){ p=document.createElement('div'); p.id='gfw-snap'; p.setAttribute('data-testid','game-frame-snap-preview'); document.body.appendChild(p); }
  if(!z){ p.classList.remove('on'); return; } const r=z==='max'?{left:8,top:8,width:innerWidth-16,height:innerHeight-16}:gfwRect(z); gfwApply(p,r); p.dataset.z=z; p.classList.add('on'); }
/* head buttons: add a menu, tidy when minimized */
function gfwDecorate(){ const sh=gfwShell(), G=state.gameFrame; if(!sh||!G) return; const head=sh.querySelector('.gf-head'); if(!head) return;
  if(!head.querySelector('[data-act="gfw-menu"]')){ const mn=head.querySelector('[data-act="game-frame-min"]'); mn&&mn.insertAdjacentHTML('afterend',`<button type="button" data-act="gfw-menu" data-testid="game-frame-menu" aria-label="Window menu" title="Menu" class="gfw-menu press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/12 bg-white/5 text-white/80 hover:bg-white/10"><i data-lucide="ellipsis" style="width:16px;height:16px"></i></button>`); icons(); }
  if(!sh.querySelector('.gfw-h')){ sh.insertAdjacentHTML('beforeend',['n','s','e','w','ne','nw','se','sw'].map(d=>`<span class="gfw-h gfw-${d}" data-gfw="${d}" data-testid="game-frame-resize-${d}" aria-hidden="true"></span>`).join('')); }
  if(G.min&&G.size&&G.size.w&&!G.snap){ sh.style.width=G.size.w; sh.style.height=G.size.h; } if(G.min&&G.snapRect){ gfwApply(sh,G.snapRect); } }
function gfwMenu(btn){ const old=document.getElementById('gfw-pop'); if(old){ old.remove(); return; } const sh=gfwShell(); if(!sh) return; const g=(GAME_BY_KEY[state.gameFrame.key]||state.gameFrame), r=btn.getBoundingClientRect();
  const it=(act,ic,l,tid,href)=>href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" data-testid="${tid}" class="gfw-mi"><i data-lucide="${ic}"></i>${l}</a>`:`<button type="button" data-act="${act}" data-testid="${tid}" class="gfw-mi"><i data-lucide="${ic}"></i>${l}</button>`;
  const p=document.createElement('div'); p.id='gfw-pop'; p.setAttribute('data-testid','game-frame-menu-pop'); p.innerHTML=it('game-frame-music','music','Music controls','gfw-mi-music')+it('game-frame-reload','rotate-cw','Refresh','gfw-mi-reload')+it('','external-link','Open in new tab','gfw-mi-newtab',g.url)+'<div class="gfw-sep"></div>'+(state.gameFrame.min?it('gfw-snap-left','panel-left','Snap left','gfw-mi-snap-left')+it('gfw-snap-right','panel-right','Snap right','gfw-mi-snap-right')+'<div class="gfw-sep"></div>':'')+it('game-frame-close','x','Exit','gfw-mi-close');
  document.body.appendChild(p); icons(); const pw=p.offsetWidth, ph=p.offsetHeight; p.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.right-pw))+'px'; p.style.top=(r.bottom+6+ph>innerHeight?Math.max(8,r.top-ph-6):r.bottom+6)+'px'; requestAnimationFrame(()=>p.classList.add('on')); }
function gfwSnapTo(z){ const sh=gfwShell(), G=state.gameFrame; if(!sh||!G) return; if(z==='max'){ G.snap=null; G.snapRect=null; if(G.min) gameFrameToggleMin(); return; } const r=gfwRect(z); if(!r) return;
  if(!G.snap) G.preSnap={w:sh.offsetWidth,h:sh.offsetHeight}; G.snap=z; G.snapRect=r; sh.classList.add('gfw-anim'); gfwApply(sh,r); gfwSave(sh); setTimeout(()=>sh.classList.remove('gfw-anim'),320); }
const _rgf9zzzs6=renderGameFrame; renderGameFrame=function(){ const r=_rgf9zzzs6.apply(this,arguments); try{ gfwDecorate(); }catch(e){ console.warn('gfw',e); } return r; };
const _gtm9zzzs6=gameFrameToggleMin; gameFrameToggleMin=function(){ const pop=document.getElementById('gfw-pop'); if(pop) pop.remove(); const r=_gtm9zzzs6.apply(this,arguments); const sh=gfwShell(), G=state.gameFrame;
  if(sh&&G){ if(!G.min){ sh.style.width=''; sh.style.height=''; } else if(G.snapRect) gfwApply(sh,G.snapRect); else if(G.size&&G.size.w){ sh.style.width=G.size.w; sh.style.height=G.size.h; } } return r; };
/* snap while dragging the title bar */
let _gfwDrag=null;
document.addEventListener('pointerdown',e=>{ const head=e.target&&e.target.closest&&e.target.closest('#game-frame .gf-shell.gf-min .gf-head'); if(!head||e.target.closest('button,a')) return; const sh=gfwShell(), G=state.gameFrame; _gfwDrag={x:e.clientX,y:e.clientY,moved:false};
  if(G&&G.snap&&G.preSnap){ const w=G.preSnap.w, h=G.preSnap.h, r=sh.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width; _gfwDrag.unsnap={w,h,fx}; } },true);
document.addEventListener('pointermove',e=>{ if(!_gfwDrag) return; const sh=gfwShell(); if(!sh||!sh.classList.contains('gf-dragging')) return; if(!_gfwDrag.moved&&Math.hypot(e.clientX-_gfwDrag.x,e.clientY-_gfwDrag.y)>6){ _gfwDrag.moved=true; const u=_gfwDrag.unsnap, G=state.gameFrame; if(u&&G){ G.snap=null; G.snapRect=null; sh.style.width=u.w+'px'; sh.style.height=u.h+'px'; } }
  if(_gfwDrag.moved){ _gfwDrag.z=gfwZone(e.clientX,e.clientY); gfwPreview(_gfwDrag.z); } },{passive:true});
document.addEventListener('pointerup',()=>{ if(!_gfwDrag) return; const z=_gfwDrag.z, moved=_gfwDrag.moved; _gfwDrag=null; gfwPreview(null); if(moved&&z) setTimeout(()=>gfwSnapTo(z),0); else if(moved) setTimeout(()=>gfwSave(gfwShell()),0); },true);
/* resize from any edge or corner (mouse, pen or finger) */
document.addEventListener('pointerdown',e=>{ const h=e.target&&e.target.closest&&e.target.closest('#game-frame .gf-shell.gf-min [data-gfw]'); if(!h) return; e.preventDefault(); e.stopPropagation(); const sh=gfwShell(), G=state.gameFrame, d=h.dataset.gfw, r0=sh.getBoundingClientRect(), sx=e.clientX, sy=e.clientY, fr=sh.querySelector('#gf-frame');
  sh.classList.add('gf-dragging','gfw-resizing'); if(fr) fr.style.pointerEvents='none'; try{ h.setPointerCapture(e.pointerId); }catch(_){} if(G){ G.snap=null; G.snapRect=null; }
  const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy; let l=r0.left, t=r0.top, w=r0.width, hh=r0.height; const maxW=innerWidth-12, maxH=innerHeight-12;
    if(d.includes('e')) w=Math.min(maxW-l+6,Math.max(GFW_MIN.w,r0.width+dx)); if(d.includes('s')) hh=Math.min(maxH-t+6,Math.max(GFW_MIN.h,r0.height+dy));
    if(d.includes('w')){ w=Math.max(GFW_MIN.w,Math.min(r0.right-6,r0.width-dx)); l=r0.right-w; } if(d.includes('n')){ hh=Math.max(GFW_MIN.h,Math.min(r0.bottom-6,r0.height-dy)); t=r0.bottom-hh; }
    gfwApply(sh,{left:l,top:t,width:w,height:hh}); };
  const up=()=>{ document.removeEventListener('pointermove',mv); sh.classList.remove('gf-dragging','gfw-resizing'); if(fr) fr.style.pointerEvents=''; gfwSave(sh); };
  document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up,{once:true}); },true);
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="gfw-menu"], [data-act="gfw-snap-left"], [data-act="gfw-snap-right"]'); const pop=document.getElementById('gfw-pop');
  if(!b){ if(pop&&!e.target.closest('#gfw-pop')) pop.remove(); else if(pop&&e.target.closest('.gfw-mi')) setTimeout(()=>pop.remove(),0); return; }
  e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.act; if(a==='gfw-menu') gfwMenu(b); else { if(pop) pop.remove(); gfwSnapTo(a==='gfw-snap-left'?'left':'right'); } },true);
window.addEventListener('resize',()=>{ const G=state.gameFrame, sh=gfwShell(); if(G&&G.min&&G.snap&&sh){ G.snapRect=gfwRect(G.snap); if(G.snapRect) gfwApply(sh,G.snapRect); } });
/* desktop: your profile grows out of the sidebar profile button and shrinks back into it */
function pfOriginBtn(){ const b=document.querySelector('[data-testid="sidebar-profile-button"]'); if(!b||!matchMedia('(min-width:1024px)').matches) return null; const r=b.getBoundingClientRect(); return r.width&&r.height?r:null; }
function pfFlip(panel,from,rev){ const p=panel.getBoundingClientRect(); if(!p.width) return null; const sx=from.width/p.width, sy=from.height/p.height, dx=from.left-p.left, dy=from.top-p.top;
  const k=[{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,opacity:.2,borderRadius:'28px',filter:'blur(2px)'},{transform:'none',opacity:1,borderRadius:getComputedStyle(panel).borderRadius,filter:'blur(0)'}];
  panel.style.transformOrigin='0 0'; return panel.animate(rev?k.slice().reverse():k,{duration:rev?320:520,easing:rev?'cubic-bezier(.55,0,.75,.3)':'cubic-bezier(.16,1,.3,1)',fill:rev?'forwards':'none'}); }
const _op9zzzs6=openProfile; openProfile=function(){ const was=state.profileOpen, r=_op9zzzs6.apply(this,arguments); try{ const from=pfOriginBtn(), panel=document.getElementById('profile-panel'); if(!was&&from&&panel){ panel.classList.remove('profile-in'); panel.getAnimations().forEach(a=>{ if(a.animationName) a.cancel(); }); const a=pfFlip(panel,from,false); if(a) a.onfinish=()=>{ panel.style.transformOrigin=''; }; } }catch(e){} return r; };
const _cp9zzzs6=closeProfile; closeProfile=function(instant){ const from=pfOriginBtn(), panel=document.getElementById('profile-panel'); if(instant||!from||!panel||!state.profileOpen||panel._pfClosing) return _cp9zzzs6.apply(this,arguments);
  panel._pfClosing=1; const args=arguments, a=pfFlip(panel,from,true); const back=document.querySelector('#profile [data-testid="profile-module-backdrop"]'); if(back) back.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
  const fin=()=>{ panel._pfClosing=0; _cp9zzzs6.call(this,true); try{ panel.getAnimations().forEach(x=>x.cancel()); if(back) back.getAnimations().forEach(x=>x.cancel()); }catch(e){} panel.style.transformOrigin=''; };
  if(a) a.onfinish=fin; else fin(); };
/* THE REPLAY lives in What's New as its own slide (no more banner above the page) */
const _bwn9zzzs6=buildWhatsNew; buildWhatsNew=function(){ const m=_bwn9zzzs6.apply(this,arguments)||[]; try{ if(rpAvail()&&!m.some(x=>x&&x.kind==='replay')) m.unshift({kind:'replay'}); }catch(e){} return m; };
function wnrSlide(){ const S=RP.S=rpStats(), y=S.y||rpYear(), faces=[]; (S.artists||[]).forEach(a=>{ if(a.img&&faces.length<5) faces.push([a.img,a.name]); }); ARTISTS.forEach(a=>{ if(a.image&&faces.length<5&&!faces.some(f=>f[0]===a.image)) faces.push([a.image,a.name]); });
  const top=S.songs&&S.songs[0], ta=S.artists&&S.artists[0];
  return `<div class="wn-slide wnr w-full shrink-0 px-0.5" data-testid="whats-new-replay"><div class="wnr-card dark-surface" data-act="rp-open" role="button" tabindex="0" aria-label="Open THE REPLAY ${y}" data-testid="whats-new-replay-open">
    <span class="wnr-aur is-a"></span><span class="wnr-aur is-b"></span><span class="wnr-aur is-c"></span><span class="wnr-stars"></span>
    <div class="wnr-orbit" aria-hidden="true">${faces.map((f,i)=>`<span class="wnr-face" style="--i:${i}">${img(f[0],'h-full w-full object-cover','alt=""')}</span>`).join('')}<span class="wnr-disc"></span></div>
    <div class="wnr-copy"><span class="wnr-k"><i data-lucide="sparkles"></i>Your year with Treesh<em>Only in December</em></span>
      <h3 class="wnr-t"><span>THE</span><b>REPLAY</b><i>${y}</i></h3>
      <div class="wnr-stats"><span><b class="wnr-count" data-to="${S.mins||0}">0</b><small>minutes</small></span>${ta?`<span><b>${esc(ta.name)}</b><small>top artist</small></span>`:''}${top?`<span><b class="clamp-1">${esc(top.s.title)}</b><small>song of the year</small></span>`:''}</div>
      <span class="wnr-cta"><i data-lucide="play"></i>Watch your Replay<span class="wnr-eq"><i></i><i></i><i></i><i></i></span></span></div></div></div>`; }
const _wns9zzzs6=wnSlide; wnSlide=function(item){ return item&&item.kind==='replay'?wnrSlide():_wns9zzzs6.apply(this,arguments); };
const _vlib9zzzs6=viewLibrary; viewLibrary=function(){ try{ const W=state._wnBuilt; if(W&&rpAvail()&&!W.some(x=>x&&x.kind==='replay')) W.unshift({kind:'replay'}); }catch(e){} let h=_vlib9zzzs6.apply(this,arguments); try{ const i=h.indexOf('<button type="button" class="rp-entry rp-entry-home"'); if(i===0){ const j=h.indexOf('</button>',i); if(j>0) h=h.slice(j+9); } }catch(e){} return h; };
document.addEventListener('pointermove',e=>{ const c=e.target&&e.target.closest&&e.target.closest('.wnr-card'); if(!c) return; const r=c.getBoundingClientRect(); c.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3)); c.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3)); },{passive:true});
document.addEventListener('pointerleave',e=>{ if(e.target&&e.target.classList&&e.target.classList.contains('wnr-card')){ e.target.style.setProperty('--mx',0); e.target.style.setProperty('--my',0); } },true);
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('wnr-card')){ e.preventDefault(); e.target.click(); } });
setInterval(()=>{ document.querySelectorAll('.wnr-count:not(.is-done)').forEach(el=>{ const r=el.getBoundingClientRect(); if(!r.width||r.right<0||r.left>innerWidth) return; el.classList.add('is-done'); const to=+el.dataset.to||0, t0=performance.now(); const st=n=>{ const k=Math.min(1,(n-t0)/1400), v=Math.round(to*(1-Math.pow(1-k,3))); el.textContent=v.toLocaleString(); if(k<1) requestAnimationFrame(st); }; requestAnimationFrame(st); }); },500);
/* desktop player: when scrolled, a mini control panel sits between the section tabs and the full screen button */
function dnpCtlSync(){ const fs=document.querySelector('#np .np9-top [data-testid="np-fullscreen-toggle"]'); if(!fs) return; let c=fs.parentElement.querySelector(':scope > .dnp-ctl');
  if(!c){ fs.insertAdjacentHTML('beforebegin',`<div class="dnp-ctl" data-testid="dnp-mini-controls"><button type="button" data-act="prev" class="dnp-ctl-b press" data-testid="dnp-mini-prev" aria-label="Previous"><i data-lucide="skip-back"></i></button><button type="button" data-act="toggle-play" class="dnp-ctl-b is-pp press" data-testid="dnp-mini-toggle" aria-label="Play or pause"><i data-lucide="${state.isPlaying?'pause':'play'}"></i></button><button type="button" data-act="next" class="dnp-ctl-b press" data-testid="dnp-mini-next" aria-label="Next"><i data-lucide="skip-forward"></i></button><span class="dnp-ctl-bar" aria-hidden="true"><i></i></span></div>`); icons(); c=fs.parentElement.querySelector(':scope > .dnp-ctl'); }
  const pp=c.querySelector('.is-pp'); if(pp&&pp.dataset.on!==String(!!state.isPlaying)){ pp.dataset.on=String(!!state.isPlaying); pp.innerHTML=`<i data-lucide="${state.isPlaying?'pause':'play'}"></i>`; icons(); } }
const _rnpC9zzzs6=renderNP; renderNP=function(){ const r=_rnpC9zzzs6.apply(this,arguments); try{ dnpCtlSync(); }catch(e){} return r; };
const _upiC9zzzs6=updatePlayIcons; updatePlayIcons=function(){ const r=_upiC9zzzs6.apply(this,arguments); try{ dnpCtlSync(); }catch(e){} return r; };
audio.addEventListener('timeupdate',()=>{ const b=document.querySelector('#np .dnp-scrolled .dnp-ctl-bar i, #np.dnp-scrolled .dnp-ctl-bar i, #np .dnp-ctl-bar i'); if(b&&audio.duration) b.style.width=(audio.currentTime/audio.duration*100)+'%'; });
/* sidebar: the active page highlight slides smoothly between pages, like the player's section tabs */
let _gnpLast=null, _gnpLastB=null; const GNP_B='#mobile-nav .gl-bnav-item.is-active';
const gnpWide=matchMedia('(min-width:1024px)');
function gnpBox(sel){ if(gnpWide.matches===!!sel) return null; const a=document.querySelector(sel||'aside .gl-nav-item.is-active, nav .gl-nav-item.is-active'); if(!a||!a.offsetParent) return null; return {a,host:a.parentElement}; }
function gnpPlace(from,sel){ const B=gnpBox(sel); if(!B) return; const {a,host}=B; host.classList.add('gnp-has'); if(getComputedStyle(host).position==='static') host.style.position='relative';
  let p=host.querySelector(':scope > .gnp-pill'); if(!p){ p=document.createElement('span'); p.className='gnp-pill'; p.setAttribute('aria-hidden','true'); p.setAttribute('data-testid',sel?'bottom-nav-active-pill':'sidebar-active-pill'); host.insertBefore(p,host.firstChild); }
  const to={x:a.offsetLeft,y:a.offsetTop,w:a.offsetWidth,h:a.offsetHeight}, set=r=>{ p.style.transform=`translate(${r.x}px,${r.y}px)`; p.style.width=r.w+'px'; p.style.height=r.h+'px'; };
  if(from&&(from.y!==to.y||from.x!==to.x)){ p.style.transition='none'; set(to); if(!matchMedia('(prefers-reduced-motion:reduce)').matches){ const k=r=>Object.assign({transform:`translate(${r.x}px,${r.y}px)`},from.w!==to.w||from.h!==to.h?{width:r.w+'px',height:r.h+'px'}:{}); if(p._a) p._a.cancel(); p._a=p.animate([k(from),k(to)],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'}); } } else { if(!p.style.width){ p.style.transition='none'; set(to); p.getBoundingClientRect(); p.style.transition=''; } else set(to); }
  if(sel) _gnpLastB=to; else _gnpLast=to; }
const gnpR=B=>B?{x:B.a.offsetLeft,y:B.a.offsetTop,w:B.a.offsetWidth,h:B.a.offsetHeight}:null;
const _navG9zzzs6=navigate; navigate=function(){ const from=gnpR(gnpBox())||_gnpLast, fromB=gnpR(gnpBox(GNP_B))||_gnpLastB; const r=_navG9zzzs6.apply(this,arguments); try{ gnpPlace(from); gnpPlace(fromB,GNP_B); clearTimeout(gnpPlace._s); gnpPlace._s=setTimeout(()=>{ gnpPlace(null); gnpPlace(null,GNP_B); },700); }catch(e){} return r; };
new MutationObserver(()=>{ clearTimeout(gnpPlace._d); gnpPlace._d=setTimeout(()=>{ try{ const B=gnpBox(); if(B&&!B.host.querySelector(':scope > .gnp-pill')) gnpPlace(_gnpLast); const C=gnpBox(GNP_B); if(C&&!C.host.querySelector(':scope > .gnp-pill')) gnpPlace(_gnpLastB,GNP_B); }catch(e){} },30); }).observe(document.body,{childList:true,subtree:true});
window.addEventListener('resize',()=>{ try{ gnpPlace(null); gnpPlace(null,GNP_B); }catch(e){} });
/* THE REPLAY slide shows up first as soon as the account is known (sign-in finishes after the home page draws) */
let _wnrTry=0;
setInterval(()=>{ try{ const W0=state._wnBuilt, av=rpAvail(); if(W0&&!av){ const j=W0.findIndex(x=>x&&x.kind==='replay'); if(j>=0){ W0.splice(j,1); state.wnIndex=0; if(state.view==='library') renderView(); } _wnrTry=0; return; }
  if(state.view!=='library'||!av) return; if(document.querySelector('[data-testid="whats-new-replay"]')) _wnrTry=0; const W=state._wnBuilt; if(W){ const i=W.findIndex(x=>x&&x.kind==='replay'); if(i>0){ W.unshift(W.splice(i,1)[0]); } else if(i<0) W.unshift({kind:'replay'}); }
  if(!document.querySelector('[data-testid="whats-new-replay"]')&&_wnrTry<6&&!document.querySelector('#modal > *, #modal2 > *')&&!state.npOpen&&!state.profileOpen){ _wnrTry++; state.wnIndex=0; renderView(); } }catch(e){} },1500);
const _rpE9zzzs6=rpEligible; rpEligible=function(){ try{ const u=sbUser(); if(u&&!u.banned_until&&!u.deleted_at&&!(state.profile&&state.profile.banned)) return true; }catch(e){} return _rpE9zzzs6.apply(this,arguments); };
