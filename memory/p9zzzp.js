/* ---------- P9zzzp: lyrics slide in from the right (and back) like the queue; song details + add to playlist open inside the player like the queue; lyrics spotlight header (big cover, full title, singer pills) ---------- */
/* a finished entrance animation must not keep pinning the player content in place (it blocked the queue slide after lyrics were closed) */
document.addEventListener('animationend',e=>{ const t=e.target; if(!t||!t.classList) return;
  if(e.animationName==='npContent') t.classList.remove('np-content-in');
  else if(/^npl(In|Out|Up|Line)/.test(e.animationName)){ if(t.classList.contains('npl-ghost')) t.remove(); else { t.classList.remove('npl-part','npl-in-up','npl-line'); t.style.removeProperty('--i'); } } },true);

/* lyrics open / close: the old content slides off, the new one comes in from the side */
const NPL={mode:null};
function nplReduced(){ const h=document.documentElement; return h.classList.contains('perf-mode')||h.classList.contains('a11y-reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches; }
function nplCopyScroll(a,b){ const A=a.querySelectorAll('*'), B=b.querySelectorAll('*'); for(let i=0;i<A.length&&i<B.length;i++){ if(A[i].scrollTop) B[i].scrollTop=A[i].scrollTop; if(A[i].scrollLeft) B[i].scrollLeft=A[i].scrollLeft; } }
/* the controls (dock + action row) stay put and glide to their new spot; cover, title and artist morph into their new size and place; the rest slides */
const NPL_KEEP='[data-testid="np-dock"],[data-testid="np-actions"]';
const NPL_SH={0:{cover:'.np9-stage > .np9-art',title:'[data-testid="np-title"]',artist:'[data-testid="np-artist"]'},
  1:{cover:'.np-side button[data-act="toggle-lyrics"] > div:first-child',title:'.np-side button[data-act="toggle-lyrics"] .min-w-0 > p:nth-child(1)',artist:'.np-side button[data-act="toggle-lyrics"] .min-w-0 > p:nth-child(2)'}};
function nplVis(root,sel){ return [...root.querySelectorAll(sel)].filter(e=>e.getClientRects().length&&!e.closest('.npl-ghost')); }
function nplTextBox(e){ const rg=document.createRange(); rg.selectNodeContents(e); const q=rg.getClientRects()[0]; return q&&q.width?q:e.getBoundingClientRect(); }
function nplSnap(root,mode){ const out={}; nplVis(root,NPL_KEEP).forEach(e=>{ out[e.dataset.testid]={el:e,r:e.getBoundingClientRect()}; });
  const S=NPL_SH[mode?1:0]; for(const k in S){ const e=nplVis(root,S[k])[0]; if(e) out[k]={el:e,r:e.getBoundingClientRect(),t:k==='cover'?null:nplTextBox(e),fs:parseFloat(getComputedStyle(e).fontSize)||16}; } return out; }
function nplLines(region){ const R=region.getBoundingClientRect(), out=[]; for(const l of region.querySelectorAll('#np-lyrics .np-line')){ const b=l.getBoundingClientRect(); if(b.bottom<R.top) continue; if(b.top>R.bottom||out.length>=16) break; l.style.setProperty('--i',out.length); l.classList.add('npl-line'); out.push(l); } return out; }
function nplParts(root,keep){ const out=[]; (function walk(el){ for(const c of el.children){ if(keep.includes(c)) continue; if(keep.some(k=>c.contains(k))) walk(c); else out.push(c); } })(root); return out; }
function nplOpen(e,stop,undo){ for(let p=e.parentElement;p&&p!==stop.parentElement;p=p.parentElement){ const cs=getComputedStyle(p); if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){ undo.push([p,p.style.overflow]); p.style.overflow='visible'; } } }
function nplGo(e,tf,origin){ e.style.transition='none'; e.style.transformOrigin=origin; e.style.transform=tf; void e.offsetWidth;
  requestAnimationFrame(()=>{ e.style.transition='transform .72s cubic-bezier(.22,1,.36,1)'; e.style.transform=''; setTimeout(()=>{ if(!e.style.transform){ e.style.transition=''; e.style.transformOrigin=''; } },800); }); }
function nplFlip(e,o){ const n=e.getBoundingClientRect(); if(!n.width||!n.height) return; const dx=o.left-n.left, dy=o.top-n.top, sx=o.width/n.width, sy=o.height/n.height; if(Math.abs(dx)+Math.abs(dy)<1&&Math.abs(sx-1)<.01&&Math.abs(sy-1)<.01) return;
  nplGo(e,`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`,'0 0'); }
function nplFlipText(e,o){ const n=e.getBoundingClientRect(), t=nplTextBox(e), k=o.fs/(parseFloat(getComputedStyle(e).fontSize)||16), dx=o.t.left-t.left, dy=o.t.top-t.top; if(Math.abs(dx)+Math.abs(dy)<1&&Math.abs(k-1)<.01) return;
  nplGo(e,`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${k.toFixed(4)})`,`${(t.left-n.left).toFixed(1)}px ${(t.top-n.top).toFixed(1)}px`); }
const _rnp9zzzp=renderNP; renderNP=function(){ const r0=npiRoot(), ob=r0&&r0.querySelector('.np9-body'), mode=!!state.showLyrics;
  const go=!!(state.npOpen&&ob&&NPL.mode!==null&&NPL.mode!==mode&&!nplReduced()&&!(state.karaoke&&state.karFull)&&!state.queueOpen&&!NPX.kind);
  let ghost=null, src=null, G=null, old=null;
  if(go){ r0.querySelectorAll('.npl-ghost').forEach(g=>g.remove()); const sh=ob.closest('.np9-shell')||r0, S=sh.getBoundingClientRect(), B=ob.getBoundingClientRect();
    G={l:B.left-S.left,t:B.top-S.top,w:B.width,h:B.height}; src=ob; old=nplSnap(ob,!mode);
    const hide=new Set(Object.values(old).map(x=>x.el)), all=[...ob.querySelectorAll('*')]; ghost=ob.cloneNode(true); const gall=ghost.querySelectorAll('*'); all.forEach((e,i)=>{ if(hide.has(e)&&gall[i]) gall[i].style.visibility='hidden'; }); }
  const res=_rnp9zzzp.apply(this,arguments); NPL.mode=state.npOpen?mode:null;
  try{ const r=npiRoot(); if(r){ r.classList.toggle('lyh',!!(state.lyHead&&state.showLyrics)); if(state.showLyrics) lyhMount(r); if(NPX.kind){ const h=document.getElementById('npx'); if(h) nqGeom(h); r.classList.add('nq-open'); } }
    if(ghost&&r){ const nb=r.querySelector('.np9-body'), sh=nb&&(nb.closest('.np9-shell')||r); if(nb&&sh){
      nb.classList.remove('np-content-in'); const now=nplSnap(nb,mode), pairs=Object.keys(now).filter(k=>old[k]).map(k=>[now[k].el,old[k],k]), keep=pairs.map(p=>p[0]), parts=nplParts(nb,keep), undo=[], lines=[];
      parts.forEach((p,i)=>{ if(mode&&p.querySelector('#np-lyrics')){ lines.push(...nplLines(p)); return; } p.classList.add('npl-part','npl-in-up'); p.style.setProperty('--i',i); });
      ghost.classList.remove('np-content-in','npl-in-r','npl-in-l'); ghost.classList.add('npl-ghost',mode?'npl-out-up':'npl-out-down'); ghost.setAttribute('inert',''); ghost.setAttribute('aria-hidden','true');
      ghost.removeAttribute('data-testid'); ghost.querySelectorAll('[data-testid],[data-act]').forEach(e=>{ e.removeAttribute('data-testid'); e.removeAttribute('data-act'); });
      Object.assign(ghost.style,{position:'absolute',left:G.l+'px',top:G.t+'px',width:G.w+'px',height:G.h+'px',margin:'0',zIndex:'-1',pointerEvents:'none'});
      sh.appendChild(ghost); nplCopyScroll(src,ghost);
      pairs.forEach(([e,o,k])=>{ if(k==='title'||k==='artist'||k==='cover') nplOpen(e,nb,undo); }); pairs.forEach(([e,o,k])=>{ if(k==='title'||k==='artist') nplFlipText(e,o); else nplFlip(e,o.r); });
      setTimeout(()=>{ ghost.remove(); parts.forEach(p=>{ p.classList.remove('npl-part','npl-in-up'); p.style.removeProperty('--i'); }); lines.forEach(l=>{ l.classList.remove('npl-line'); l.style.removeProperty('--i'); }); undo.forEach(([p,v])=>{ p.style.overflow=v; }); },1500); } } }catch(e){ console.warn('npl',e); }
  return res; };

/* inside-the-player sheets: song details and add to playlist slide in from the right, like the queue */
const NPX={kind:null,id:null};
function npxHost(){ let h=document.getElementById('npx'); if(!h){ document.body.insertAdjacentHTML('beforeend','<div id="npx" data-testid="np-sheet-host"></div>'); h=document.getElementById('npx'); } return h; }
function npxCan(){ return !!(state.npOpen&&nqOn()); }
function npxGrab(fn,args){ const m=$("#modal"); fn.apply(null,args); const p=m.querySelector('.pm-panel')||m.querySelector('[data-act="modal-stop"]'); const html=p?p.innerHTML:''; m.innerHTML=''; syncScrollLock(); return html; }
function npxClean(html,kind){ const d=document.createElement('div'); d.innerHTML=html; d.querySelectorAll('[data-act="modal-close"],.pm-grab').forEach(b=>b.remove()); if(kind==='atp') d.querySelectorAll('.pm-head').forEach(x=>x.remove()); return d.innerHTML; }
function npxOpen(kind,id,html,title,icon){ const h=npxHost(), same=NPX.kind===kind&&!!h.querySelector('.npx-panel:not(.drawer-out)'), sc=h.querySelector('.npx-scroll'), y=same&&sc?sc.scrollTop:0;
  if(state.queueOpen){ const q=nqQ(); state.queueOpen=false; if(q){ q.innerHTML=''; q.classList.remove('nq'); } }
  NPX.kind=kind; NPX.id=id; h.classList.add('nq');
  h.innerHTML=`<div class="npx-panel ${same?'npx-still':'drawer-in'}" role="dialog" aria-label="${esc(title)}" data-testid="np-sheet-${kind}">
    <div class="queue-head npx-head flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><button type="button" data-act="npx-close" data-testid="np-sheet-close" aria-label="Close ${esc(title)}" title="Close" class="queue-close grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/12 bg-white/5 hover:bg-white/10"><i data-lucide="arrow-left" style="width:18px;height:18px"></i></button><div class="queue-title flex min-w-0 items-center justify-end gap-2 text-right" data-testid="np-sheet-title"><i data-lucide="${icon}" class="text-[color:var(--treesh-purple)]" style="width:18px;height:18px"></i><h3 class="clamp-1 text-lg font-bold">${esc(title)}</h3></div></div>
    <div class="npx-scroll min-h-0 flex-1 overflow-y-auto soft-scroll overscroll-contain px-4 pb-8 pt-4" data-testid="np-sheet-body">${html}</div></div>`;
  icons(); const n=h.querySelector('.npx-scroll'); if(n&&y) n.scrollTop=y;
  try{ nqGeom(h); const r=npiRoot(); if(r&&!r.classList.contains('nq-open')){ void r.offsetHeight; r.classList.add('nq-open'); } }catch(e){ console.warn('npx',e); }
  clearTimeout(NPI.t); NPI.t=0; if(NPI.on) npiWake(false,true); }
function npxClose(instant){ if(!NPX.kind) return; NPX.kind=null; NPX.id=null; const h=document.getElementById('npx'), r=npiRoot(); if(r&&!state.queueOpen) r.classList.remove('nq-open');
  const pn=h&&h.querySelector('.npx-panel'); if(!h) return; if(!pn||instant){ h.innerHTML=''; h.classList.remove('nq'); npiArm(); return; }
  pn.classList.remove('drawer-in','npx-still'); pn.classList.add('drawer-out'); setTimeout(()=>{ if(!NPX.kind){ h.innerHTML=''; h.classList.remove('nq'); } },340); npiArm(); }
const _om9zzzp=openMetadata; openMetadata=function(songId){ if(!npxCan()) return _om9zzzp.apply(this,arguments); const s=SONG_BY_ID[songId]; if(!s) return;
  npxOpen('meta',songId,npxClean(npxGrab(_om9zzzp,[songId]),'meta'),'Song details','info'); };
const _oatp9zzzp=openAddToPlaylist; openAddToPlaylist=function(songId){ if(!npxCan()) return _oatp9zzzp.apply(this,arguments);
  npxOpen('atp',songId,npxClean(npxGrab(_oatp9zzzp,[songId]),'atp'),'Add to playlist','list-plus'); };
const _cpl9zzzp=createPlaylist; createPlaylist=function(){ const r=_cpl9zzzp.apply(this,arguments); if(NPX.kind==='atp'){ const id=NPX.id; setTimeout(()=>{ if(NPX.kind==='atp') openAddToPlaylist(id); },240); } return r; };
const _oq9zzzp=renderQueue; renderQueue=function(){ if(state.queueOpen&&NPX.kind){ NPX.kind=null; const h=document.getElementById('npx'); if(h){ h.innerHTML=''; h.classList.remove('nq'); } } return _oq9zzzp.apply(this,arguments); };
const _cnp9zzzp=closeNP; closeNP=function(){ if(NPX.kind) npxClose(); return _cnp9zzzp.apply(this,arguments); };
const _npiCan9zzzp=npiCan; npiCan=function(){ return !NPX.kind&&_npiCan9zzzp.apply(this,arguments); };
const _osc9zzzp=onSongChange; onSongChange=function(){ const r=_osc9zzzp.apply(this,arguments); try{ const s=curSong(); if(NPX.kind==='meta'&&s&&NPX.id!==s.id) openMetadata(s.id); if(state.showLyrics) lyhUpdate(true); }catch(e){} return r; };
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="npx-close"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); npxClose(); },true);
document.addEventListener('keydown',e=>{ if(e.key!=='Escape'||!NPX.kind) return; if(document.querySelector('#modal > *, #modal2 > *')) return; e.preventDefault(); e.stopImmediatePropagation(); npxClose(); },true);
window.addEventListener('resize',()=>{ if(!NPX.kind) return; clearTimeout(window._npxRz); window._npxRz=setTimeout(()=>{ const h=document.getElementById('npx'); if(h&&NPX.kind) nqGeom(h); },90); },{passive:true});

