/* ---------- P9zzzse: movable / minimizable Style-my-space popup, smooth sign in/out, hideable Models teaser ---------- */
/* Style my space: drag it anywhere, minimize it, it snaps back to its spot when closed */
let _spx={x:0,y:0,min:false};
function spxApply(el){ el=el||document.getElementById('sp-ed'); if(!el) return; el.style.translate=(_spx.x||_spx.y)?`${_spx.x}px ${_spx.y}px`:''; el.classList.toggle('is-min',!!_spx.min); const p=document.getElementById('profile-panel'); if(p) p.classList.toggle('sp-ed-min',!!_spx.min); }
function spxClamp(el){ const r=el.getBoundingClientRect(), W=innerWidth, H=innerHeight, m=60; let dx=0, dy=0; if(r.right<m) dx=m-r.right; if(r.left>W-m) dx=W-m-r.left; if(r.top<0) dy=-r.top; if(r.top>H-56) dy=H-56-r.top; _spx.x+=dx; _spx.y+=dy; }
const _speSe=spEdPaint; spEdPaint=function(){ const r=_speSe.apply(this,arguments); const el=document.getElementById('sp-ed'); if(!el) return r; const x=el.querySelector('.sp-ed-head [data-testid="editor-close"]');
  if(x&&!el.querySelector('[data-act="spx-min"]')) x.insertAdjacentHTML('beforebegin',`<button type="button" data-act="spx-min" aria-label="${_spx.min?'Expand':'Minimize'}" title="${_spx.min?'Expand':'Minimize'}" data-testid="editor-minimize" class="sp-ed-x press spx-min"><i data-lucide="${_spx.min?'maximize-2':'minimize-2'}"></i></button>${_spx.x||_spx.y?`<button type="button" data-act="spx-home" aria-label="Put it back" title="Put it back" data-testid="editor-reset-position" class="sp-ed-x press"><i data-lucide="locate-fixed"></i></button>`:''}`);
  const h=el.querySelector('.sp-ed-head'); if(h) h.setAttribute('data-spx-drag','1'); icons(); spxApply(el); return r; };
const _spcSe=spEdClose; spEdClose=function(){ _spx={x:0,y:0,min:false}; const p=document.getElementById('profile-panel'); if(p) p.classList.remove('sp-ed-min'); return _spcSe.apply(this,arguments); };
let _spxD=null;
document.addEventListener('pointerdown',e=>{ const h=e.target&&e.target.closest&&e.target.closest('#sp-ed [data-spx-drag], #sp-ed .sp-ed-grab'); if(!h||e.target.closest('button,input,a')) return; const el=document.getElementById('sp-ed'); if(!el) return;
  _spxD={sx:e.clientX,sy:e.clientY,x:_spx.x,y:_spx.y,el,moved:false}; el.classList.add('is-dragging'); try{ h.setPointerCapture(e.pointerId); }catch(x){} },true);
document.addEventListener('pointermove',e=>{ const D=_spxD; if(!D) return; const dx=e.clientX-D.sx, dy=e.clientY-D.sy; if(!D.moved&&Math.hypot(dx,dy)<5) return; D.moved=true; e.preventDefault(); _spx.x=D.x+dx; _spx.y=D.y+dy; D.el.style.translate=`${_spx.x}px ${_spx.y}px`; },{capture:true,passive:false});
document.addEventListener('pointerup',()=>{ const D=_spxD; if(!D) return; _spxD=null; D.el.classList.remove('is-dragging'); if(D.moved){ spxClamp(D.el); spxApply(D.el); spEdPaint(); } },true);
document.addEventListener('dblclick',e=>{ if(e.target&&e.target.closest&&e.target.closest('#sp-ed [data-spx-drag]')&&!e.target.closest('button')){ _spx.min=!_spx.min; _spx.y=0; spEdPaint(); } },true);
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="spx-min"],[data-act="spx-home"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); if(b.dataset.act==='spx-min'){ _spx.min=!_spx.min; _spx.y=0; if(innerWidth<1024) _spx.x=0; } else { _spx.x=0; _spx.y=0; } spEdPaint(); },true);

