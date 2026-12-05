/* ---------- P9zzzs3: desktop lyrics-only stage. Big floating singer photos on both sides of the lyrics, the one on the mic steps forward ---------- */
const LYST={sec:null,key:''};
const lystMQ=window.matchMedia('(min-width:1200px)');
function lystCast(s){ const seen=new Map(), secs=[...new Set(((s&&s.lyrics)||[]).map(l=>l&&l.sec).filter(Boolean))];
  secs.forEach(sec=>{ const inf=parseSection(sec,s); ((inf&&inf.artists)||[]).forEach(a=>{ const k=(a.name||'').toLowerCase(); if(k&&!seen.has(k)) seen.set(k,a); }); });
  const all=[...seen.values()]; if(all.length<2) return null;
  const main=String(s.artist||'').toLowerCase(), ids=s.artistIds||[];
  let mains=all.filter(a=>(a.id&&ids[0]===a.id)||main.split(/\s*(?:,|&| x | and )\s*/).includes((a.name||'').toLowerCase()));
  if(!mains.length) mains=[all[0]]; let feats=all.filter(a=>!mains.includes(a)); if(!feats.length){ feats=mains.slice(1); mains=mains.slice(0,1); }
  if(all.length>=4&&mains.length>1){ feats=mains.slice(1).concat(feats); mains=mains.slice(0,1); }
  return {L:mains,R:feats,group:all.length>=4}; }
function lystOn(r){ return !!(r&&r.classList.contains('dly')&&r.classList.contains('dly-focus')&&lystMQ.matches); }
function lystCard(a,i,side){ const ini=esc((a.name||'?').charAt(0).toUpperCase());
  return `<button type="button" class="lyst-a" data-act="perf-artist" data-name="${esc(a.name)}" data-id="${a.id||''}" data-lyst="${esc((a.name||'').toLowerCase())}" data-testid="lyst-artist-${slug(a.name)}" style="--i:${i}" aria-label="About ${esc(a.name)}">
    <span class="lyst-beam" aria-hidden="true"></span>
    <span class="lyst-ph"><span class="lyst-ring" aria-hidden="true"></span>${a.image?img(a.image,'lyst-img','alt=""'):`<span class="lyst-ini">${ini}</span>`}</span>
    <span class="lyst-nm clamp-1">${esc(a.name)}</span><span class="lyst-mic" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lyst-tagslot"></span></button>`; }
function lystMount(){ const r=document.querySelector('#np .np9[data-np-root]'); let st=r&&r.querySelector('#lyst'); const s=curSong();
  const on=lystOn(r), cast=on&&s?lystCast(s):null; if(r) r.classList.toggle('lyst-on',!!cast);
  if(!cast){ if(st) st.remove(); LYST.key=''; return; }
  const key=s.id+'|'+cast.L.length+'|'+cast.R.length; const body=r.querySelector('.np9-body')||r;
  if(!st||LYST.key!==key){ if(st) st.remove(); LYST.key=key; st=null;
    body.insertAdjacentHTML('beforeend',`<div id="lyst" class="lyst${cast.group?' is-group':''}" data-testid="lyrics-stage"><div class="lyst-side is-l" data-testid="lyrics-stage-left">${cast.L.map((a,i)=>lystCard(a,i,'l')).join('')}</div><div class="lyst-side is-r${cast.group?' is-stack':''}" data-testid="lyrics-stage-right">${cast.R.map((a,i)=>lystCard(a,i,'r')).join('')}</div></div>`); }
  lystSync(); }
