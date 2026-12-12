/* ---------- P9zzzsz: profiles open full screen on desktop, favorite/disliked artists + games on every profile, profile tabs, history-aware Back (double-tap or hold closes it all) ---------- */
const pfzDesk=()=>matchMedia('(min-width:1024px)').matches;
/* desktop: profiles open full screen; one opened from another profile stays a popup */
{ const _op=openProfile; openProfile=function(tab){ const fresh=!state.profileOpen, from=!!(_sxV&&document.getElementById('sx-root')); const r=_op.apply(this,arguments);
  if(fresh&&!tab&&pfzDesk()&&!from&&!state.pfMax){ state.pfMax=true; state.pfPage='profile'; try{ renderProfile(); }catch(e){} } pftAdd({k:'me',t:'me'}); return r; }; }
{ const _so=sxOpenProfile; sxOpenProfile=function(u){ const from=!!(state.profileOpen||(_sxV&&document.getElementById('sx-root'))); const r=_so.apply(this,arguments);
  if(_sxV&&!from&&pfzDesk()&&sbUser()&&!_sxV.full){ _sxV.full=true; _sxV.pg='profile'; try{ sxRender(); }catch(e){} } return r; }; }

/* favorite + disliked games join the artists strip; other people see both */
function gmfList(v){ return Object.keys(state.gmRate||{}).filter(k=>state.gmRate[k]===v&&GAME_BY_KEY[k]).map(k=>{ const g=GAME_BY_KEY[k]; return {k,n:g.name,logo:g.logo||'',mono:g.mono||g.name.charAt(0),a:g.a||'#9328ff',b:g.b||'#1e1b4b'}; }); }
function gmfStrip(v,ro){ const L=ro||gmfList(v); if(!L.length) return ''; return `<section class="apf-strip gmf-strip" data-testid="${ro?'uprof':'profile'}-${v>0?'favorite':'disliked'}-games"><p class="apf-h"><i data-lucide="${v>0?'gamepad-2':'thumbs-down'}"></i>${v>0?'Favorite games':'Disliked games'}<em>${L.length}</em></p><div class="apf-list no-scrollbar">${L.map(g=>`<div class="apf-it"><button type="button" data-act="game-open" data-key="${esc(g.k)}" class="apf-av gmf-av press" aria-label="${esc(g.n)}" style="background:linear-gradient(135deg,${esc(g.a)},${esc(g.b)})">${g.logo?img(g.logo,'h-full w-full object-cover'):`<b>${esc(g.mono)}</b>`}</button><span class="clamp-1">${esc(g.n)}</span>${ro?'':`<button type="button" data-act="gmf-x" data-k="${esc(g.k)}" class="apf-x press" aria-label="Remove" data-testid="gmf-remove-${esc(g.k)}"><i data-lucide="x"></i></button>`}</div>`).join('')}</div></section>`; }
{ const _pb=profileBodyHtml; profileBodyHtml=function(){ const h=_pb.apply(this,arguments), t=state.profileTab; if(t!=='favorites'&&t!=='disliked') return h; const g=gmfStrip(t==='favorites'?1:-1); if(!g) return h; const i=h.indexOf('</section>'); return h.indexOf('apf-strip')===0&&i>0?h.slice(0,i+10)+g+h.slice(i+10):g+h; }; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act="gmf-x"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); delete state.gmRate[b.dataset.k]; LS.set('treesh_game_rate',state.gmRate); try{ renderProfileBody(); icons(); }catch(x){} try{ sxPublishSoon(); }catch(x){} },true);
{ const _snap=sxSnapshot; sxSnapshot=function(){ const o=_snap.apply(this,arguments); try{ const A=v=>apfList(v).slice(0,40).map(a=>({t:a.t,id:a.id,n:a.n,c:/^https?:/.test(a.img||'')?a.img:''})); const G=v=>gmfList(v).slice(0,40).map(g=>({k:g.k,n:g.n,logo:/^https?:/.test(g.logo)?g.logo:'',mono:g.mono,a:g.a,b:g.b}));
  o.prefs={fa:A(1),da:A(-1),fg:G(1),dg:G(-1)}; }catch(e){} return o; }; }