/* lyrics spotlight header: big cover, the whole title, and the singers as photo pills under it (always on with the setting, or while the controls are hidden) */
state.lyHead=LS.get('treesh_ly_head',false);
const LYH={key:''};
function lyhNames(s){ const out=[], seen=new Set(), add=(n,id)=>{ const f=id&&typeof ARTIST_BY_ID!=='undefined'&&ARTIST_BY_ID[id]?{name:ARTIST_BY_ID[id].name,img:ARTIST_BY_ID[id].image,id}:lyFace(s,n); const k=lyNk(f.name||n); if(!k||seen.has(k)) return; seen.add(k); out.push({name:f.name||n,image:f.img||null,id:f.id||null}); };
  const ids=(s.artistIds||[]).filter(Boolean); if(ids[0]) add(s.artist,ids[0]); else add(s.artist,null);
  String(s.featuring||'').split(/\s*(?:,|&|\band\b|\/)\s*/i).map(x=>x.trim()).filter(Boolean).forEach(n=>add(n,null)); ids.slice(1).forEach(id=>add('',id)); return out.filter(a=>a.name); }
function lyhInfo(s){ const L=s.lyrics||[], idx=lyIdx(L,state.currentTime||0), sec=idx>=0&&L[idx]?L[idx].sec:null, d=sec?lyDuo(s,sec):null;
  if(d) return {sec,role:d.role||'',duo:true,arts:[d.a,d.b].map(f=>({name:f.name,image:f.img,id:f.id}))};
  const info=sec?parseSection(sec,s):null, arts=info&&info.artists&&info.artists.length?info.artists:lyhNames(s); return {sec,role:info&&info.role||'',duo:false,arts}; }