/* signing in / out: a smooth curtain before the app reloads */
function afxShow(kind){ if(document.getElementById('afx')) return; const p=state.profile||{}, nm=(p.nickname||p.name||'').split(' ')[0];
  const T={in:['Signing you in',nm?'Welcome back, '+nm:'Getting your Treesh ready'],out:['Signing you out','See you soon'+(nm?', '+nm:'')],sync:['Loading your Treesh','Bringing in your latest']}[kind]||['Loading',''];
  const el=document.createElement('div'); el.id='afx'; el.className='afx'; el.setAttribute('data-testid','auth-transition'); el.setAttribute('role','status');
  el.innerHTML=`<div class="afx-iris"></div><div class="afx-in"><span class="afx-ring"><i></i><i></i><span class="afx-ic afx-logo"><img src="https://64.media.tumblr.com/c3a9171b66dff3f4d1b204629d553f62/f0962fce333cd090-3d/s250x400/9cc28d33e0d7075a9d5122424756269c6a0e617c.png" alt="Treesh" draggable="false" data-testid="auth-transition-logo" onerror="this.replaceWith(Object.assign(document.createElement('b'),{className:'afx-logo-tx font-display',textContent:'TREESH'}))"></span></span><b class="afx-t" data-testid="auth-transition-title">${esc(T[0])}</b><small class="afx-s">${esc(T[1])}</small><span class="afx-bar"><i></i></span></div>`;
  document.body.appendChild(el); icons(); requestAnimationFrame(()=>el.classList.add('is-in')); document.documentElement.classList.add('afx-on'); }
const _sboSe=sbSignOutNow; sbSignOutNow=async function(){ afxShow('out'); await new Promise(r=>setTimeout(r,650)); return _sboSe.apply(this,arguments); };
const _sbrSe=sbReload; sbReload=function(force){ let last=0; try{ last=+sessionStorage.getItem('treesh_sb_rl')||0; }catch(e){} const will=!(typeof CF!=='undefined'&&CF.on)&&(force||Date.now()-last>=30000); if(will) afxShow(state._afxKind||'sync'); return _sbrSe.apply(this,arguments); };
const _cfcSe=cfClose; cfClose=function(){ if(typeof CF!=='undefined'&&CF.reload&&!document.getElementById('afx')){ afxShow('in'); const a=arguments; setTimeout(()=>_cfcSe.apply(this,a),750); return; } return _cfcSe.apply(this,arguments); };
const _sqrSe=sbQuietReload; sbQuietReload=function(){ afxShow('sync'); setTimeout(_sqrSe,600); };

/* Icons: hide the Treesh Models teaser */
const _mfbSe=mdFeatureBanner; mdFeatureBanner=function(){ const h=_mfbSe.apply(this,arguments); if(!h) return h; const soon=!MODELS.length; if(soon&&LS.get('treesh_md_teaser_off',false)) return '';
  return soon?`<div class="mdt-wrap" data-testid="icons-models-teaser-wrap">${h}<button type="button" data-act="mdt-hide" aria-label="Hide this" title="Hide this" data-testid="icons-models-teaser-hide" class="mdt-x press"><i data-lucide="x"></i></button></div>`:h; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="mdt-hide"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const w=b.closest('.mdt-wrap'); LS.set('treesh_md_teaser_off',true); if(w){ w.classList.add('is-out'); setTimeout(()=>renderView(),320); } else renderView(); toast('Models teaser hidden','It comes back when Models launch'); },true);
const _sbsiSe=sbSignedIn; sbSignedIn=async function(){ state._afxKind='in'; setTimeout(()=>{ state._afxKind=null; },20000); return _sbsiSe.apply(this,arguments); };
/* Your stars: follows your accent color by default, or the sign's own color if you prefer */
const _zhHSe=zhHtml; zhHtml=function(){ let h=_zhHSe.apply(this,arguments); const acc=LS.get('treesh_zh_col','accent')!=='sign';
  if(acc) h=h.replace(/(data-testid="zodiac-hub" style="--zc:)[^";]*/,'$1var(--treesh-purple)');
  return h.replace('</header>',`<button type="button" data-act="zhc" aria-label="Color" title="${acc?'Using your accent color':'Using your sign\u2019s color'}" data-testid="zh-color-toggle" class="zh-chip-btn press zhc-b"><span class="zhc-dot" style="background:${acc?'var(--treesh-purple)':'var(--zc)'}"></span>${acc?'Accent':'Sign color'}</button></header>`); };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="zhc"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); LS.set('treesh_zh_col',LS.get('treesh_zh_col','accent')==='sign'?'accent':'sign'); zhRender(true); },true);
