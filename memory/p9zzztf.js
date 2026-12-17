/* ---------- P9zzztf: Song Map practice speed; clean (censored) lyrics ---------- */
/* practice speed: slow a replaying part down, keep the pitch */
const LYS_SP=[.5,.75,.9,1];
function lysSpeed(v){ v=+v||1; try{ audio.preservesPitch=true; audio.mozPreservesPitch=true; audio.webkitPreservesPitch=true; audio.playbackRate=v; }catch(e){} LYL.speed=v; lylChip(); lylDeco(); if(v!==1) toast(`Practice speed ${v}\u00d7`,'Tap 1\u00d7 to go back to full speed'); }
function lysSpeedHtml(tp){ const c=LYL.speed||1; return `<div class="lys-sp" role="radiogroup" aria-label="Practice speed" data-testid="${tp}-speed">${LYS_SP.map(v=>`<button type="button" role="radio" aria-checked="${c===v}" data-lys-sp="${v}" data-testid="${tp}-speed-${String(v).replace('.','')}" class="press${c===v?' on':''}">${v}\u00d7</button>`).join('')}</div>`; }
{ const _c=lylChip; lylChip=function(){ _c.apply(this,arguments); const c=document.getElementById('lyl-chip'); if(!c||!LYL.on) return; const b=c.querySelector('[data-act="lyl-stop"]'); if(b&&!c.querySelector('.lys-sp')) b.insertAdjacentHTML('beforebegin',lysSpeedHtml('lyl')); }; }
{ const _d=lylDeco; lylDeco=function(){ _d.apply(this,arguments); const n=document.querySelector('#lyt .lyl-now'); if(n&&!n.querySelector('.lys-sp')){ const b=n.querySelector('[data-act="lyl-stop"]'); b&&b.insertAdjacentHTML('beforebegin',lysSpeedHtml('lyt')); } }; }
{ const _s=lylStop; lylStop=function(){ if((LYL.speed||1)!==1){ try{ audio.playbackRate=1; }catch(e){} LYL.speed=1; } return _s.apply(this,arguments); }; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-lys-sp]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); lysSpeed(b.dataset.lysSp); },true);

/* clean lyrics: swear words masked in every lyric view, same length so timings stay exact */
const CLN_K='treesh_clean_lyrics', CLN_M=[['off','Off','Show lyrics as written'],['mask','F***','Keep the first letter'],['grawlix','#$%!','Swap for symbols'],['stars','****','Hide the whole word']];
state.clean=LS.get(CLN_K,'off')||'off';
const CLN_RE=/\b(mother\s?f+u+c+k\w*|f+u+c+k\w*|f+u+k+\w*|sh+i+t+\w*|bull\s?shit\w*|b+i+t+c+h\w*|n+i+g+g+(?:a|as|az|er|ers|uh)\b|c+u+n+t+\w*|puss(?:y|ies)\b|dick(?:s|head\w*)?\b|cock(?:s|sucker\w*)?\b|whore\w*|slut\w*|ass(?:hole\w*|es)?\b|bastard\w*|hoes?\b|god\s?damn\w*|damn\w*|thot\w*)/gi;
function clnWord(w){ const m=state.clean, ch=[...w]; if(m==='stars') return ch.map(c=>/\s/.test(c)?c:'*').join(''); if(m==='grawlix'){ const g='#$%!@&'; let k=0; return ch.map(c=>/\s/.test(c)?c:g[k++%g.length]).join(''); } return ch.map((c,i)=>i===0||/\s/.test(c)?c:'*').join(''); }
function clnText(t){ return state.clean==='off'||!t?t:String(t).replace(CLN_RE,clnWord); }
function clnSong(s){ if(!s||!Array.isArray(s.lyrics)) return; if(s._clnHold) return; const m=state.clean; if(s._cln===m) return; s._cln=m;
  s.lyrics.forEach(l=>{ if(!l||typeof l.text!=='string') return; if(l._raw==null) l._raw=l.text; l.text=m==='off'?l._raw:clnText(l._raw); if(Array.isArray(l.words)) l.words.forEach(w=>{ if(w&&typeof w.text==='string'){ if(w._raw==null) w._raw=w.text; w.text=m==='off'?w._raw:clnText(w._raw); } else if(w&&typeof w.w==='string'){ if(w._raw==null) w._raw=w.w; w.w=m==='off'?w._raw:clnText(w._raw); } }); }); }