function lystSync(){ const st=document.getElementById('lyst'), s=curSong(); if(!st||!s) return; const inf=LYST.sec?parseSection(LYST.sec,s):null, act=new Set(((inf&&inf.artists)||[]).map(a=>(a.name||'').toLowerCase()));
  const sig=[...act].sort().join('|')+'#'+((inf&&inf.role)||''); if(st._sig===sig) return; st._sig=sig;
  const any=act.size>0; st.classList.toggle('is-open',!any);
  st.querySelectorAll('.lyst-a').forEach(b=>{ const on=act.has(b.dataset.lyst); b.classList.toggle('is-on',on); b.classList.toggle('is-off',any&&!on); const slot=b.querySelector('.lyst-tagslot'); if(slot) slot.innerHTML=on&&inf&&inf.role?`<span class="lyst-tag" data-act="lysm-open" role="button" tabindex="0" data-testid="lyst-tag">${esc(inf.role)}</span>`:''; });
  const R=st.querySelector('.lyst-side.is-stack'); if(R){ const cards=[...R.children], front=cards.find(c=>c.classList.contains('is-on'))||R._front||cards[0]; R._front=front; let k=1; cards.forEach(c=>{ c.style.setProperty('--d',c===front?0:k++); c.classList.toggle('is-front',c===front); }); } }
const _upf9zzzs3=updatePerformer; updatePerformer=function(sec){ LYST.sec=sec||null; const r=_upf9zzzs3.apply(this,arguments); try{ if(document.getElementById('lyst')) lystSync(); }catch(e){} return r; };
const _rnp9zzzs3=renderNP; renderNP=function(){ const r=_rnp9zzzs3.apply(this,arguments); try{ lystMount(); }catch(e){ console.warn('lyst',e); } return r; };
const _dlyApply9zzzs3=dlyApply; dlyApply=function(){ const r=_dlyApply9zzzs3.apply(this,arguments); try{ lystMount(); }catch(e){} return r; };
lystMQ.addEventListener('change',()=>{ try{ lystMount(); }catch(e){} });
/* real spotlights: full-height beams from the top of the screen, one per singer, lit only on their turn */
function lystBeams(){ const st=document.getElementById('lyst'), r=st&&st.closest('.np9'); if(!r) return; let L=r.querySelector(':scope > #lyst-beams'); if(!L){ L=document.createElement('div'); L.id='lyst-beams'; L.setAttribute('aria-hidden','true'); L.setAttribute('data-testid','lyrics-stage-spotlights'); r.insertBefore(L,r.firstChild.nextSibling); }
  const rr=r.getBoundingClientRect(), open=st.classList.contains('is-open');
  st.querySelectorAll('.lyst-a').forEach(a=>{ const k=a.dataset.lyst; let b=L.querySelector(`[data-b="${CSS.escape(k)}"]`); if(!b){ b=document.createElement('div'); b.className='lyb'; b.dataset.b=k; b.innerHTML='<i class="lyb-cone"></i><i class="lyb-pool"></i>'; L.appendChild(b); }
    const ph=a.querySelector('.lyst-ph').getBoundingClientRect(); b.style.setProperty('--x',(ph.left+ph.width/2-rr.left)+'px'); b.style.setProperty('--y',(ph.bottom-rr.top+18)+'px'); b.style.setProperty('--w',(ph.width*1.9)+'px');
    const lit=!open&&a.classList.contains('is-on')&&!a.classList.contains('is-off')&&!(a.closest('.is-stack')&&!a.classList.contains('is-front')); if(lit!==b.classList.contains('is-on')){ b.classList.toggle('is-on',lit); } });
  L.querySelectorAll('.lyb').forEach(b=>{ if(!st.querySelector(`[data-lyst="${CSS.escape(b.dataset.b)}"]`)) b.remove(); }); }
const _lystSync2=lystSync; lystSync=function(){ const r=_lystSync2.apply(this,arguments); try{ requestAnimationFrame(lystBeams); setTimeout(lystBeams,750); }catch(e){} return r; };
const _lystMount2=lystMount; lystMount=function(){ const r=_lystMount2.apply(this,arguments); if(!document.getElementById('lyst')) document.querySelectorAll('#lyst-beams').forEach(x=>x.remove()); else setTimeout(lystBeams,950); return r; };
window.addEventListener('resize',()=>{ try{ if(document.getElementById('lyst')) lystBeams(); }catch(e){} });
