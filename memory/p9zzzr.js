/* ---------- P9zzzr: desktop lyrics view: the cover + controls fill one half, the lyrics sit centred in the other (or lyrics only with a small cover) ---------- */
function dlyFocus(){ return LS.get('treesh_dly','split')==='focus'; }
function dlyOn(r){ return !!(r&&dnpMQ.matches&&state.showLyrics&&!(state.karaoke&&state.karFull)&&!r.classList.contains('dnp')); }
function dlyApply(){ const r=document.querySelector('#np .np9[data-np-root]'); if(!r) return; const on=dlyOn(r), s=curSong();
  r.classList.toggle('dly',on); r.classList.toggle('dly-focus',on&&dlyFocus()); r.classList.toggle('dly-sync',on&&!!(s&&(s.lyrics||[]).some(l=>l&&l.t>0))); }
function dlyBtn(){ const f=dlyFocus(), l=f?'Show cover side by side':'Lyrics only';
  return `<button data-act="dly-mode" data-testid="dly-layout-toggle" aria-label="${l}" title="${l}" aria-pressed="${f}" class="press grid h-10 w-10 place-items-center rounded-full border ${f?'border-white/25 bg-white/20 text-white':'border-white/12 bg-black/45 text-white/85'} backdrop-blur-md hover:bg-white/15"><i data-lucide="${f?'panel-left-open':'panel-left-close'}" style="width:17px;height:17px"></i></button>`; }
const _ltd9zzzr=lyricToolsDesktopRow; lyricToolsDesktopRow=function(s){ const h=_ltd9zzzr.apply(this,arguments); const k='<div class="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">';
  return h&&h.startsWith(k)?k+dlyBtn()+h.slice(k.length):h; };
function dlySet(focus){ LS.set('treesh_dly',focus?'focus':'split');
  const go=()=>{ dlyApply(); const b=document.querySelector('#np [data-act="dly-mode"]'); if(b){ const t=document.createElement('div'); t.innerHTML=dlyBtn(); const n=t.firstElementChild; b.className=n.className; b.setAttribute('aria-label',n.getAttribute('aria-label')); b.setAttribute('aria-pressed',n.getAttribute('aria-pressed')); if(!b.closest('.dlt')) b.title=n.title; b.innerHTML=n.innerHTML; icons(); } };
  const bar=document.querySelector('#np .np9-top .dlt'), wide=!!(bar&&bar.classList.contains('is-wide'));
  if(document.startViewTransition&&!npmReduced()){ _dltHold=true; const vt=document.startViewTransition(go); vt.finished.finally(()=>{ _dltHold=false; if(wide&&bar.isConnected) dltWide(bar,true); }); } else go();
  setTimeout(()=>{ try{ updateLyricHighlight(true); }catch(e){} },450); }
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#np [data-act="dly-mode"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); dlySet(!dlyFocus()); },true);
/* desktop: the lyric tools live in one glass toolbar in the top bar, next to Style (instead of a loose row of circles over the lyrics) */
function dltSync(){ const r=document.querySelector('#np .np9[data-np-root]'); if(!r) return; const grp=r.querySelector('.np9-top .relative > div.flex.items-center.gap-2'), wrap=r.querySelector('#np-lyric-region > .absolute.right-0.top-0');
  let bar=r.querySelector('.np9-top .dlt'); const on=!!(grp&&wrap&&dnpMQ.matches&&state.showLyrics&&!(state.karaoke&&state.karFull));
  if(grp) grp.classList.toggle('dlt-grp',on);
  if(!on){ if(bar) bar.remove(); if(wrap) wrap.classList.remove('dlt-moved'); return; }
  if(!bar){ bar=document.createElement('div'); bar.className='dlt'; bar.setAttribute('role','toolbar'); bar.setAttribute('aria-label','Lyrics tools'); bar.setAttribute('data-testid','np-lyric-toolbar'); grp.insertBefore(bar,grp.firstChild); }
  const row=wrap.firstElementChild, kids=row?[...row.children]:[]; wrap.classList.add('dlt-moved');
  kids.forEach((k,i)=>{ k.style.setProperty('--i',kids.length-1-i); if(!k.getAttribute('aria-label')&&k.title) k.setAttribute('aria-label',k.title); k.removeAttribute('title'); });
  let tg=bar.querySelector(':scope > .dlt-tg'); if(!tg){ tg=document.createElement('button'); tg.type='button'; tg.className='dlt-tg press'; tg.dataset.act='dlt-toggle'; tg.setAttribute('aria-label','Lyrics tools'); tg.setAttribute('data-testid','np-lyric-toolbar-toggle'); tg.innerHTML='<i data-lucide="ellipsis" style="width:18px;height:18px"></i>'; }
  tg.setAttribute('aria-expanded',String(bar.classList.contains('is-wide'))); bar.replaceChildren(...kids,tg); if(tg.querySelector('i[data-lucide]')) icons(); }
/* opens on hover (or keyboard focus, or a tap on touch screens); folds away a moment after the pointer leaves */
let _dltHold=false;
function dltWide(bar,on){ if(!bar||(_dltHold&&on===false)) return; clearTimeout(bar._dltT); if(on){ bar.classList.add('is-wide'); } else bar._dltT=setTimeout(()=>{ if(!bar.matches(':hover')&&!bar.matches(':has(:focus-visible)')) bar.classList.remove('is-wide'); const t=bar.querySelector('.dlt-tg'); if(t) t.setAttribute('aria-expanded',String(bar.classList.contains('is-wide'))); },on===false?260:0);
  const t=bar.querySelector('.dlt-tg'); if(t) t.setAttribute('aria-expanded',String(bar.classList.contains('is-wide'))); }
document.addEventListener('pointerover',e=>{ if(e.pointerType!=='mouse') return; const b=e.target&&e.target.closest&&e.target.closest('#np .np9-top .dlt'); if(b) dltWide(b,true); },true);
document.addEventListener('pointerout',e=>{ if(e.pointerType!=='mouse') return; const b=e.target&&e.target.closest&&e.target.closest('#np .np9-top .dlt'); if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget))) dltWide(b,false); },true);
document.addEventListener('focusin',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#np .np9-top .dlt'); if(b&&b.matches(':has(:focus-visible)')) dltWide(b,true); });
document.addEventListener('focusout',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#np .np9-top .dlt'); if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget))) dltWide(b,false); });
document.addEventListener('pointerdown',e=>{ const b=document.querySelector('#np .np9-top .dlt.is-wide'); if(b&&!b.contains(e.target)&&e.pointerType!=='mouse') dltWide(b,false); },true);
window.addEventListener('click',e=>{ const t=e.target&&e.target.closest&&e.target.closest('#np [data-act="dlt-toggle"]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation(); const b=t.closest('.dlt'); if(b.classList.contains('is-wide')&&!b.matches(':hover')){ b.classList.remove('is-wide'); dltWide(b); } else dltWide(b,true); },true);
const _rnp9zzzr=renderNP; renderNP=function(){ const res=_rnp9zzzr.apply(this,arguments); try{ dlyApply(); dltSync(); }catch(e){ console.warn('dly',e); } return res; };
const _rlr9zzzr=refreshLyricsRegion; refreshLyricsRegion=function(){ const res=_rlr9zzzr.apply(this,arguments); try{ dltSync(); }catch(e){ console.warn('dlt',e); } return res; };
dnpMQ.addEventListener('change',()=>{ try{ dlyApply(); dltSync(); }catch(e){} });
