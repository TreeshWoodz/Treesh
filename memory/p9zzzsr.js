/* ---------- P9zzzsr: double-tap / double-click parts of your own profile to jump straight to editing them ---------- */
function pfqKind(t){ if(!t||!t.closest||state.settingsEditProfile||document.getElementById('sp-ed')||Date.now()-((typeof spEdOpen!=='undefined'&&spEdOpen._t)||0)<600) return null; if(document.documentElement.classList.contains('mk-on')||t.closest('#sp-ed,.stk-item,[data-stk-id]')) return null;
  const P=t.closest('#profile-panel [data-testid="settings-profile"], #profile-panel #profile-scroll'); if(!P||!document.querySelector('#profile-panel [data-testid="settings-profile"]')) return null;
  if(t.closest('[data-testid="profile-status-badge"]')) return 'status';
  if(t.closest('[data-testid="profile-song-title"],[data-testid="profile-song-toggle"],[data-testid="profile-visitor-song-player"],[data-testid^="profile-song"]')) return 'song';
  if(t.closest('button,a,input,textarea,select,label')) return null;
  if(t.closest('[data-testid="settings-profile-name"]')) return 'name';
  if(t.closest('[data-testid="settings-profile-bio"]')) return 'bio';
  const av=t.closest('[data-testid="settings-profile"] .-mt-12 > :first-child'); if(av) return 'pic';
  if(t.closest('[data-testid="profile-banner"]')) return 'banner';
  return null; }
function pfqGo(k){ try{ navigator.vibrate&&navigator.vibrate(8); }catch(e){}
  if(k==='status'||k==='song'){ spEdOpen(k); return; }
  state.settingsEditProfile=true; state._pfDraft=null; pfRerender();
  setTimeout(()=>{ const q=s=>document.querySelector(s);
    const el=k==='name'?q('#set-nick'):k==='bio'?q('[data-testid="settings-bio-input"]'):k==='pic'?(q('#set-avatar-input')||{}).closest&&q('#set-avatar-input').closest('.-mt-12'):q('[data-testid="profile-banner-edit"]');
    if(!el) return; el.scrollIntoView({block:'center',behavior:'smooth'});
    if(el.matches('input,textarea')){ el.focus({preventScroll:true}); try{ const n=el.value.length; el.setSelectionRange(n,n); }catch(e){} }
    el.classList.remove('pfq-pulse'); void el.offsetWidth; el.classList.add('pfq-pulse'); setTimeout(()=>el.classList.remove('pfq-pulse'),1600); },80); }
document.addEventListener('dblclick',e=>{ const k=pfqKind(e.target); if(!k) return; e.preventDefault(); e.stopPropagation(); try{ getSelection().removeAllRanges(); }catch(x){} pfqGo(k); },true);
let _pfqT=null;
document.addEventListener('pointerup',e=>{ if(e.pointerType!=='touch') return; const k=pfqKind(e.target); if(!k){ _pfqT=null; return; } const now=performance.now();
  if(_pfqT&&_pfqT.k===k&&now-_pfqT.t<320&&Math.hypot(e.clientX-_pfqT.x,e.clientY-_pfqT.y)<28){ _pfqT=null; e.preventDefault(); pfqGo(k); return; }
  _pfqT={k,t:now,x:e.clientX,y:e.clientY}; },true);
