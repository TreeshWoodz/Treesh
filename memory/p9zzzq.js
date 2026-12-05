/* ---------- P9zzzq: the queue swipes (or trackpad-slides) right to close with the player following the finger back; discovery rows that actually fit the song: similar, same genre, featuring, written by, mixed & mastered by ---------- */
const QX_SALT=Math.random().toString(36).slice(2,8), QX_ROLL={};
function qxN(v){ return String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,''); }
function qxPeople(v){ return String(v||'').split(/\s*(?:,|&|\band\b|\/|;|\+|\bfeat\.?|\bft\.?)\s*/i).map(qxN).filter(Boolean); }
function qxH(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return ((h>>>0)%1000)/1000; }
const QX_FAM={'hip hop':['hh'],'hip-hop':['hh'],'rap':['hh'],'trap':['hh'],'drill':['hh'],'hip pop':['hh','pop'],'pop':['pop','soft'],'contemporary pop':['pop','soft'],'dance':['pop','club'],'r&b':['rnb','soft'],'rnb':['rnb','soft'],'soul':['rnb','soft'],'rock':['rock'],'alternative':['rock'],'spoken word':['word'],'storytelling':['word'],'poetry':['word']};
function qxG(g){ return String(g||'').trim().toLowerCase(); }
function qxFam(g){ return QX_FAM[g]||g.split(/[\s\/-]+/).filter(Boolean); }
function qxArtistName(id){ const a=(typeof ARTISTS!=='undefined'?ARTISTS:[]).find(x=>String(x.id)===String(id)); return a?a.name:''; }
function qxCrew(x){ const ids=(x.artistIds||[]).filter(Boolean); return new Set([x.artist,...ids.map(qxArtistName),...qxPeople(x.featuring),...qxPeople(x.writtenBy),...qxPeople(x.mixer),...qxPeople(x.producer)].map(qxN).filter(Boolean)); }
function qxIsBy(x,aid,an){ return (aid&&dnpAid(x)===aid)||(!!an&&qxN(x.artist)===an); }
function qxTitle(g){ return String(g||'').replace(/\b[a-z]/g,c=>c.toUpperCase()); }
function qxPool(s){ return vis(SONGS).filter(x=>x&&x.id!==s.id&&!isDisliked(x.id)); }

function qxSimilar(s){ const aid=dnpAid(s), an=qxN(s.artist), g=qxG(s.genre), fam=new Set(qxFam(g)), moods=new Set(moodTags(s)), crew=qxCrew(s), t=Date.parse(s.creationDate||'')||0, ex=!!s.explicit;
  const inQ=new Set((state.queue||[]).slice((state.index||0)+1).map(x=>x.id)), seed=QX_SALT+'|'+s.id+'|'+(QX_ROLL[s.id]||0);
  return qxPool(s).filter(x=>!qxIsBy(x,aid,an)).map(x=>{ const gx=qxG(x.genre); let n=0;
      if(g&&gx===g) n+=5; else if(qxFam(gx).some(f=>fam.has(f))) n+=2.5;
      moodTags(x).forEach(m=>{ if(moods.has(m)) n+=2; });
      qxCrew(x).forEach(p=>{ if(crew.has(p)) n+=2.5; });
      const tx=Date.parse(x.creationDate||'')||0; if(t&&tx){ const d=Math.abs(tx-t)/864e5; if(d<120) n+=1.2; else if(d<365) n+=.6; }
      if(!!x.explicit===ex) n+=.3; if(inQ.has(x.id)) n-=2;
      return {x,n,k:n+qxH(seed+x.id)*1.6+Math.log1p(playCount(x.id))*.25}; })
    .sort((a,b)=>((b.n>=1.5)-(a.n>=1.5))||(b.k-a.k)).map(o=>o.x); }

