/* ---------- P9zzzsa: Magic Markup polish (tap a section, tap again to edit inside, undo/redo, calmer chrome) ---------- */
/* element mode only when asked for: the Select tool, or a second tap on a selected section */
const _mkdEnSa=mkdEnable; mkdEnable=function(quiet,force){ if(!force) return; return _mkdEnSa.call(this,quiet); };
const _mkdSelSa=mkdSelect; mkdSelect=function(el){ if(el&&!_mkd.prof&&!(el.closest&&el.closest('[data-mk-id]'))){ mkdOff(); return; } return _mkdSelSa.apply(this,arguments); };
const _mkdPanSa=mkdPanel; mkdPanel=function(){ const r=_mkdPanSa.apply(this,arguments); const p=document.querySelector('#mkd-ui .mkd-panel'); if(p){ p.classList.toggle('is-empty',!_mkd.el); p.querySelectorAll('input[type=range][data-mkd]').forEach(x=>{ const b=document.getElementById('mkd-v-'+x.dataset.mkd); if(b&&parseFloat(b.textContent)>+x.max) b.textContent=x.max+(x.dataset.unit||''); }); } return r; };
window.addEventListener('click',e=>{ if(!state.mkEdit||mkdLive()) return; const t=e.target; if(!t||!t.closest||!t.closest('#view')||t.closest('.mk-ui,[data-mk-st],input,textarea,select')) return;
  const blk=t.closest('[data-mk-id]'); if(!blk||state.mkSel!==blk.dataset.mkId||!blk.classList.contains('mk-sel')) return; const X=e.clientX, Y=e.clientY;
  e.preventDefault(); e.stopPropagation(); state.mkSheet=null; try{ mkRenderSheet(); }catch(x){} mkdEnable(true,true); requestAnimationFrame(()=>{ try{ let el=document.elementFromPoint(X,Y); if(!el||!blk.contains(el)||el.closest(MKD_SKIP)) el=t; if(el===blk){ const k=mkdKids(blk.querySelector(':scope > .mk-inner')||blk); el=k[0]||blk; } mkdSelect(el); }catch(x){} }); },true);

/* undo / redo for everything Magic Markup saves */
const _mkh={undo:[],redo:[],last:null,busy:false};
function mkhSnap(){ return JSON.stringify(mkS()); }
function mkhSync(){ document.querySelectorAll('[data-act="mkh-undo"]').forEach(b=>b.disabled=!_mkh.undo.length); document.querySelectorAll('[data-act="mkh-redo"]').forEach(b=>b.disabled=!_mkh.redo.length); }
const _mkSaveSa=mkSave; mkSave=function(){ const r=_mkSaveSa.apply(this,arguments); if(state.mkEdit&&!_mkh.busy&&_mkh.last!=null){ const cur=mkhSnap(); if(cur!==_mkh.last){ _mkh.undo.push(_mkh.last); if(_mkh.undo.length>80) _mkh.undo.shift(); _mkh.redo=[]; _mkh.last=cur; mkhSync(); } } return r; };
function mkhGo(dir){ const from=dir<0?_mkh.undo:_mkh.redo, to=dir<0?_mkh.redo:_mkh.undo; if(!from.length){ toast(dir<0?'Nothing to undo':'Nothing to redo'); return; }
  try{ clearTimeout(_mkSaveT); }catch(x){}
  to.push(_mkh.last||mkhSnap()); _mkh.last=from.pop(); _mkh.busy=true;
  try{ state.mk=JSON.parse(_mkh.last); LS.set('treesh_mk',state.mk); state.mkSel=null; state.mkStSel=null; if(_mkd.on){ _mkd.el=null; _mkd.key=null; }
    const v=document.getElementById('view'); if(v) v.innerHTML=''; renderView(); try{ mkRenderSheet(); }catch(x){} if(_mkd.on) mkdPanel(); }
  finally{ _mkh.busy=false; }
  mkhSync(); toast(dir<0?'Undone':'Redone'); }
function mkhBtns(){ return `<button type="button" data-act="mkh-undo" data-testid="mk-undo-button" aria-label="Undo" title="Undo (Ctrl+Z)" class="mk-tb-btn is-ic mkh-b"${_mkh.undo.length?'':' disabled'}><i data-lucide="undo-2" style="width:15px;height:15px"></i></button><button type="button" data-act="mkh-redo" data-testid="mk-redo-button" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" class="mk-tb-btn is-ic mkh-b"${_mkh.redo.length?'':' disabled'}><i data-lucide="redo-2" style="width:15px;height:15px"></i></button>`; }
const _mkRCSa=mkRenderChrome; mkRenderChrome=function(){ const r=_mkRCSa.apply(this,arguments); const tb=document.querySelector('#mk-toolbar .mk-tb'); if(tb&&!tb.querySelector('[data-act="mkh-undo"]')){ const brand=tb.querySelector(':scope > .mk-tb-brand'); if(brand) brand.insertAdjacentHTML('afterend',`<span class="mkh-grp">${mkhBtns()}</span>`); else tb.insertAdjacentHTML('afterbegin',`<span class="mkh-grp">${mkhBtns()}</span>`); icons(); try{ mkTbFit(); }catch(x){} } return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="mkh-undo"],[data-act="mkh-redo"],[data-act="mkh-coach-x"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.act; if(a==='mkh-coach-x'){ mkhCoach(false); return; } mkhGo(a==='mkh-undo'?-1:1); },true);
document.addEventListener('keydown',e=>{ if(!state.mkEdit) return; const ae=document.activeElement; if(ae&&(/^(input|textarea|select)$/i.test(ae.tagName)||ae.isContentEditable)) return; const k=(e.key||'').toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){ e.preventDefault(); mkhGo(e.shiftKey?1:-1); } else if((e.ctrlKey||e.metaKey)&&k==='y'){ e.preventDefault(); mkhGo(1); } });

