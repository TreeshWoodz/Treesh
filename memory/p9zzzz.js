/* ---------- P9zzzz: share links. Guests (no profile yet) listen first; the welcome comes back when they close the player, skip songs or leave the shared page, then a gentle sign-up reminder (snoozes 15 min). Tab title follows what you're viewing ---------- */
SB_LOCAL.push('treesh_gs');
const GS_SNOOZE=15*60e3;
const _gs=(()=>{ if(state.profile) return null; const q=new URLSearchParams(location.search), h=location.hash||''; let kind=null, id=null, m;
  if(q.get('song')){ kind=q.get('view')==='details'?'page':'song'; id=q.get('song'); }
  else if(q.get('artist')){ kind='artist'; id=q.get('artist'); }
  else if(q.get('u')){ kind='u'; id=String(q.get('u')).replace(/^@+/,'').toLowerCase(); }
  else if((m=h.match(/^#\/song\/([^/?#]+)/))){ kind='page'; id=decodeURIComponent(m[1]); }
  else if((m=h.match(/^#\/artist\/([^/?#]+)/))){ kind='artist'; id=decodeURIComponent(m[1]); }
  if(!kind) return null; let view=null, param=null; if(kind==='page'){ view='song'; param=id; } else if(kind==='artist'){ view='artist'; param=id; } else { try{ const ph=parseHash(); view=ph.view; param=ph.param||null; }catch(e){} }
  return {kind,id,on:true,shown:false,view,param,pend:null}; })();
(function(){ try{ const q=new URLSearchParams(location.search); let h=null;
  if(q.get('song')&&q.get('view')==='details'){ h='#/song/'+encodeURIComponent(q.get('song')); q.delete('song'); q.delete('view'); }
  else if(q.get('artist')){ h='#/artist/'+encodeURIComponent(q.get('artist')); q.delete('artist'); }
  if(h) history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+h); }catch(e){} })();
function shareUrl(k,id){ const b=/(^|\.)treesh\.app$/.test(location.hostname)?SB_HOME:location.origin+location.pathname.replace(/\/studio\/[^/]*$/,'/'); return k==='page'?b+'?song='+encodeURIComponent(id)+'&view=details':k==='artist'?b+'?artist='+encodeURIComponent(id):k==='u'?b+'?u='+encodeURIComponent(id):b+'?song='+encodeURIComponent(id); }

const gsActive=()=>!!(_gs&&_gs.on&&!state.profile);
const gsRemindOn=()=>{ const g=LS.get('treesh_gs',null); return !!(g&&g.on&&!sbUser()&&state.profile); };
function gsOnRoute(){ if(!_gs||_gs.view==null) return true; return state.view===_gs.view&&String(state.param||'')===String(_gs.param||''); }
function gsWelcome(pend){ _gs.pend=pend||null; if(document.querySelector('#modal [data-ob-shell]')) return; _gs.shown=true; _gs.anim=true; onboard={step:0,nick:'',bday:'',avatar:''}; renderOnboarding(); }
function gsGate(pend){ if(gsActive()){ gsWelcome(pend); return true; } if(gsRemindOn()) gsRemind(); return false; }
function gsDone(){ if(!_gs||!_gs.on) return; _gs.on=false; LS.set('treesh_gs',{on:1,snooze:0}); const f=_gs.pend; _gs.pend=null; if(f) setTimeout(()=>{ try{ f(); }catch(e){} setTimeout(dtSync,60); },380); }

/* welcome: not on arrival from a share link; slides back in when they try to leave */
const _rob9zzzz=renderOnboarding; renderOnboarding=function(){ if(gsActive()&&!_gs.shown) return; const r=_rob9zzzz.apply(this,arguments);
  if(_gs&&_gs.anim){ _gs.anim=false; const sh=document.querySelector('#modal [data-ob-shell]'); if(sh){ sh.classList.remove('np-entering'); sh.classList.add('gs-in'); } } return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="ob-skip"],[data-act="ob-finish"]'); if(b&&_gs&&_gs.on) setTimeout(()=>{ if(state.profile) gsDone(); },0); });

/* gates */
let _gsPass=false;
const _ps9zzzz=playSong; playSong=function(song){ const a=arguments, self=this, cs=curSong(); if(cs&&song&&song.id!==cs.id&&gsGate(()=>{ _gsPass=true; try{ _ps9zzzz.apply(self,a); }finally{ _gsPass=false; } })) return; _gsPass=true; try{ return _ps9zzzz.apply(this,arguments); }finally{ _gsPass=false; } };
const _cnp9zzzz=closeNP; closeNP=function(){ const a=arguments, self=this;
  if(gsGate(()=>_cnp9zzzz.apply(self,a))){ const r=document.querySelector('#np [data-np-root]'); if(r){ r.style.transition='transform .5s cubic-bezier(.2,.8,.2,1)'; r.style.transform=''; setTimeout(()=>{ r.style.transition=''; r.style.willChange=''; },520); } return; }
  const x=_cnp9zzzz.apply(this,arguments); dtSync(); return x; };
const _dmi9zzzz=dismissMini; dismissMini=function(){ const a=arguments, self=this; if(gsGate(()=>_dmi9zzzz.apply(self,a))){ try{ renderMini(); }catch(e){} return; } return _dmi9zzzz.apply(this,arguments); };
const _nt9zzzz=nextTrack; nextTrack=function(manual){ const a=arguments, self=this; if(manual&&gsGate(()=>{ _gsPass=true; try{ _nt9zzzz.apply(self,a); }finally{ _gsPass=false; } })) return;
  _gsPass=true; try{ return _nt9zzzz.apply(this,arguments); }finally{ _gsPass=false; } };
const _pt9zzzz=prevTrack; prevTrack=function(){ const a=arguments, self=this; if((audio.currentTime||0)<=3&&state.queue.length>1&&gsGate(()=>{ _gsPass=true; try{ _pt9zzzz.apply(self,a); }finally{ _gsPass=false; } })) return;
  _gsPass=true; try{ return _pt9zzzz.apply(this,arguments); }finally{ _gsPass=false; } };
const _li9zzzz=loadIndex; loadIndex=function(i,list){ const q=list||state.queue, cs=curSong(), to=q&&q[i];
  if(!_gsPass&&cs&&to&&to.id!==cs.id&&!audio.ended){ const a=arguments, self=this; if(gsGate(()=>{ _gsPass=true; try{ _li9zzzz.apply(self,a); try{ renderQueue(); }catch(e){} }finally{ _gsPass=false; } })) return; }
  return _li9zzzz.apply(this,arguments); };
const _nav9zzzz=navigate; navigate=function(view,param){ const a=arguments, self=this;
  if(_gs&&_gs.view!=null&&!(view===_gs.view&&String(param||'')===String(_gs.param||''))&&gsGate(()=>_nav9zzzz.apply(self,a))) return;
  return _nav9zzzz.apply(this,arguments); };
const _os9zzzz=openSearch; openSearch=function(){ const a=arguments, self=this; if(gsGate(()=>_os9zzzz.apply(self,a))) return; return _os9zzzz.apply(this,arguments); };
const _opf9zzzz=openProfile; openProfile=function(){ const a=arguments, self=this; if(gsGate(()=>_opf9zzzz.apply(self,a))) return; return _opf9zzzz.apply(this,arguments); };
const _sxo9zzzz=sxOpenProfile; sxOpenProfile=function(u){ const a=arguments, self=this; const un=String(u||'').replace(/^@+/,'').toLowerCase();
  if(!(_gs&&_gs.kind==='u'&&un===_gs.id&&!_gs.uSeen)&&gsGate(()=>_sxo9zzzz.apply(self,a))) return; if(_gs&&_gs.kind==='u'&&un===_gs.id) _gs.uSeen=true; return _sxo9zzzz.apply(this,arguments); };
const _sxc9zzzz=sxClose; sxClose=function(){ const a=arguments, self=this; if(_gs&&_gs.kind==='u'&&gsActive()&&gsGate(()=>_sxc9zzzz.apply(self,a))) return; const r=_sxc9zzzz.apply(this,arguments); dtSync(); return r; };
const _rv9zzzz=renderView; renderView=function(){ const r=_rv9zzzz.apply(this,arguments);
  if(gsActive()&&_gs.view!=null&&!gsOnRoute()) gsWelcome(null);
  dtSync(); return r; };

/* the gentle reminder (after the first welcome): dismiss = snooze 15 minutes, then it comes back */
function gsRemind(){ if(!gsRemindOn()) return; const g=LS.get('treesh_gs',{}); if(Date.now()<(+g.snooze||0)||document.getElementById('gsr-root')) return;
  const r=document.createElement('div'); r.id='gsr-root'; r.className='gsr';
  r.innerHTML=`<div class="gsr-card" role="status" aria-live="polite" data-testid="guest-reminder"><span class="gsr-logo" aria-hidden="true"><img src="icons/icon-192.png" alt="" draggable="false"></span><div class="gsr-t"><b>Make Treesh yours</b><small>Create a free account to keep your likes, playlists and Starlites on every device.</small></div><button type="button" data-act="gsr-signup" class="gsr-cta press" data-testid="guest-reminder-signup">Sign up</button><button type="button" data-act="gsr-close" class="gsr-x press" aria-label="Dismiss" data-testid="guest-reminder-dismiss"><i data-lucide="x"></i></button></div>`;
  document.body.appendChild(r); icons(); gsrPos(); requestAnimationFrame(()=>r.classList.add('on')); }
function gsrPos(){ const r=document.getElementById('gsr-root'); if(!r) return; let top=window.innerHeight; ['#mobile-nav','[data-mini-root]'].forEach(q=>{ const el=document.querySelector(q); if(!el) return; const b=el.getBoundingClientRect(); if(b.height&&b.width&&getComputedStyle(el).display!=='none'&&b.top<top&&b.bottom>window.innerHeight-260) top=b.top; }); r.style.bottom=Math.max(12,window.innerHeight-top+10)+'px'; }
window.addEventListener('resize',gsrPos);
const _rmg9zzzz=renderMini; renderMini=function(){ const x=_rmg9zzzz.apply(this,arguments); setTimeout(gsrPos,40); setTimeout(gsrPos,480); return x; };
function gsRemindClose(snooze){ const r=document.getElementById('gsr-root'); if(snooze) LS.set('treesh_gs',Object.assign(LS.get('treesh_gs',{on:1}),{snooze:Date.now()+GS_SNOOZE})); if(!r) return; r.classList.remove('on'); r.classList.add('is-out'); setTimeout(()=>r.remove(),360); }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="gsr-close"],[data-act="gsr-signup"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  gsRemindClose(true); if(b.dataset.act==='gsr-signup') sbAuthOpen('signup'); },true);
setInterval(()=>{ if(document.hidden||!gsRemindOn()) { if(!gsRemindOn()) gsRemindClose(false); return; } if(document.querySelector('#modal [data-ob-shell]')) return; const g=LS.get('treesh_gs',{}); if(+g.snooze&&Date.now()>=+g.snooze) gsRemind(); },20000);

/* browser tab title = what you're looking at */
function dtSync(){ let t=null; try{
  const d=typeof _sxV!=='undefined'&&_sxV&&_sxV.d;
  if(d&&d.username) t=(d.display_name||(d.data&&d.data.nickname)||d.username)+' (@'+d.username+')';
  else if(state.npOpen&&curSong()){ const s=curSong(); t=s.title+' \u00b7 '+s.artist; }
  else if(state.view==='song'&&SONG_BY_ID[state.param]){ const s=SONG_BY_ID[state.param]; t=s.title+' \u00b7 '+s.artist; }
  else if(state.view==='artist'&&ARTIST_BY_ID[state.param]) t=ARTIST_BY_ID[state.param].name; }catch(e){}
  const v=t?t+' | Treesh':'Treesh'; if(document.title!==v) document.title=v; }
const _rnp9zzzz=renderNP; renderNP=function(){ const r=_rnp9zzzz.apply(this,arguments); dtSync(); return r; };
const _rmi9zzzz=renderMini; renderMini=function(){ const r=_rmi9zzzz.apply(this,arguments); dtSync(); return r; };
const _sxr9zzzz=sxRender; sxRender=function(){ const r=_sxr9zzzz.apply(this,arguments); dtSync(); return r; };