function qxLists(s){ const aid=dnpAid(s), an=qxN(s.artist), g=qxG(s.genre), pool=qxPool(s), seed=QX_SALT+'|'+s.id;
  const pop=(a,b)=>(playCount(b.id)-playCount(a.id))||(qxH(seed+a.id)-qxH(seed+b.id)), othersFirst=(a,b)=>(qxIsBy(a,aid,an)-qxIsBy(b,aid,an))||pop(a,b);
  const more=pool.filter(x=>qxIsBy(x,aid,an)).sort(pop), similar=qxSimilar(s), shown=new Set([...more.slice(0,6),...similar.slice(0,6)].map(x=>x.id));
  const genre=g?pool.filter(x=>qxG(x.genre)===g&&!shown.has(x.id)).map(x=>({x,k:qxH(seed+'g'+x.id)+Math.log1p(playCount(x.id))*.4})).sort((a,b)=>b.k-a.k).map(o=>o.x):[];
  const feat=pool.filter(x=>!qxIsBy(x,aid,an)&&((aid&&(x.artistIds||[]).slice(1).includes(aid))||(an&&qxPeople(x.featuring).includes(an)))).sort(pop);
  const written=an?pool.filter(x=>qxPeople(x.writtenBy).includes(an)).sort(othersFirst):[];
  const mixed=an?pool.filter(x=>qxPeople(x.mixer).includes(an)).sort(othersFirst):[];
  return {more,similar,genre,feat,written,mixed}; }

dnpSimilar=function(s){ return qxSimilar(s).slice(0,12); };

const QX_SECS=[['more','sparkles',s=>'More from '+esc(s.artist)],['similar','radio',()=>'Similar tracks'],['genre','disc-3',s=>'More '+esc(qxTitle(s.genre))],['feat','mic-vocal',s=>'Featuring '+esc(s.artist)],['written','pen-line',s=>'Written by '+esc(s.artist)],['mixed','sliders-horizontal',s=>'Mixed &amp; mastered by '+esc(s.artist)]];
function qxGrid(items,kind,s){ return items.slice(0,6).map((x,i)=>dnpCard(x,kind,s,i,'queue')).join(''); }
function qxSec(s,L,[id,ic,tf]){ const items=L[id]; if(!items||!items.length) return '';
  const roll=id==='similar'&&items.length>6?`<button type="button" class="qx-roll press" data-qx-roll="${esc(s.id)}" aria-label="Show other similar tracks" title="Show other similar tracks" data-testid="queue-similar-refresh"><i data-lucide="refresh-cw"></i></button>`:`<small data-testid="queue-sec-${id}-count">${items.length}</small>`;
  return `<section class="qx-sec" data-sec="${id}" data-testid="queue-sec-${id}"><h4><i data-lucide="${ic}"></i><span class="clamp-1">${tf(s)}</span>${roll}</h4><div class="qx-grid">${qxGrid(items,id,s)}</div></section>`; }
qxMount=function(){ if(!state.queueOpen) return; const list=document.querySelector('#queue .queue-panel [data-reorder="queue"]'), s=curSong(); if(!list||!s) return;
  const old=list.querySelector('.qx-more'); if(old&&old.dataset.for===s.id) return;
  const L=qxLists(s), body=QX_SECS.map(d=>qxSec(s,L,d)).join(''); if(old) old.remove(); if(!body) return;
  list.insertAdjacentHTML('beforeend',`<div class="qx-more" data-for="${esc(s.id)}" data-testid="queue-discover">${body}</div>`); icons(); };
window.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-qx-roll]'); if(!b) return; e.preventDefault(); e.stopPropagation();
  const s=SONG_BY_ID[b.dataset.qxRoll]; const g=b.closest('.qx-sec'), grid=g&&g.querySelector('.qx-grid'); if(!s||!grid) return;
  const all=qxSimilar(s), shownBefore=new Set([...grid.querySelectorAll('[data-id]')].map(c=>c.dataset.id)); QX_ROLL[s.id]=(QX_ROLL[s.id]||0)+1;
  let next=qxSimilar(s).filter(x=>!shownBefore.has(x.id)); if(next.length<6) next=next.concat(all.filter(x=>shownBefore.has(x.id))).slice(0,6);
  grid.innerHTML=qxGrid(next,'similar',s); icons(); b.classList.remove('is-spin'); void b.offsetWidth; b.classList.add('is-spin'); },true);