function pfzArtStrip(v,L){ if(!L||!L.length) return ''; return `<section class="apf-strip" data-testid="uprof-${v>0?'favorite':'disliked'}-artists"><p class="apf-h"><i data-lucide="${v>0?'heart':'thumbs-down'}"></i>${v>0?'Favorite artists & models':'Disliked artists & models'}<em>${L.length}</em></p><div class="apf-list no-scrollbar">${L.map(o=>`<div class="apf-it"><button type="button" ${o.t==='a'?`data-act="artist-open" data-id="${esc(o.id)}"`:`data-act="apf-go" data-id="${esc(o.id)}"`} class="apf-av press" aria-label="${esc(o.n)}">${o.c?img(o.c,'h-full w-full object-cover'):`<b>${esc((o.n||'?').charAt(0))}</b>`}</button><span class="clamp-1">${esc(o.n)}</span></div>`).join('')}</div></section>`; }
{ const _th=sxTabHtml; sxTabHtml=function(d,tab){ const h=_th.apply(this,arguments); if((tab!=='favorites'&&tab!=='disliked')||((d.locked||[]).includes(tab))) return h; const P=(d.data&&d.data.prefs)||{}, f=tab==='favorites'; return pfzArtStrip(f?1:-1,f?P.fa:P.da)+gmfStrip(f?1:-1,f?P.fg:P.dg)+h; }; }
document.addEventListener('click',e=>{ const g=e.target.closest&&e.target.closest('#sx-root [data-act="artist-open"], #sx-root [data-act="game-open"]'); if(g) setTimeout(()=>{ if(_sxV) sxClose(); },0); },true);

/* profile tabs: every profile you open stays a tab; double-press or hold the profile button to see them */
SB_LOCAL.push('treesh_pf_tabs');
state.pft=LS.get('treesh_pf_tabs',[])||[];
function pftSave(){ LS.set('treesh_pf_tabs',state.pft.slice(0,40)); }
function pftAdd(o){ const i=state.pft.findIndex(x=>x.k===o.k), old=i>=0?state.pft.splice(i,1)[0]:{}; state.pft.unshift(Object.assign({},old,o,{at:Date.now()})); state.pft=state.pft.slice(0,40); pftSave(); if(document.getElementById('pft-root')) pftRender(); }
{ const _sr=sxRender; sxRender=function(){ const r=_sr.apply(this,arguments); const d=_sxV&&_sxV.d; if(d&&d.username&&!_sxV.preview) pftAdd({k:'u:'+d.username,t:'u',id:d.username,n:d.display_name||(d.data&&d.data.nickname)||d.username,img:d.avatar_url||''}); return r; }; }
{ const _nv=navigate; navigate=function(view,param){ const r=_nv.apply(this,arguments); if(view==='artist'&&param&&ARTIST_BY_ID[param]){ const a=ARTIST_BY_ID[param]; pftAdd({k:'a:'+param,t:'a',id:String(param),n:a.name,img:a.image||''}); } return r; }; }
const PFT_G=[['me','You','user-round'],['u','People','users-round'],['a','Treesh Icons','sparkles']];
function pftMe(){ const p=state.profile||{}; return {n:p.nickname||p.username||'You',img:p.avatar||'',sub:p.usernameSynced?'@'+p.usernameSynced:'Your profile'}; }
function pftOn(x){ return x.t==='me'?!!state.profileOpen:x.t==='u'?!!(_sxV&&_sxV.d&&_sxV.d.username===x.id):state.view==='artist'&&String(state.param)===x.id; }
function pftCard(x){ const me=x.t==='me'?pftMe():null, n=me?me.n:x.n, im=me?me.img:x.img, sub=me?me.sub:x.t==='u'?'@'+x.id:'Treesh Icon', on=pftOn(x);
  return `<div class="pft-card${on?' is-on':''}" data-testid="pft-tab-${esc(x.k)}"><button type="button" data-act="pft-go" data-k="${esc(x.k)}" class="pft-main press" aria-label="Open ${esc(n)}"><span class="pft-av${x.t==='a'?' is-icon':''}">${im?img(im,'h-full w-full object-cover'):`<b>${esc((n||'?').charAt(0).toUpperCase())}</b>`}</span><span class="pft-tx"><b class="clamp-1">${esc(n)}</b><small class="clamp-1">${on?'<i class="pft-dot"></i>Open now':esc(sub)}</small></span></button>
    <button type="button" data-act="pft-hide" data-k="${esc(x.k)}" class="pft-ib press" aria-label="${x.hid?'Show':'Hide'} tab" title="${x.hid?'Show':'Hide'}" data-testid="pft-hide-${esc(x.k)}"><i data-lucide="${x.hid?'eye':'eye-off'}"></i></button><button type="button" data-act="pft-close" data-k="${esc(x.k)}" class="pft-ib press" aria-label="Close tab" title="Close" data-testid="pft-close-${esc(x.k)}"><i data-lucide="x"></i></button></div>`; }
