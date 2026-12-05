/* ---------- P9zzzs9: admins restrict people from chosen pages, tools and features ---------- */
const LIM_GROUPS=[
  ['Pages',[['library','Library','library-big'],['artists','Icons & artists','sparkles'],['studios','Studios','layout-grid'],['game','Game','gamepad-2'],['playlists','Playlists & favorites','list-music'],['blog','Blog','newspaper']]],
  ['Studio tools',[['instrum','Instrum','sliders-horizontal'],['photocap','Photocap','wand-sparkles'],['lyricflow','LyricFlow','captions'],['uploads','My Music uploads','disc-3']]],
  ['Features',[['lyrics','Lyrics in the player','mic-vocal'],['eq','Equalizer','audio-lines'],['games','Playing games','joystick'],['search','Search','search'],['markup','Magic Markup','paintbrush'],['replay','THE REPLAY','sparkle'],['social','Other people\u2019s profiles','users-round']]]];
const LIM_INFO={}; LIM_GROUPS.forEach(([,L])=>L.forEach(([k,l,ic])=>LIM_INFO[k]={l,ic}));
const LIM_VIEW={library:['library'],picks:['library'],artists:['artists'],artist:['artists'],model:['artists'],studios:['studios'],instrum:['studios','instrum'],game:['game'],playlists:['playlists'],playlist:['playlists'],favorites:['playlists'],blog:['blog']};
const LIM_ACT={'ix-launch':['studios','instrum'],'instrum-start':['instrum'],'image-studio-open':['studios','photocap'],'ls-picker':['studios','lyricflow'],'open-lyric-studio':['lyricflow'],'manage-uploads':['studios','uploads'],'edit-upload':['uploads'],'toggle-lyrics':['lyrics'],'open-eq':['eq'],'game-open':['games'],'game-play':['games'],'start-game':['games'],'start-game-current':['games'],'open-search':['search'],'mk-toggle':['markup'],'mk-start':['markup'],'rp-open':['replay'],'sx-open':['social']};
function limCur(){ const u=typeof sbUser==='function'?sbUser():null; const L=state._lim; if(!u||!L||!L.uid||L.uid!==u.id||!Array.isArray(L.keys)) return null; if(L.until&&Date.parse(L.until)<=Date.now()) return null; return L; }
function limHit(keys){ const L=limCur(); if(!L) return null; return (keys||[]).find(k=>L.keys.includes(k))||null; }
function limView(v){ return limHit(LIM_VIEW[v]||[]); }
function limNotice(k){ const L=limCur()||{}, I=LIM_INFO[k]||{l:'This',ic:'lock'};
  let h=document.getElementById('limx'); if(!h){ h=document.createElement('div'); h.id='limx'; document.body.appendChild(h); }
  h.className='limx'; h.innerHTML=`<div class="limx-bd" data-act="limx-close"></div><div class="limx-card" role="alertdialog" aria-label="Restricted" data-testid="restricted-modal"><span class="limx-ic"><i data-lucide="${I.ic}"></i><em><i data-lucide="lock"></i></em></span><h3 data-testid="restricted-title">${esc(I.l)} is off for your account</h3><p data-testid="restricted-desc">A Treesh admin restricted this ${esc(L.until&&Date.parse(L.until)-Date.now()<50*365*864e5?stUntil(L.until):'until further notice')}.</p>${L.reason?`<p class="limx-why" data-testid="restricted-reason"><b>Reason</b>${esc(L.reason)}</p>`:''}<div class="limx-row"><button type="button" data-act="limx-close" data-testid="restricted-ok" class="limx-b is-pri press">OK</button><button type="button" data-act="ts-open" data-val="support" data-testid="restricted-support" class="limx-b press limx-sup"><i data-lucide="life-buoy"></i>Contact support</button></div></div>`;
  icons(); requestAnimationFrame(()=>h.classList.add('is-in')); }
function limClose(){ const h=document.getElementById('limx'); if(!h) return; h.classList.remove('is-in'); setTimeout(()=>{ if(!h.classList.contains('is-in')) h.remove(); },240); }
function limSafeView(){ return ['library','artists','game','studios','playlists'].find(v=>!limView(v))||'settings'; }
function limMarkNav(){ const L=limCur(); document.querySelectorAll('[data-testid^="nav-"]').forEach(el=>{ const m=(el.dataset.testid||'').match(/^nav-(?:mobile-|more-|pin-)?([a-z]+)$/); if(!m||!LIM_VIEW[m[1]]) return; el.classList.toggle('lim-locked',!!(L&&limView(m[1]))); }); }
function limSet(v,uid){ state._lim=v&&Array.isArray(v.keys)&&v.keys.length?Object.assign({uid},v):null; try{ if(state._lim) localStorage.setItem('treesh_lim',JSON.stringify(state._lim)); else localStorage.removeItem('treesh_lim'); }catch(e){}
  limMarkNav(); if(limView(state.view)&&typeof navigate==='function'){ const k=limView(state.view); _limNav(limSafeView()); limNotice(k); } }
