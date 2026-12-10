/* ---------- P9zzztc: Fix lyrics opens LyricFlow (Back returns to the player); global toggle states ---------- */
let _lfFromNP=false;
function lfEditFromPlayer(id){ const s=id?SONG_BY_ID[id]:curSong(); if(!s) return; _lfFromNP=!!state.npOpen; state.lyricsEdit=false; openLyricSync(s.id); lfBackPaint(); }
function lfBackPaint(){ if(!_lfFromNP) return; document.querySelectorAll('[data-testid="ls-close"]').forEach(b=>{ if(b.dataset.lfBack) return; b.dataset.lfBack='1'; b.setAttribute('aria-label','Back to player'); b.title='Back to player'; b.innerHTML='<i data-lucide="arrow-left"></i>'; }); try{ icons(); }catch(e){} }
{ const _r=renderLS; renderLS=function(){ const r=_r.apply(this,arguments); lfBackPaint(); return r; }; }
{ const _c=closeLS; closeLS=function(){ const was=state.lsOpen, r=_c.apply(this,arguments); if(was&&!state.lsOpen&&_lfFromNP){ _lfFromNP=false; if(!state.npOpen){ state.npOpen=true; try{ renderNP(); }catch(e){} } } return r; }; }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-act="lyrics-edit"],[data-act="pop-fix"],[data-act="sel-fix"]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation(); try{ closeLyricPop&&closeLyricPop(); }catch(x){} if(document.querySelector('#modal > *')) try{ closeModal(); }catch(x){} lfEditFromPlayer(t.dataset.id); },true);
/* full-screen profile comes back after the quick editor closes */
{ const _sc=spEdClose; spEdClose=function(){ const r=_sc.apply(this,arguments); setTimeout(()=>{ const p=document.getElementById('profile-panel'); if(state.profileOpen&&!_spEd&&p&&p.classList.contains('is-max')&&!p.classList.contains('sp-page')) try{ renderProfile(); }catch(e){} },480); return r; }; }
