/* ---------- P9zzz: no What's New / Eco popups (quiet per-page What's New button that hides once viewed) + Auto theme + swipe-away keeps your spot ---------- */
wnMaybeAuto=function(){};
ecoNotice=function(){};
const _wnU9zzz=wnUnseen; wnUnseen=function(id){ return !state.whatsNewOff&&!!state.profile&&_wnU9zzz(id); };
const WN_PAGES={library:1,artists:1,instrum:1,game:1,settings:1};
function wnShort(d){ const t=Date.parse(d||''); return t?new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'}):''; }
const wnX=(id,cls,sfx)=>`<button type="button" data-act="wn-dismiss" data-id="${id}" class="${cls} press" data-testid="wn-dismiss-${id}${sfx||''}" aria-label="Dismiss What's new" title="Dismiss"><i data-lucide="x"></i></button>`;
function wnPillHtml(id,cls,sfx){ const w=WHATS_NEW[id], n=(w.items||[]).length, d=wnShort(w.date);
  return `<div class="wnp-row ${cls||''}" data-wn-host="${id}"><div class="wnp"><button type="button" data-act="wn-show" data-id="${id}" class="wnp-main press" data-testid="wn-pill-${id}${sfx||''}" aria-label="What's new in ${esc(w.title)}"><span class="wnp-ic" aria-hidden="true"><i data-lucide="sparkles"></i><span class="wnp-dot"></span></span><span class="wnp-t"><b>What's new</b><small>${n} update${n===1?'':'s'}${d?' \u00b7 '+esc(d):''}</small></span><i data-lucide="chevron-right" class="wnp-go" aria-hidden="true"></i></button><span class="wnp-sep" aria-hidden="true"></span>${wnX(id,'wnp-x',sfx)}</div></div>`; }
function wnBtnHtml(id,cls){ return `<span class="wnb-grp ${cls||''}" data-wn-host="${id}"><button type="button" data-act="wn-show" data-id="${id}" class="wnb press" data-testid="wn-btn-${id}" aria-label="What's new" title="What's new"><i data-lucide="sparkles"></i><span class="wnp-dot" aria-hidden="true"></span></button>${wnX(id,'wnb-x')}</span>`; }
function wnPagePill(){ const v=document.getElementById('view'), id=state.view; if(!v||!WN_PAGES[id]||!WHATS_NEW[id]||!wnUnseen(id)||v.querySelector('[data-wn-host]')) return; v.insertAdjacentHTML('afterbegin',wnPillHtml(id)); icons(); }
function wnPlayerBtn(){ const c=document.querySelector('#np [data-testid="now-playing-close-button"]'); if(!c||!wnUnseen('player')||c.parentElement.querySelector('[data-wn-host]')) return; c.insertAdjacentHTML('afterend',wnBtnHtml('player','np-wnb')); icons(); }
function wnLsBtn(){ const c=document.querySelector('[data-ls-root] [data-testid="ls-close"]'); if(!c||!wnUnseen('lyricstudio')||c.parentElement.querySelector('[data-wn-host]')) return; c.insertAdjacentHTML('afterend',wnBtnHtml('lyricstudio','lsx-wnb')); const h=c.closest('.lsx-head'); if(h) h.insertAdjacentHTML('afterend',wnPillHtml('lyricstudio','lsx-wnstrip','-strip')); icons(); }
const _rv9zzz=renderView; renderView=function(){ const r=_rv9zzz.apply(this,arguments); try{ wnPagePill(); }catch(e){} return r; };
const _rnp9zzz=renderNP; renderNP=function(){ const r=_rnp9zzz.apply(this,arguments); try{ wnPlayerBtn(); }catch(e){} return r; };
const _rls9zzz=renderLS; renderLS=function(){ const r=_rls9zzz.apply(this,arguments); try{ wnLsBtn(); }catch(e){} return r; };
function wnHideHosts(id){ document.querySelectorAll(`[data-wn-host="${id}"]`).forEach(el=>{ el.classList.add('is-out'); setTimeout(()=>el.remove(),240); }); }
function wnShow(id){ if(!WHATS_NEW[id]) return; wnOpen(id); wnMarkSeen(id); wnRefreshBadges(id); wnHideHosts(id);
  const m=document.querySelector('#modal [data-testid="wn-disable"]'); if(m) m.textContent="Hide What's New buttons"; }
function wnDismiss(id){ if(!WHATS_NEW[id]) return; wnMarkSeen(id); wnRefreshBadges(id); wnHideHosts(id); }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="wn-show"],[data-act="wn-dismiss"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const id=b.getAttribute('data-id'); b.dataset.act==='wn-dismiss'?wnDismiss(id):wnShow(id); },true);
function wnAllHosts(){ document.querySelectorAll('[data-wn-host]').forEach(el=>el.remove()); wnRefreshBadges(); try{ wnPagePill(); wnPlayerBtn(); wnLsBtn(); }catch(e){} }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="toggle-whatsnew"],[data-act="wn-disable"]'); if(b) setTimeout(()=>{ try{ renderShell(); }catch(x){} wnAllHosts(); },0); });
const _vSet9zzz=viewSettings; viewSettings=function(){ return _vSet9zzz.apply(this,arguments).replace("What's New popups","What's New buttons").replace('Show a quick recap of new features the first time you open each page','Show a small What\u2019s New button on pages and players that got new features'); };
(function(){ const e=SETTINGS_INDEX.find(x=>x.id==='whatsnew'); if(e){ e.label="What's New buttons"; e.desc='A small button on pages with new features. It hides once you look'; e.kw+=' button indicator badge'; } })();