try{ state._lim=JSON.parse(localStorage.getItem('treesh_lim')||'null'); }catch(e){ state._lim=null; }
async function limFetch(){ const u=typeof sbUser==='function'?sbUser():null; if(!u||typeof sb==='undefined'||!sb){ return; } try{ const r=await sxRpc('my_limits'); limSet(r,u.id); }catch(e){} }
const _limNav=navigate; navigate=function(view){ const k=limView(view); if(k){ limNotice(k); return; } return _limNav.apply(this,arguments); };
const _limRV=renderView; renderView=function(){ if(limView(state.view)){ state.view=limSafeView(); state.param=null; } const r=_limRV.apply(this,arguments); limMarkNav(); return r; };
const _limStLoad=stLoad; stLoad=async function(){ const r=await _limStLoad.apply(this,arguments); limFetch(); return r; };
setInterval(()=>{ if(!document.hidden) limFetch(); },90000);
setTimeout(limFetch,2500);
[['openEqualizer','eq'],['openSearch','search'],['mkStart','markup'],['openGameFrame','games'],['openLyricStudio','lyricflow'],['sxOpenProfile','social']].forEach(([fn,k])=>{ try{ const f=window[fn]; if(typeof f!=='function') return; window[fn]=function(){ if(limHit([k])){ limNotice(k); return; } return f.apply(this,arguments); }; }catch(e){} });
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act]'); if(!b) return; const a=b.dataset.act;
  if(a==='limx-close'){ e.preventDefault(); e.stopImmediatePropagation(); limClose(); return; }
  if(b.closest('#limx')){ limClose(); return; }
  if(a==='mk-toggle'&&state.mkEdit) return;
  const k=LIM_ACT[a]&&limHit(LIM_ACT[a]); if(k){ e.preventDefault(); e.stopImmediatePropagation(); limNotice(k); } },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.getElementById('limx')){ e.stopImmediatePropagation(); limClose(); } },true);

/* ---- admin side: a "Limits" tile in the moderation panel ---- */
function limAdm(){ return typeof modCan==='function'&&modCan('ban'); }
async function limLoadFor(d){ if(!d||_mod._limFor===d.id) return; _mod._limFor=d.id; _mod.lim=undefined; _mod.limErr=null; _mod.limSel=null;
  try{ _mod.lim=await sxRpc('staff_get_limits',{target:d.id})||null; }catch(x){ _mod.lim=null; _mod.limErr=/staff_get_limits|Could not find/i.test(String(x&&x.message||x))?'Run supabase_update_p9zzzs9.sql in Supabase first.':sxErr(x); }
  const L=_mod.lim; _mod.limSel=L&&(!L.until||Date.parse(L.until)>Date.now())?(L.keys||[]).slice():[]; if(modT()&&modT().id===d.id&&_mod.tab==='limits') modPaint(); }