let _pftHid=false;
function pftHtml(){ const L=state.pft, vis=L.filter(x=>!x.hid), hid=L.filter(x=>x.hid);
  const groups=PFT_G.map(([t,l,ic])=>{ const g=vis.filter(x=>x.t===t); return g.length?`<section class="pft-g" data-testid="pft-group-${t}"><p class="pft-gh"><i data-lucide="${ic}"></i>${l}<em>${g.length}</em>${g.length>1?`<button type="button" data-act="pft-close-g" data-k="${t}" class="pft-gx press" data-testid="pft-close-group-${t}">Close all</button>`:''}</p><div class="pft-list">${g.map(pftCard).join('')}</div></section>`:''; }).join('');
  return `<div class="pft-bd" data-act="pft-off"></div><div class="pft-panel" role="dialog" aria-modal="true" aria-label="Profile tabs" data-testid="pft-panel"><div class="pft-hd"><span class="pft-hic"><i data-lucide="layers"></i></span><div class="min-w-0 flex-1"><b>Profile tabs</b><small>${vis.length} open${hid.length?` \u00b7 ${hid.length} hidden`:''}</small></div>${L.length?`<button type="button" data-act="pft-clear" class="pft-clear press" data-testid="pft-close-all">Close all</button>`:''}<button type="button" data-act="pft-off" class="pft-ib press" aria-label="Close" data-testid="pft-dismiss"><i data-lucide="x"></i></button></div>
  <div class="pft-scroll soft-scroll">${groups||`<div class="pft-empty" data-testid="pft-empty"><i data-lucide="layers"></i><p>No profile tabs yet</p><small>Every profile you open, yours, friends\u2019 or Treesh Icons, shows up here.</small></div>`}
  ${hid.length?`<button type="button" data-act="pft-hid" class="pft-hidt press" aria-expanded="${_pftHid}" data-testid="pft-hidden-toggle"><i data-lucide="${_pftHid?'chevron-up':'chevron-down'}"></i>Hidden tabs<em>${hid.length}</em></button>${_pftHid?`<div class="pft-list is-hid">${hid.map(pftCard).join('')}</div>`:''}`:''}</div></div>`; }
function pftRender(){ let r=document.getElementById('pft-root'); if(!r) return; r.innerHTML=pftHtml(); icons(); }
function pftOpen(){ if(document.getElementById('pft-root')) return; const r=document.createElement('div'); r.id='pft-root'; r.className='is-in'; r.setAttribute('data-testid','pft-root'); document.body.appendChild(r); pftRender(); }
function pftClose(){ const r=document.getElementById('pft-root'); if(!r) return; r.classList.add('is-out'); setTimeout(()=>r.remove(),260); }
function pftGo(k){ const x=state.pft.find(y=>y.k===k); if(!x) return; pftClose();
  if(x.t==='me'){ if(_sxV) sxClose(); if(!state.profileOpen) openProfile(); }
  else if(x.t==='u'){ if(state.profileOpen) closeProfile(true); sxOpenProfile(x.id); }
  else { if(_sxV) sxClose(); navigate('artist',x.id); } }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('#pft-root [data-act]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation(); const a=t.dataset.act, k=t.dataset.k;
  if(a==='pft-off') return pftClose(); if(a==='pft-go') return pftGo(k);
  if(a==='pft-hide'){ const x=state.pft.find(y=>y.k===k); if(x){ x.hid=!x.hid; pftSave(); } return pftRender(); }
  if(a==='pft-close'){ state.pft=state.pft.filter(y=>y.k!==k); pftSave(); return pftRender(); }
  if(a==='pft-close-g'){ state.pft=state.pft.filter(y=>y.t!==k||y.hid); pftSave(); return pftRender(); }
  if(a==='pft-clear'){ state.pft=[]; pftSave(); return pftRender(); }
  if(a==='pft-hid'){ _pftHid=!_pftHid; return pftRender(); } },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.getElementById('pft-root')){ e.preventDefault(); e.stopImmediatePropagation(); pftClose(); } },true);