const QX_PLAY=new Set(['similar','genre','feat','written','mixed']);
const _dp9zzzq=dnpPlay; dnpPlay=function(b){ const k=b&&b.dataset.kind; if(!QX_PLAY.has(k)) return _dp9zzzq.apply(this,arguments);
  const x=SONG_BY_ID[b.dataset.id]; if(!x) return; if(curSong()&&curSong().id===x.id){ togglePlay(); return; }
  const base=SONG_BY_ID[b.dataset.for]||curSong()||x, grid=b.closest('.qx-grid'), shown=grid?[...grid.querySelectorAll('[data-id]')].map(c=>SONG_BY_ID[c.dataset.id]).filter(Boolean):[];
  let list=[...shown,...(qxLists(base)[k]||[]).filter(y=>!shown.includes(y))].filter(y=>y&&!isDisliked(y.id)); if(!list.some(y=>y.id===x.id)) list=[x,...list];
  if(!state.npOpen){ playSong(x,list); if(state.queueOpen) renderQueue(); return; }
  state.base=list; let order=list, idx=Math.max(0,list.findIndex(y=>y.id===x.id)); if(state.shuffle){ order=shuffleKeepFirst(list,idx); idx=0; } state.queue=order; loadIndex(idx,order,true); renderMini(); renderNP(); if(state.queueOpen) renderQueue(); };

/* re-rendering an open queue keeps its scroll spot and does not replay the cards */
const _rq9zzzq=renderQueue; renderQueue=function(){ const l=document.querySelector('#queue .queue-panel [data-reorder="queue"]'), y=l?l.scrollTop:0, m=l&&l.querySelector('.qx-more'), was=m?m.dataset.for:'';
  const res=_rq9zzzq.apply(this,arguments);
  try{ const l2=document.querySelector('#queue .queue-panel [data-reorder="queue"]'); if(l&&l2&&!l2.closest('.drawer-in')){ l2.scrollTop=y; const m2=l2.querySelector('.qx-more'); if(m2&&was&&m2.dataset.for===was) m2.classList.add('qx-still'); } }catch(e){}
  return res; };
const _osc9zzzq=onSongChange; onSongChange=function(){ const r=_osc9zzzq.apply(this,arguments); try{ const m=document.querySelector('#queue .queue-panel .qx-more'), s=curSong(); if(state.queueOpen&&s&&(!m||m.dataset.for!==s.id)) renderQueue(); }catch(e){} return r; };