function clnRaw(s){ if(!s||!Array.isArray(s.lyrics)) return; s.lyrics.forEach(l=>{ if(l&&l._raw!=null){ l.text=l._raw; delete l._raw; } if(l&&Array.isArray(l.words)) l.words.forEach(w=>{ if(w&&w._raw!=null){ if('text' in w) w.text=w._raw; else w.w=w._raw; delete w._raw; } }); }); delete s._cln; }
function clnAll(){ try{ (SONGS||[]).forEach(clnSong); }catch(e){} }
function clnSet(m){ state.clean=m; LS.set(CLN_K,m); clnAll(); try{ if(state.npOpen) renderNP(); }catch(e){} try{ if(state.view==='song'||state.view==='settings') renderView(); }catch(e){} try{ if(state.npsOpen) npsSync(); }catch(e){} try{ LSH._ctk=''; }catch(e){} toast(m==='off'?'Lyrics shown as written':'Clean lyrics on','Swear words are '+(m==='off'?'no longer hidden':'hidden in every lyric view')); }
{ const _p=playSong; playSong=function(s){ try{ clnSong(s); }catch(e){} return _p.apply(this,arguments); }; }
{ const _r=renderNP; renderNP=function(){ try{ clnSong(curSong()); }catch(e){} return _r.apply(this,arguments); }; }
{ const _v=renderView; renderView=function(){ try{ if(state.view==='song') clnSong(SONG_BY_ID[state.param]); }catch(e){} return _v.apply(this,arguments); }; }
/* editing always works on the real words */
{ const _o=openLyricSync; openLyricSync=function(id){ const s=SONG_BY_ID[id]||curSong(); if(s){ clnRaw(s); s._clnHold=true; } return _o.apply(this,arguments); }; }
{ const _c=closeLS; closeLS=function(){ const r=_c.apply(this,arguments); try{ (SONGS||[]).forEach(s=>{ if(s._clnHold){ delete s._clnHold; clnSong(s); } }); if(state.npOpen) renderNP(); }catch(e){} return r; }; }
setTimeout(clnAll,1200);
function clnSegHtml(tp){ return `<div class="pps-seg cln-seg" role="radiogroup" aria-label="Clean lyrics">${CLN_M.map(([v,l,d])=>`<button type="button" role="radio" data-cln="${v}" data-testid="${tp}-clean-${v}" aria-checked="${state.clean===v}" title="${esc(d)}" class="press${state.clean===v?' on':''}">${l}</button>`).join('')}</div>`; }
function clnSecHtml(tp){ return `<div class="cln-box" data-testid="${tp}-clean-lyrics"><p class="cln-h"><i data-lucide="shield-check"></i><span>Clean lyrics</span><small>Hide swear words in every lyric view</small></p>${clnSegHtml(tp)}</div>`; }
{ const _h=npsHtml; npsHtml=function(){ let h=_h.apply(this,arguments); const k='data-testid="nps-animated"', j=h.indexOf(k); if(j<0) return h; const st=h.lastIndexOf('<div',j); return h.slice(0,st)+clnSecHtml('nps')+h.slice(st); }; }
function clnSettingsPaint(){ const p=document.querySelector('[data-testid="settings-perf"]'); if(!p||document.querySelector('[data-testid="settings-clean-lyrics"]')) return; p.insertAdjacentHTML('afterend',`<div class="pps-set cln-set">${clnSecHtml('settings')}</div>`); icons(); }
{ const _rv=renderView; renderView=function(){ const r=_rv.apply(this,arguments); if(state.view==='settings') try{ clnSettingsPaint(); }catch(e){} return r; }; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-cln],[data-act="cln-toggle"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.cln){ clnSet(b.dataset.cln); document.querySelectorAll('[data-cln]').forEach(x=>{ const on=x.dataset.cln===state.clean; x.classList.toggle('on',on); x.setAttribute('aria-checked',String(on)); }); return; }
  const lp=document.getElementById('lyric-pop'); if(lp) lp.remove(); clnSet(state.clean==='off'?(LS.get('treesh_clean_last','mask')||'mask'):'off'); },true);
{ const _l=clnSet; clnSet=function(m){ if(m!=='off') LS.set('treesh_clean_last',m); return _l.apply(this,arguments); }; }