function lyhPill(a,i){ const av=a.image?img(a.image,'h-full w-full object-cover'):`<b>${esc((a.name||'?').charAt(0).toUpperCase())}</b>`;
  return `<button type="button" data-act="perf-artist" data-name="${esc(a.name)}" data-id="${esc(a.id||'')}" data-testid="lyh-pill-${slug(a.name)}" aria-label="About ${esc(a.name)}" class="lyh-pill press" style="--i:${i}"><span class="lyh-av">${av}</span><span class="lyh-nm clamp-1">${esc(a.name)}</span><span class="lyh-eq" aria-hidden="true"><i></i><i></i><i></i></span></button>`; }
function lyhUpdate(force){ const c=document.querySelector('#np .lyh-cast'), s=curSong(); if(!c||!s) return; const o=perfOpts(), I=lyhInfo(s), key=s.id+'|'+(I.sec||'')+'|'+(o.show?1:0);
  if(!force&&c.dataset.key===key) return; c.dataset.key=key;
  c.innerHTML=o.show?`${I.role?`<span class="lyh-sec" data-testid="lyh-section">${esc(I.role)}</span>`:''}${I.arts.map(lyhPill).join('')}`:''; c.dataset.duo=I.duo?'1':''; c._who=null; lyhSpeak(); lyhPlay(); }