/* Auto theme: follow the device's light / dark setting, live */
const _thMQ=window.matchMedia?matchMedia('(prefers-color-scheme: light)'):null;
const thSys=()=>_thMQ&&_thMQ.matches?'light':'dark', thAuto=()=>LS.get('treesh_theme','dark')==='auto';
if(thAuto()||state.theme==='auto') state.theme=thSys();
function thRepaint(){ applyTheme(); try{ renderShell(); renderView(); renderMini(); if(state.npOpen) renderNP(); }catch(e){} }
function thSetAuto(){ LS.set('treesh_theme','auto'); state.theme=thSys(); thRepaint(); toast('Auto mode on','Follows your device \u00b7 '+(state.theme==='light'?'light':'dark')+' right now', {star:false}); }
if(_thMQ){ const f=()=>{ if(!thAuto()) return; const t=thSys(); if(state.theme===t) return; state.theme=t; thRepaint(); }; _thMQ.addEventListener?_thMQ.addEventListener('change',f):_thMQ.addListener(f); }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="set-theme"][data-val="auto"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); thSetAuto(); },true);
function thBtn(v,label,ic,on){ return `<button data-act="set-theme" data-val="${v}" data-testid="theme-${v}-button" aria-pressed="${on}" class="press flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${on?'bg-[color:var(--treesh-purple)] text-white glow-purple':'text-white/60 hover:text-white'}"><i data-lucide="${ic}" style="width:16px;height:16px"></i>${label}</button>`; }
function thToggleHtml(){ const a=thAuto(); return `<div class="flex gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-1" data-testid="theme-toggle">${thBtn('dark','Dark','moon',!a&&state.theme!=='light')}${thBtn('light','Light','sun',!a&&state.theme==='light')}${thBtn('auto','Auto','sun-moon',a)}</div>`; }
const _vSetTh9zzz=viewSettings; viewSettings=function(){ const h=_vSetTh9zzz.apply(this,arguments), i=h.indexOf('data-testid="theme-toggle"'); if(i<0) return h;
  const st=h.lastIndexOf('<div',i); let d=0, j=st; const re=/<\/?div\b/g; re.lastIndex=st; let m; while((m=re.exec(h))){ d+=m[0]==='<div'?1:-1; if(!d){ j=h.indexOf('>',m.index)+1; break; } }
  return h.slice(0,st)+thToggleHtml()+h.slice(j); };

/* Swiping the mini player away keeps your spot: play that song again and it picks up there */
SB_LOCAL.push('treesh_park');
const _dm9zzz=dismissMini; dismissMini=function(){ const s=curSong(), t=audio.currentTime||0, d=audio.duration||0;
  const r=_dm9zzz.apply(this,arguments);
  if(s&&t>3&&!(d&&isFinite(d)&&d-t<5)) LS.set('treesh_park',{id:s.id,t:Math.round(t*10)/10,at:Date.now()}); return r; };
const _ps9zzz=playSong; playSong=function(song){ const pk=LS.get('treesh_park',null); const r=_ps9zzz.apply(this,arguments);
  if(pk&&song){ try{ localStorage.removeItem('treesh_park'); }catch(e){}
    if(pk.id===song.id&&Date.now()-(+pk.at||0)<30*864e5&&+pk.t>3){ const t=+pk.t; try{ seekTo(t); }catch(e){ try{ audio.currentTime=t; }catch(x){} } toast('Picking up where you left off',song.title+' \u00b7 '+fmt(t),{star:false}); } }
  return r; };
