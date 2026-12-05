/* ---------- P9zzzo: pages always open at the top (also after a modal), What's New comes back whenever a page or player gets new things, smooth desktop player open + full screen button ---------- */
const _nav9zzzo=navigate; navigate=function(view){ const from=state.view, r=_nav9zzzo.apply(this,arguments); if(state.view!==from||view==='instrum'){ _scrollLockY=0; try{ if(!_locked) window.scrollTo(0,0); }catch(e){} } return r; };

/* What's New: a page counts as seen only for the exact set of updates the person looked at */
function wnSig(id){ const w=WHATS_NEW[id]; if(!w) return ''; const s=(w.v||0)+'|'+(w.date||'')+'|'+(w.items||[]).map(i=>i.title).join('~'); let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return 'h'+(h>>>0).toString(36); }
wnUnseen=function(id){ if(state.whatsNewOff||!state.profile||!WHATS_NEW[id]) return false; return ((state.seenWN||{})[id])!==wnSig(id); };
wnMarkSeen=function(id){ if(!WHATS_NEW[id]) return; state.seenWN=state.seenWN||{}; const g=wnSig(id); if(state.seenWN[id]===g) return; state.seenWN[id]=g; LS.set('treesh_seen_whatsnew',state.seenWN); };
(function(){ const P=WHATS_NEW.player; if(P){ P.v=(P.v||0)+1; P.date='December 12, 2026'; P.sub='Smoother, smarter and more yours.';
  P.items=[{icon:'list-music',title:'Swipe the queue away',desc:'Swipe or slide the queue to the right to close it. The player follows your finger back.'},
    {icon:'radio',title:'Discovery that fits the song',desc:'Similar tracks, more of the same genre, featured spots, writing and mix credits right in the queue.'},
    {icon:'info',title:'Details and playlists inside the player',desc:'Song details and Add to playlist now slide in from the right, just like the queue.'},
    {icon:'mic-vocal',title:'Lyrics spotlight header',desc:'Big cover, the full title and singer pills with photos above the lyrics. Turn it on in Style.'},
    {icon:'maximize-2',title:'Full screen on desktop',desc:'One tap fills the whole window with the player.'}].concat(P.items||[]).slice(0,9); }
  const S=WHATS_NEW.settings; if(S){ S.v=(S.v||0)+1; S.date='__TREESH_BUILD_DATE__'; S.items=[{icon:'badge-info',title:'Version 3.69',desc:'See your Treesh version in System & About.'}].concat(S.items||[]).slice(0,8); } })();

/* desktop player: no slide from full screen into the docked spot on open; optional full screen */
state.npFull=LS.get('treesh_np_full',false);
function dnpFullBtn(){ const on=!!state.npFull; return `<button type="button" data-act="dnp-full" data-testid="np-fullscreen-toggle" aria-pressed="${on}" aria-label="${on?'Exit full screen':'Full screen'}" title="${on?'Exit full screen':'Full screen'}" class="dnp-fullb press"><i data-lucide="${on?'minimize-2':'maximize-2'}"></i></button>`; }
function dnpFullMount(r){ if(!r.classList.contains('dnp')||r.querySelector('[data-testid="np-fullscreen-toggle"]')) return; const st=r.querySelector('.np9-top [data-testid="np-style-btn"]');
  if(st) st.insertAdjacentHTML('beforebegin',dnpFullBtn()); else { const row=r.querySelector('.np9-top > .relative'); if(row) row.insertAdjacentHTML('beforeend',dnpFullBtn()); } icons(); }
function dnpFullToggle(){ state.npFull=!state.npFull; LS.set('treesh_np_full',state.npFull); const r=npiRoot(); if(!r) return;
  r.classList.add('dnp-anim'); r.classList.toggle('dnp-full',!!state.npFull); document.documentElement.classList.toggle('dnp-full-on',!!state.npFull); clearTimeout(window._dnpFullT); window._dnpFullT=setTimeout(()=>{ const x=npiRoot(); if(x) x.classList.remove('dnp-anim'); try{ if(typeof nqGeom==='function'&&state.queueOpen) nqGeom(); const h=document.getElementById('npx'); if(h&&NPX.kind) nqGeom(h); }catch(e){} },640);
  r.querySelectorAll('[data-testid="np-fullscreen-toggle"]').forEach(b=>{ b.outerHTML=dnpFullBtn(); }); icons(); }
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="dnp-full"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); dnpFullToggle(); },true);
const _rnp9zzzo=renderNP; renderNP=function(){ const res=_rnp9zzzo.apply(this,arguments);
  try{ const r=npiRoot(); if(r&&!r.querySelector(':scope > .np-wm')) r.insertAdjacentHTML('beforeend','<div class="np-wm" aria-hidden="true" data-testid="np-watermark"><img src="icons/icon-192.png" alt="" width="20" height="20" decoding="async"><span>Treesh Music</span></div>'); if(r){ const d=r.classList.contains('dnp'); r.classList.toggle('dnp-full',d&&!!state.npFull); document.documentElement.classList.toggle('dnp-full-on',d&&!!state.npFull&&state.npOpen); if(d){ dnpFullMount(r); if(!r.classList.contains('dnp-set')) requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(r.isConnected) r.classList.add('dnp-set'); })); } } }catch(e){ console.warn('dnpfull',e); }
  return res; };
const _cnp9zzzo=closeNP; closeNP=function(){ document.documentElement.classList.remove('dnp-full-on'); return _cnp9zzzo.apply(this,arguments); };