/* a short, dismissable how-to instead of a long toast that covers the page */
function mkhCoach(on){ let c=document.getElementById('mkh-coach'); clearTimeout(mkhCoach._t);
  if(!on){ if(c){ c.classList.remove('is-in'); setTimeout(()=>{ if(c&&!c.classList.contains('is-in')) c.remove(); },260); } return; }
  if(!c){ c=document.createElement('div'); c.id='mkh-coach'; c.className='mkh-coach mk-ui'; document.body.appendChild(c); }
  const touch=matchMedia('(hover:none)').matches;
  c.innerHTML=`<div class="mkh-coach-in" role="status" data-testid="mk-coach"><span class="mkh-step"><b>1</b>${touch?'Tap':'Click'} a section to select it</span><span class="mkh-step"><b>2</b>${touch?'Tap':'Click'} inside it again to edit any text, picture or button</span><span class="mkh-step"><b>3</b>Drag the <i data-lucide="grip-vertical"></i> handle to move it${touch?'':' \u00b7 Ctrl+Z undoes'}</span><button type="button" data-act="mkh-coach-x" data-testid="mk-coach-close" aria-label="Got it" class="mkh-coach-x press"><i data-lucide="x"></i></button></div>`;
  icons(); requestAnimationFrame(()=>c.classList.add('is-in')); mkhCoach._t=setTimeout(()=>mkhCoach(false),9000); }
const _mkSESa=mkSetEdit; mkSetEdit=function(on){ const T=toast; toast=function(m){ if(m==='Magic Markup on'||m==='Layout saved') return; return T.apply(this,arguments); };
  let r; try{ r=_mkSESa.apply(this,arguments); } finally{ toast=T; }
  if(on){ _mkh.undo=[]; _mkh.redo=[]; _mkh.last=mkhSnap(); mkhSync(); if(mkCurPage()){ const n=+(localStorage.getItem('treesh_mk_coach')||0); if(n<4){ localStorage.setItem('treesh_mk_coach',n+1); setTimeout(()=>mkhCoach(true),350); } } else toast('Open Home, Icons, Studios or Game','Those pages can be customized'); }
  else { mkhCoach(false); _mkh.last=null; _mkh.undo=[]; _mkh.redo=[]; toast('Layout saved'); }
  return r; };
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&state.mkEdit&&!_mkd.on&&state.mkSel&&!state.mkSheet){ state.mkSel=null; document.querySelectorAll('#view .mk-sel').forEach(x=>x.classList.remove('mk-sel')); try{ mkRenderSheet(); }catch(x){} } });
/* clicking empty page space clears the section selection */
window.addEventListener('click',e=>{ if(!state.mkEdit||mkdLive()||!state.mkSel) return; const t=e.target; if(!t||!t.closest||!t.closest('#view')||t.closest('[data-mk-id],.mk-ui,[data-mk-st]')) return; state.mkSel=null; document.querySelectorAll('#view .mk-sel').forEach(x=>x.classList.remove('mk-sel')); if(state.mkSheet==='block'){ state.mkSheet=null; try{ mkRenderSheet(); }catch(x){} } },true);
/* Esc steps back one level: element -> section -> nothing, instead of leaving Magic Markup */
window.addEventListener('keydown',e=>{ if(e.key!=='Escape'||!state.mkEdit) return; const ae=document.activeElement; if(ae&&/^(input|textarea|select)$/i.test(ae.tagName)) return;
  if(_mkd.on&&!_mkd.prof){ e.preventDefault(); e.stopImmediatePropagation(); if(_mkd.el){ const blk=_mkd.el.closest('[data-mk-id]'); mkdOff(true); mkRenderChrome(); if(blk) mkSelect(blk.dataset.mkId); } else { mkdOff(); } return; }
  if(state.mkSheet){ e.preventDefault(); e.stopImmediatePropagation(); state.mkSheet=null; mkRenderSheet(); return; }
  if(state.mkSel){ e.preventDefault(); e.stopImmediatePropagation(); state.mkSel=null; document.querySelectorAll('#view .mk-sel').forEach(x=>x.classList.remove('mk-sel')); } },true);
window.addEventListener('pointerdown',e=>{ if(state.mkEdit&&document.getElementById('mkh-coach')&&e.target&&e.target.closest&&e.target.closest('#view')) mkhCoach(false); },true);