function limActive(L){ return !!(L&&Array.isArray(L.keys)&&L.keys.length&&(!L.until||Date.parse(L.until)>Date.now())); }
function limPanel(d){ const ph=`<div class="mq-ph"><span class="mq-tile-ic is-violet"><i data-lucide="shield-ban"></i></span><span class="min-w-0"><b>Restrict access</b><small>Turn off specific pages, studio tools or features for @${esc(d.username)}. Everything else keeps working.</small></span></div>`;
  if(!limAdm()) return ph+`<p class="mod-lock" data-testid="mod-locked-note"><i data-lucide="lock"></i>${d.role==='admin'?'Moderators can\u2019t act on admins.':'Only admins can restrict access.'}</p>`;
  if(_mod._limFor!==d.id){ setTimeout(()=>limLoadFor(d),0); }
  if(_mod.lim===undefined) return ph+`<p class="lim-load" data-testid="lim-loading"><i data-lucide="loader-circle" class="sba-spin"></i>Loading restrictions\u2026</p>`;
  if(_mod.limErr) return ph+`<p class="mod-lock" data-testid="lim-error"><i data-lucide="triangle-alert"></i>${esc(_mod.limErr)}</p>`;
  const sel=_mod.limSel||[], L=_mod.lim, on=limActive(L), busy=_mod.busy?' disabled':''; if(!_mod.limDur) _mod.limDur='perm';
  const cur=on?`<div class="mq-status is-warn lim-cur" data-testid="lim-current"><i data-lucide="shield-ban"></i><span><b>${L.keys.length} restriction${L.keys.length===1?'':'s'} ${esc(L.until&&Date.parse(L.until)-Date.now()<50*365*864e5?stUntil(L.until):'until you lift them')}</b><small>${esc(L.keys.map(k=>(LIM_INFO[k]||{l:k}).l).join(', '))}${L.reason?' \u00b7 '+esc(L.reason):''}</small></span><button type="button" data-act="lim-clear" data-testid="lim-clear" class="sba-btn press"${busy}>Lift all</button></div>`:'';
  const groups=LIM_GROUPS.map(([g,items])=>`<div class="lim-g"><p class="mq-lbl">${g}<button type="button" data-act="lim-all" data-val="${esc(g)}" data-testid="lim-all-${g.toLowerCase().replace(/\s+/g,'-')}" class="lim-allb press">${items.every(([k])=>sel.includes(k))?'None':'All'}</button></p><div class="lim-chips">${items.map(([k,l,ic])=>{ const s=sel.includes(k); return `<button type="button" data-act="lim-tog" data-val="${k}" aria-pressed="${s}" data-testid="lim-toggle-${k}" class="lim-chip press${s?' on':''}"><i data-lucide="${s?'lock':ic}"></i><span>${l}</span></button>`; }).join('')}</div></div>`).join('');
  return ph+cur+groups+`<div class="lim-dur"><p class="mq-lbl">How long</p>${modDurHtml('lim')}</div><button type="button" data-act="lim-save" data-testid="lim-save" class="sba-btn is-primary lg press mq-go"${busy||(sel.length?'':' disabled')}><i data-lucide="shield-ban"></i>${sel.length?(on?'Update restrictions':'Restrict '+sel.length+' thing'+(sel.length===1?'':'s')):'Pick what to restrict'}</button>`; }
const _limModHtml=modHtml; modHtml=function(){ let h=_limModHtml.apply(this,arguments); const d=modT(); if(!d||!h||h.indexOf('data-testid="mod-quick-actions"')<0) return h;
  const t=_mod.tab, on=limActive(_mod._limFor===d.id?_mod.lim:null), ok=limAdm();
  const tile=`<button type="button" role="tab" aria-selected="${t==='limits'}" data-act="mod-tab" data-val="limits" data-testid="mod-quick-action-limits" class="mq-tile is-violet press${t==='limits'?' on':''}${ok?'':' is-locked'}" style="--d:180ms"><span class="mq-tile-ic"><i data-lucide="shield-ban"></i></span><b>Limits</b><small>${on?'Active':'Pages & features'}</small>${ok?'':'<i data-lucide="lock" class="mq-lock"></i>'}</button>`;
  h=h.replace('</div><section class="mq-panel"',tile+'</div><section class="mq-panel"');
  if(t==='limits') h=h.replace('<section class="mq-panel" data-testid="mod-panel-limits"></section>',`<section class="mq-panel" data-testid="mod-panel-limits">${limPanel(d)}</section>`);
  return h; };
document.addEventListener('click',async e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act^="lim-"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.act, d=modT(); if(!d||!_mod) return;
  const keepReason=()=>{ const r=document.getElementById('mod-lim-reason'), v=r?r.value:''; modPaint(); const r2=document.getElementById('mod-lim-reason'); if(r2) r2.value=v; };
  if(a==='lim-tog'){ const s=_mod.limSel=_mod.limSel||[], k=b.dataset.val, i=s.indexOf(k); if(i<0) s.push(k); else s.splice(i,1); keepReason(); return; }
  if(a==='lim-all'){ const G=LIM_GROUPS.find(x=>x[0]===b.dataset.val); if(!G) return; const s=_mod.limSel=_mod.limSel||[], ks=G[1].map(x=>x[0]), all=ks.every(k=>s.includes(k)); ks.forEach(k=>{ const i=s.indexOf(k); if(all&&i>=0) s.splice(i,1); if(!all&&i<0) s.push(k); }); keepReason(); return; }
  if(a==='lim-save'){ const s=(_mod.limSel||[]).slice(); if(!s.length) return; const until=modUntil('lim'); if(!until) return; const reason=((document.getElementById('mod-lim-reason')||{}).value||'').trim();
    const r=await modRun('staff_set_limits',{target:d.id,lims:{keys:s,until,reason}},['Restricted @'+d.username,s.map(k=>LIM_INFO[k].l).join(', ')]); if(r){ _mod.lim=(r&&r.limits)||{keys:s,until,reason}; } modPaint(); return; }
  if(a==='lim-clear'){ const r=await modRun('staff_set_limits',{target:d.id,lims:null},['Restrictions lifted','@'+d.username+' can use everything again']); if(r){ _mod.lim=null; _mod.limSel=[]; } modPaint(); return; }
},true);