/* swipe right / slide right to close */
let QS=null, QW=null;
const QS_EASE='cubic-bezier(.22,1,.36,1)', qsDesk=matchMedia('(min-width:1024px)');
function qsEat(){ const f=ev=>{ ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click',f,true); setTimeout(()=>window.removeEventListener('click',f,true),380); }
function qsOpen(){ return !!(state.queueOpen||(typeof NPX!=='undefined'&&NPX.kind)); }
function qsPanelAt(t){ return t&&t.closest&&t.closest('#queue .queue-panel, #npx .npx-panel'); }
function qsStart(S){ S.on=true; const pn=S.pn, q=pn.closest('#queue,#npx'), r=npiRoot(); S.w=Math.max(1,pn.getBoundingClientRect().width);
  pn.classList.remove('drawer-in'); pn.classList.add('qs-drag'); pn.style.transition='none';
  S.bd=q&&q.id==='queue'?q.querySelector('.queue-backdrop'):null; if(S.bd){ S.bd.classList.remove('backdrop-in'); S.bd.style.transition='none'; }
  S.desk=qsDesk.matches; S.b=null;
  if(q&&q.classList.contains('nq')&&r&&r.classList.contains('nq-open')){ S.b=r.querySelector('.np9-body'); if(S.b){ S.b.style.transition='none'; S.nx=parseFloat(r.style.getPropertyValue('--nq-x'))||0; S.ns=parseFloat(r.style.getPropertyValue('--nq-s'))||1; } }
  try{ getSelection().removeAllRanges(); }catch(e){} }
function qsMove(S){ const p=Math.min(1,S.dx/S.w), k=1-p; S.pn.style.transform=`translate3d(${S.dx.toFixed(1)}px,0,0)`; S.pn.style.opacity=String(1-p*.4);
  if(S.bd) S.bd.style.opacity=String(k); const b=S.b; if(!b) return;
  if(S.desk) S.pn.style.clipPath=`inset(-2px ${S.dx.toFixed(1)}px -2px -2px round 26px)`;
  if(S.desk) b.style.transform=`translate3d(${(S.nx*k).toFixed(1)}px,0,0) scale(${(1-(1-S.ns)*k).toFixed(4)})`;
  else { b.style.transform=`translate3d(${(-100*k).toFixed(2)}%,0,0) scale(${(.94+.06*p).toFixed(4)})`; b.style.opacity=String(p); b.style.filter='none'; b.style.pointerEvents='none'; } }
function qsClose(S){ qsEat(); const pn=S.pn, b=S.b; pn.classList.remove('qs-drag'); pn.classList.add('nq-sw'); pn.style.transition='';
  if(S.bd) S.bd.style.transition='';
  if(b){ b.style.transition=`transform .5s ${QS_EASE}, opacity .4s ease`; b.style.transform=''; b.style.opacity=''; b.style.filter=''; b.style.pointerEvents=''; setTimeout(()=>{ b.style.transition=''; },560); }
  if(pn.closest('#npx')) npxClose(); else closeQueue(); }
function qsBack(S){ qsEat(); const pn=S.pn, b=S.b, tr=`transform .42s ${QS_EASE}, opacity .3s ease`; pn.classList.remove('qs-drag'); pn.style.transition=tr+`, clip-path .42s ${QS_EASE}`; pn.style.transform=''; pn.style.opacity=''; if(pn.style.clipPath) pn.style.clipPath='inset(-2px -2px -2px -2px round 26px)';
  if(S.bd){ S.bd.style.transition='opacity .3s ease'; S.bd.style.opacity=''; }
  if(b){ b.style.transition=tr; b.style.transform=''; b.style.opacity=''; }
  setTimeout(()=>{ pn.style.transition=''; pn.style.clipPath=''; if(S.bd) S.bd.style.transition=''; if(b){ b.style.transition=''; b.style.filter=''; b.style.pointerEvents=''; } },460); }
function qsDecide(S,cancel){ if(!S.on) return; const p=S.dx/S.w; (!cancel&&(p>.32||(S.v>.45&&S.dx>36)))?qsClose(S):qsBack(S); }
document.addEventListener('pointerdown',e=>{ if(!qsOpen()||e.button>0||QW) return; const pn=qsPanelAt(e.target); if(!pn||pn.classList.contains('drawer-out')) return;
  if(e.target.closest('[data-rhandle],input,textarea,select,[contenteditable="true"],[role="slider"]')) return;
  const t=performance.now(); QS={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,lt:t,v:0,dx:0,pn,on:false}; },true);
document.addEventListener('pointermove',e=>{ const S=QS; if(!S||e.pointerId!==S.id) return; const dx=e.clientX-S.x, dy=e.clientY-S.y;
  if(!S.on){ if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){ QS=null; return; } if(dx<-10){ QS=null; return; } if(dx<10||dx<Math.abs(dy)*1.3) return; qsStart(S); try{ S.pn.setPointerCapture(e.pointerId); }catch(er){} }
  if(e.cancelable) e.preventDefault(); const now=performance.now(); S.v=S.v*.4+((e.clientX-S.lx)/Math.max(1,now-S.lt))*.6; S.lx=e.clientX; S.lt=now; S.dx=Math.max(0,dx-10); qsMove(S); },{capture:true,passive:false});
const qsUp=e=>{ const S=QS; if(!S||e.pointerId!==S.id) return; QS=null; if(performance.now()-S.lt>90) S.v=0; qsDecide(S,e.type==='pointercancel'); };
document.addEventListener('pointerup',qsUp,true); document.addEventListener('pointercancel',qsUp,true);
document.addEventListener('dragstart',e=>{ if(qsPanelAt(e.target)&&!e.target.closest('[data-rhandle]')) e.preventDefault(); },true);
document.addEventListener('wheel',e=>{ if(!qsOpen()||QS) return; const pn=qsPanelAt(e.target); if(!pn) return; const ddx=e.deltaX*(e.deltaMode===1?16:1);
  if(!QW){ if(pn.classList.contains('drawer-out')||ddx>=-2||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.2) return; QW={pn,dx:0,v:0,on:false}; qsStart(QW); }
  e.preventDefault(); const S=QW; S.dx=Math.max(0,S.dx-ddx); qsMove(S); clearTimeout(S.tm); S.tm=setTimeout(()=>{ if(QW===S){ QW=null; qsDecide(S,false); } },200); },{passive:false});