function lyhSpeak(){ const c=document.querySelector('#np .lyh-cast'); if(!c||c.dataset.duo!=='1') return; const s=curSong(); if(!s) return; const L=s.lyrics||[], t=state.currentTime||0, idx=lyIdx(L,t); if(idx<0) return;
  const who=lyWhoAt(s,L,idx,t); if(c._who===who) return; c._who=who; c.querySelectorAll('.lyh-pill').forEach((p,k)=>{ p.classList.toggle('ly-speak',k===who); p.classList.toggle('ly-quiet',k!==who); }); }
function lyhPlay(){ const c=document.querySelector('#np .lyh-cast'); if(c) c.classList.toggle('is-play',!!state.isPlaying); }
function lyhMount(r){ const side=r.querySelector('.np-side'), row=side&&side.firstElementChild; if(!row||row.querySelector('.lyh-cast')) return; const tools=row.querySelector('#np-lyric-tools');
  const el=document.createElement('div'); el.className='lyh-cast'; el.setAttribute('data-testid','lyh-cast'); if(tools) row.insertBefore(el,tools); else row.appendChild(el); lyhUpdate(true); }
const _upf9zzzp=updatePerformer; updatePerformer=function(){ const r=_upf9zzzp.apply(this,arguments); try{ lyhUpdate(); }catch(e){} return r; };
const _lss9zzzp=lySpeakSync; lySpeakSync=function(){ const r=_lss9zzzp.apply(this,arguments); try{ lyhSpeak(); }catch(e){} return r; };
const _upi9zzzp=updatePlayIcons; updatePlayIcons=function(){ const r=_upi9zzzp.apply(this,arguments); try{ lyhPlay(); }catch(e){} return r; };
function lyhToggle(){ state.lyHead=!state.lyHead; LS.set('treesh_ly_head',state.lyHead); const r=npiRoot(); if(r) r.classList.toggle('lyh',!!(state.lyHead&&state.showLyrics));
  npsSync(); document.querySelectorAll('[data-testid="settings-ly-head"]').forEach(b=>{ b.outerHTML=LYH_CARD(); }); icons();
  toast(state.lyHead?'Spotlight header on':'Spotlight header off',state.lyHead?'Lyrics show the big cover, full title and singers on top':'Back to the compact lyrics header'); }
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="ly-head"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); lyhToggle(); },true);
const LYH_SW=()=>npsSwitch('ly-head','np-style-ly-head-toggle',!!state.lyHead,'panel-top','Lyrics spotlight header','Big cover, full title and singer pills above the lyrics, controls stay');
const LYH_CARD=()=>toggleCard('ly-head','settings-ly-head',!!state.lyHead,'panel-top','Lyrics spotlight header','Show the big cover, the full song title and the singers (with photos) above the lyrics, even while the controls are showing');
const _npsH9zzzp=npsHtml; npsHtml=function(){ const h=_npsH9zzzp.apply(this,arguments), sw=NPI_SW(), j=h.indexOf(sw); if(j>=0) return h.slice(0,j+sw.length)+LYH_SW()+h.slice(j+sw.length);
  const i=h.indexOf('<div class="nps-opts">'); return i<0?h:h.slice(0,i+22)+LYH_SW()+h.slice(i+22); };
const _npSet9zzzp=npSettingsHtml; npSettingsHtml=function(){ const h=_npSet9zzzp.apply(this,arguments), i=h.indexOf('</div></section>'); return i<0?h:h.slice(0,i)+LYH_CARD()+h.slice(i); };