BK_LIST.unshift(['pft',()=>!!document.getElementById('pft-root'),()=>pftClose()]);
/* profile button: second press within .45s, or a 3s hold, opens the tabs */
{ let last=0, hold=null, held=false, pfOpenedBy=false; const PB='[data-act="open-profile"], [data-testid="mobile-nav-profile"], [data-testid="sidebar-profile-button"]';
  window.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest(PB); if(!b||b.closest('#profile-panel, #sx-root, #pft-root')) return; if(held){ held=false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    const now=Date.now(); if(now-last<450){ const shut=!pfOpenedBy; last=0; e.preventDefault(); e.stopImmediatePropagation(); if(shut){ const c=()=>{ if(state.profileOpen) try{ closeProfile(); }catch(x){} }; c(); setTimeout(c,120); setTimeout(c,400); } pftOpen(); return; } last=now; pfOpenedBy=!!state.profileOpen; },true);
  document.addEventListener('pointerdown',e=>{ const b=e.target.closest&&e.target.closest(PB); if(!b||b.closest('#profile-panel, #sx-root, #pft-root')) return; clearTimeout(hold); held=false; b.classList.add('pft-holding'); hold=setTimeout(()=>{ held=true; setTimeout(()=>{ held=false; },700); b.classList.remove('pft-holding'); try{ navigator.vibrate&&navigator.vibrate(12); }catch(x){} pftOpen(); },3000); },true);
  ['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,e=>{ if(t==='pointerleave'&&!(e.target.matches&&e.target.matches(PB))) return; clearTimeout(hold); document.querySelectorAll('.pft-holding').forEach(n=>n.classList.remove('pft-holding')); },true));
  document.addEventListener('contextmenu',e=>{ if(e.target.closest&&e.target.closest(PB)) e.preventDefault(); },true); }

/* Back follows your real history; double-tap or hold closes the whole thing */
{ const _sh=setHash; setHash=function(view,param){ const h=param?`#/${view}/${param}`:`#/${view}`; if(location.hash===h) return; const d=((history.state&&history.state.trNav)||0)+1; history.pushState({trNav:d},'',h); }; }
const pfzCanBack=()=>!!(history.state&&history.state.trNav>0);
const BKX_SEL='[data-act="back"],[data-act="pl-back"],[data-act="md-back"],[data-act="sx-close"][aria-label="Back"],[data-act="nt-prefs-back"],[data-act="nt-close"][aria-label="Back"],[data-testid="notifications-back-btn"]';
function bkxAll(b){ if(b.closest('#sx-root')){ try{ _sxStk=[]; }catch(e){} sxClose(); return; } if(b.closest('#nt-root')){ ntcClose(); return; } const h=mkHome(); if(state.view!==h) navigate(h); }
{ let last=0, lastEl=null, hold=null, held=false, bkxT=null;
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest(BKX_SEL); if(!b) return;
    if(held){ held=false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    const now=Date.now(), same=lastEl&&(lastEl===b||lastEl.dataset.act===b.dataset.act); if(same&&now-last<380){ last=0; lastEl=null; clearTimeout(bkxT); e.preventDefault(); e.stopImmediatePropagation(); bkxAll(b); return; } last=now; lastEl=b;
    const a=b.dataset.act; if(a==='back'||a==='pl-back'||a==='md-back'){ e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(bkxT); bkxT=setTimeout(()=>{ lastEl=null; bkxOne(a); },300); } },true);
  function bkxOne(a){ if(pfzCanBack()) history.back(); else if(a==='back') navigate(state.view==='artist'?'artists':mkHome()); else if(a==='md-back'){ state.iconsTab='models'; navigate('artists'); } else { const o=state.plOrigin||'library'; if(o==='profile'){ navigate('library'); openProfile('playlists'); } else navigate(o==='playlists'?'playlists':'library'); } }
  document.addEventListener('pointerdown',e=>{ const b=e.target.closest&&e.target.closest(BKX_SEL); if(!b) return; clearTimeout(hold); hold=setTimeout(()=>{ held=true; clearTimeout(bkxT); try{ navigator.vibrate&&navigator.vibrate(10); }catch(x){} bkxAll(b); },650); },true);
  ['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,e=>{ if(t==='pointerleave'&&!(e.target.matches&&e.target.matches(BKX_SEL))) return; clearTimeout(hold); },true)); }

/* desktop settings: tabs on one line, frosted once they stick */
addEventListener('scroll',()=>{ const b=document.querySelector('[data-testid="settings-tabs"]'); if(!b) return; const top=parseFloat(getComputedStyle(b).top)||0; b.classList.toggle('is-stuck',b.getBoundingClientRect().top<=top+1&&scrollY>40); },{passive:true});
