/* ---------- P9zzzs2: song map. Tap the part tag (Verse, Hook, Chorus...) on the singer pills to see every part of the song and jump to it ---------- */
const LYTM_COL=[[/hook|chorus|refrain/i,'#f472b6'],[/pre/i,'#fbbf24'],[/bridge/i,'#34d399'],[/intro|outro/i,'#60a5fa'],[/verse/i,'#a78bfa']];
const lysmCol=r=>{ const pre=/pre/i.test(r); if(pre) return '#fbbf24'; const m=LYTM_COL.find(x=>x[0].test(r)); return m?m[1]:'#94a3b8'; };
const lysmKind=r=>String(r||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/\s*\d+\s*$/,'').trim()||'Part';
function lysmParts(s){ const L=(s&&s.lyrics)||[], out=[]; let last=null;
  L.forEach((l,i)=>{ if(!l||!l.text) return; const sec=l.sec||''; if(!sec){ if(last) last.n++; return; } if(!last||last.sec!==sec){ const info=parseSection(sec,s)||{role:sec,artists:[]}; last={sec,role:info.role||sec,artists:info.artists||[],t:typeof l.t==='number'?l.t:null,i,text:l.text,n:1}; out.push(last); } else last.n++; });
  const dur=(state.duration||(audio&&audio.duration)||0); out.forEach((p,k)=>{ const nx=out[k+1]; p.end=nx&&nx.t!=null?nx.t:(dur||null); });
  return out; }
function lysmCur(parts){ const t=audio?audio.currentTime:0; let c=-1; parts.forEach((p,k)=>{ if(p.t!=null&&p.t<=t+.25) c=k; }); return c; }
function lysmHtml(s){ const P=lysmParts(s), cur=lysmCur(P), dur=state.duration||(audio&&audio.duration)||(P.length&&P[P.length-1].end)||0, synced=P.some(p=>p.t!=null), kinds={};
  P.forEach(p=>{ const k=lysmKind(p.role); kinds[k]=(kinds[k]||0)+1; }); const f=LYTM.f;
  const bar=synced&&dur?`<div class="lyt-map" data-testid="lyt-map">${P.map((p,k)=>{ const a=p.t||0, b=p.end||dur; return `<button type="button" data-lyt-go="${k}" class="lyt-seg${k===cur?' is-cur':''}" style="--w:${Math.max(.6,(b-a)/dur*100)}%;--c:${lysmCol(p.role)};--k:${k}" title="${esc(p.role)} \u00b7 ${fmt(a)}" aria-label="Jump to ${esc(p.role)}"></button>`; }).join('')}<i class="lyt-head" style="--p:${Math.min(100,(audio?audio.currentTime:0)/dur*100)}%"></i></div>`:'';
  const chips=Object.keys(kinds).length>1?`<div class="lyt-chips no-scrollbar" data-testid="lyt-filters"><button type="button" data-lyt-f="" class="lyt-chip${!f?' on':''}" data-testid="lyt-filter-all">All <b>${P.length}</b></button>${Object.keys(kinds).map(k=>`<button type="button" data-lyt-f="${esc(k)}" data-testid="lyt-filter-${slug(k)}" class="lyt-chip${f===k?' on':''}" style="--c:${lysmCol(k)}"><i></i>${esc(k)} <b>${kinds[k]}</b></button>`).join('')}</div>`:'';
  const items=P.map((p,k)=>({p,k})).filter(x=>!f||lysmKind(x.p.role)===f).map(({p,k},j)=>{ const on=k===cur, dis=p.t==null;
    return `<button type="button" data-lyt-go="${k}" data-testid="lyt-part-${k}" class="lyt-it${on?' is-cur':''}${dis?' is-off':''}" style="--c:${lysmCol(p.role)};--j:${j}"${dis?' aria-disabled="true"':''}>
      <span class="lyt-n">${String(k+1).padStart(2,'0')}</span>
      <span class="lyt-mid"><span class="lyt-role">${esc(p.role)}${on?'<span class="lyt-eq" aria-label="Playing now"><i></i><i></i><i></i></span>':''}</span><span class="lyt-line clamp-1">\u201c${esc(p.text)}\u201d</span>
        ${p.artists.length?`<span class="lyt-who">${p.artists.slice(0,4).map(a=>`<span class="lyt-av">${a.image?img(a.image,'h-full w-full object-cover','alt=""'):esc((a.name||'?').charAt(0))}</span>`).join('')}<small class="clamp-1">${esc(p.artists.map(a=>a.name).join(' & '))}</small></span>`:''}</span>
      <span class="lyt-t">${dis?'<i data-lucide="clock-alert"></i>':`<b>${fmt(p.t)}</b>`}<small>${p.n} line${p.n!==1?'s':''}</small></span></button>`; }).join('');
  return `<div class="lyt-panel" role="dialog" aria-label="Song map" data-testid="lyt-panel"><span class="lyt-glow" aria-hidden="true"></span>
    <div class="lyt-hd"><span class="lyt-ic"><i data-lucide="map"></i></span><div class="min-w-0"><p class="lyt-k">Song map</p><h3 class="clamp-1">${esc(s.title)}</h3><small>${P.length} part${P.length!==1?'s':''}${synced?' \u00b7 tap one to jump there':' \u00b7 not synced to the beat yet'}</small></div><button type="button" data-lyt-x data-testid="lyt-close" class="lyt-x press" aria-label="Close"><i data-lucide="x"></i></button></div>
    ${bar}${chips}<div class="lyt-list soft-scroll" data-testid="lyt-list">${items||'<p class="lyt-empty">No parts tagged in these lyrics yet.</p>'}</div></div>`; }
const LYTM={on:false,f:'',iv:0,id:null};
function lysmHost(){ const r=npiRoot()||document.querySelector('#np [data-testid="now-playing"]'); return r; }
function lysmOpen(){ const s=curSong(); const r=lysmHost(); if(!s||!r) return; if(!lysmParts(s).length){ toast('No parts tagged yet','This song\u2019s lyrics don\u2019t have Verse or Hook tags'); return; }
  let h=document.getElementById('lyt'); if(!h){ h=document.createElement('div'); h.id='lyt'; h.setAttribute('data-testid','lyt-root'); r.appendChild(h); }
  LYTM.on=true; LYTM.id=s.id; h.className='lyt'; h.innerHTML=`<div class="lyt-bd" data-lyt-x></div>${lysmHtml(s)}`; icons(); requestAnimationFrame(()=>h.classList.add('is-in'));
  const c=h.querySelector('.lyt-it.is-cur'); if(c) setTimeout(()=>{ try{ c.scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){} },260);
  clearInterval(LYTM.iv); LYTM.iv=setInterval(lysmTick,400); }
function lysmPaint(){ const h=document.getElementById('lyt'), s=curSong(); if(!h||!s) return; const pn=h.querySelector('.lyt-panel'), y=(h.querySelector('.lyt-list')||{}).scrollTop||0; const d=document.createElement('div'); d.innerHTML=lysmHtml(s); pn.replaceWith(d.firstElementChild); h.querySelector('.lyt-panel').classList.add('no-anim'); const l=h.querySelector('.lyt-list'); if(l) l.scrollTop=y; icons(); }
function lysmTick(){ const h=document.getElementById('lyt'); if(!h||!LYTM.on){ clearInterval(LYTM.iv); return; } const s=curSong(); if(!s||s.id!==LYTM.id){ lysmClose(); return; }
  const P=lysmParts(s), cur=lysmCur(P), dur=state.duration||(audio&&audio.duration)||0; const hd=h.querySelector('.lyt-head'); if(hd&&dur) hd.style.setProperty('--p',Math.min(100,audio.currentTime/dur*100)+'%');
  const was=h.querySelector('.lyt-it.is-cur'); if(String(cur)===(was?was.dataset.lytGo:'-1')) return;
  h.querySelectorAll('.lyt-it.is-cur, .lyt-seg.is-cur').forEach(x=>x.classList.remove('is-cur')); h.querySelectorAll('.lyt-eq').forEach(x=>x.remove());
  h.querySelectorAll(`[data-lyt-go="${cur}"]`).forEach(x=>{ x.classList.add('is-cur'); const r=x.querySelector('.lyt-role'); if(r) r.insertAdjacentHTML('beforeend','<span class="lyt-eq" aria-label="Playing now"><i></i><i></i><i></i></span>'); }); }
function lysmClose(){ const h=document.getElementById('lyt'); LYTM.on=false; clearInterval(LYTM.iv); if(!h) return; h.classList.remove('is-in'); h.classList.add('is-out'); setTimeout(()=>{ if(!LYTM.on) h.remove(); },360); }
function lysmGo(k){ const s=curSong(); const p=lysmParts(s)[k]; if(!p||p.t==null) return; seekTo(Math.max(0,p.t-.05)); if(audio&&audio.paused) togglePlay(); try{ resumeLyricAutoScroll&&resumeLyricAutoScroll(); }catch(e){}
  const b=document.querySelector(`#lyt [data-lyt-go="${k}"].lyt-it`); if(b) b.classList.add('is-jump'); setTimeout(lysmClose,320); }

/* the part tag on the singer pills becomes a button */
const _upf9zzzs2=updatePerformer; updatePerformer=function(sec){ const r=_upf9zzzs2.apply(this,arguments); try{ lysmTagWire(); }catch(e){} return r; };
function lysmTagWire(){ const box=document.getElementById('np-performer'); if(!box) return; const sw=box.querySelector('.perf-swap'); if(!sw||sw._lyt) return; sw._lyt=1;
  if(sw.matches('[data-act="perf-section"]')){ sw.dataset.act='lysm-open'; sw.classList.add('lyt-tag-solo'); sw.setAttribute('aria-label','Open the song map'); return; }
  const role=[...sw.querySelectorAll('span')].find(x=>/uppercase/.test(x.className)); if(!role) return;
  role.setAttribute('data-act','lysm-open'); role.setAttribute('role','button'); role.setAttribute('tabindex','0'); role.setAttribute('data-testid','perf-tag-button'); role.setAttribute('aria-label','Open the song map'); role.classList.add('lyt-tag'); }
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest; if(!t) return;
  const o=e.target.closest('[data-act="lysm-open"]'); if(o){ e.preventDefault(); e.stopImmediatePropagation(); if(o.closest('#lyric-pop')) try{ closeLyricPop(); }catch(x){} lysmOpen(); return; }
  if(!e.target.closest('#lyt')) return;
  if(e.target.closest('[data-lyt-x]')){ e.preventDefault(); e.stopImmediatePropagation(); lysmClose(); return; }
  const f=e.target.closest('[data-lyt-f]'); if(f){ e.preventDefault(); e.stopImmediatePropagation(); LYTM.f=f.dataset.lytF; lysmPaint(); return; }
  const g=e.target.closest('[data-lyt-go]'); if(g){ e.preventDefault(); e.stopImmediatePropagation(); lysmGo(+g.dataset.lytGo); return; }
  e.stopPropagation(); },true);
document.addEventListener('keydown',e=>{ if(LYTM.on&&e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); lysmClose(); } else if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.closest&&e.target.closest('[data-act="lysm-open"]')){ e.preventDefault(); lysmOpen(); } },true);
const _cnp9zzzs2=closeNP; closeNP=function(){ if(LYTM.on){ LYTM.on=false; clearInterval(LYTM.iv); const h=document.getElementById('lyt'); if(h) h.remove(); } return _cnp9zzzs2.apply(this,arguments); };
const _rnp9zzzs2=renderNP; renderNP=function(){ const keep=LYTM.on, r=_rnp9zzzs2.apply(this,arguments); if(keep){ const h=lysmHost(); if(h&&!document.getElementById('lyt')) lysmOpen(); } return r; };
/* desktop lyrics side by side: the cover keeps the chosen player style (record player, CD, polaroid...) */
function dlyArtSync(){ const r=document.querySelector('#np .np9[data-np-root]'); if(!r) return; const w=r.querySelector('.np-side [data-act="toggle-lyrics"] > div:first-child'), s=curSong(); if(!w||!s) return;
  const st=npStyle(), on=r.classList.contains('dly')&&!r.classList.contains('dly-focus')&&st!=='default'&&st!=='full';
  w.classList.toggle('dly-st',on); let a=w.querySelector(':scope > .np9-art');
  if(!on){ if(a){ a.remove(); w.querySelectorAll(':scope > img').forEach(i=>i.style.display=''); } return; }
  if(!a||a.dataset.st!==st||a.dataset.id!==s.id){ if(a) a.remove(); w.insertAdjacentHTML('beforeend',`<div class="np9-art st-${st} ${state.isPlaying?'is-playing':'is-paused'}" data-st="${st}" data-id="${esc(s.id)}" data-testid="dly-styled-cover" style="--glow:${rgb(state.palette&&state.palette[0],0.55)}">${npArtInner(st,s)}</div>`); a=w.lastElementChild; }
  w.querySelectorAll(':scope > img').forEach(i=>i.style.display='none'); a.style.setProperty('--sz',(w.offsetWidth||300)+'px');
  if(!w._ro&&window.ResizeObserver){ w._ro=new ResizeObserver(()=>{ const x=w.querySelector(':scope > .np9-art'); if(x) x.style.setProperty('--sz',w.offsetWidth+'px'); }); w._ro.observe(w); } }
const _rnpArt9zzzs2=renderNP; renderNP=function(){ const r=_rnpArt9zzzs2.apply(this,arguments); try{ dlyArtSync(); }catch(e){ console.warn('dlyArt',e); } return r; };
const _upi9zzzs2=updatePlayIcons; updatePlayIcons=function(){ const r=_upi9zzzs2.apply(this,arguments); document.querySelectorAll('#np .dly-st > .np9-art').forEach(a=>{ a.classList.toggle('is-playing',!!state.isPlaying); a.classList.toggle('is-paused',!state.isPlaying); }); return r; };
/* desktop: opening and closing lyrics morphs the cover, title and controls instead of jumping */
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#np [data-act="toggle-lyrics"]'); if(!b||b._vt||!dnpMQ.matches||!document.startViewTransition||npmReduced()||(state.karaoke&&state.karFull)) return;
  e.preventDefault(); e.stopImmediatePropagation(); const tag=[]; const nm=(sel,n)=>{ const el=[...document.querySelectorAll(sel)].find(x=>x.getClientRects().length); if(el){ el.style.viewTransitionName=n; tag.push(el); } };
  const r=document.querySelector('#np .np9[data-np-root]'); if(r&&!r.classList.contains('dly')){ nm('#np [data-testid="np-artwork"]','dly-cover'); nm('#np [data-testid="np-title"]','dly-title'); nm('#np .np9-dock','dly-foot'); }
  let vt; try{ vt=document.startViewTransition(()=>{ tag.forEach(x=>x.style.viewTransitionName=''); b._vt=1; try{ b.click(); } finally{ b._vt=0; } }); }catch(err){ tag.forEach(x=>x.style.viewTransitionName=''); b._vt=1; b.click(); b._vt=0; return; }
  vt.finished.catch(()=>{}).finally(()=>tag.forEach(x=>x.style.viewTransitionName='')); vt.ready.catch(()=>{}); },true);
/* desktop player: the E tag is glued to the last word of the song name */
function npEGlue(){ if(!dnpMQ.matches) return; document.querySelectorAll('#np .np9-meta [data-testid="np-title"]').forEach(t=>{ const e=t.parentElement&&t.parentElement.querySelector(':scope > .np9-e'); if(!e||t.querySelector('.np9-eg')) return; const txt=t.textContent, i=txt.lastIndexOf(' ');
  t.textContent=i>0?txt.slice(0,i+1):''; const g=document.createElement('span'); g.className='np9-eg'; g.textContent=i>0?txt.slice(i+1):txt; g.appendChild(e); t.appendChild(g); }); }
const _rnpE9zzzs2=renderNP; renderNP=function(){ const r=_rnpE9zzzs2.apply(this,arguments); try{ npEGlue(); setTimeout(npEGlue,0); setTimeout(npEGlue,300); }catch(e){} return r; };
const _oscE9zzzs2=onSongChange; onSongChange=function(){ const r=_oscE9zzzs2.apply(this,arguments); setTimeout(npEGlue,0); setTimeout(npEGlue,300); return r; };
dnpMQ.addEventListener&&dnpMQ.addEventListener('change',()=>setTimeout(npEGlue,50));
/* lyric theme now lives inside the Player style sheet; the separate button is gone */
const _npsH9zzzs2=npsHtml; npsHtml=function(){ const h=_npsH9zzzs2.apply(this,arguments), s=curSong(); if(!s||!lytHasText(s)) return h; const i=h.lastIndexOf('</div></div>'); if(i<0) return h;
  const pinned=!!lytPins()[s.id], cur=lytFor(s);
  const sec=`<div class="nps-pp nps-lyt" id="nps-lyt-sec" data-testid="np-style-lyrics"><p class="nps-pp-h"><i data-lucide="swatch-book"></i>Lyric theme</p><div class="nps-grid lyt-grid">${lytTiles(cur,'','lyt-opt')}</div><div class="nps-opts">${npsSwitch('lyt-pin','lyt-pin-toggle',pinned,'pin','Only for this song',pinned?`${esc(s.title)} keeps ${esc(lytName(cur))}. Other songs use ${esc(lytName(lytAll()))}`:`Pin the theme you pick to ${esc(s.title)}`)}${lytMulti(s)?npsSwitch('lyt-duet','lyt-duet-toggle',duetOn(),'palette','Color lines by singer','Each artist on this song gets their own color'):''}</div></div>`;
  return h.slice(0,i)+sec+h.slice(i); };
const _lytR9zzzs2=lytRefresh; lytRefresh=function(){ const r=_lytR9zzzs2.apply(this,arguments); try{ const n=document.getElementById('nps-root'); if(state.npsOpen&&n&&n.dataset.kind!=='lyt') npsSync(); }catch(e){} return r; };
const _lytD9zzzs2=lytDuet; lytDuet=function(){ const r=_lytD9zzzs2.apply(this,arguments); try{ if(state.npsOpen) npsSync(); }catch(e){} return r; };
lytOpen=function(){ try{ closeLyricPop(); }catch(e){} npsOpen(); setTimeout(()=>{ const sec=document.getElementById('nps-lyt-sec'), sc=sec&&sec.closest('.nps-scroll'); if(sc) sc.scrollTo({top:sec.offsetTop-12,behavior:'smooth'}); sec&&sec.classList.add('is-flash'); },320); };
const _lth9zzzs2=lyricToolsHtml; lyricToolsHtml=function(){ return String(_lth9zzzs2.apply(this,arguments)||'').replace(/<button data-act="lyt-open" data-testid="lyt-open-button[^"]*"[\s\S]*?<\/button>/g,''); };
const _ltd9zzzs2=lyricToolsDesktopRow; lyricToolsDesktopRow=function(){ return String(_ltd9zzzs2.apply(this,arguments)||'').replace(/<button data-act="lyt-open" data-testid="lyt-open-button[^"]*"[\s\S]*?<\/button>/g,''); };
/* lyrics box: "Resume auto-scroll" always shows while you're scrolling by hand, in every player layout */
document.addEventListener('pointerdown',e=>{ const l=e.target&&e.target.closest&&e.target.closest('#np-lyrics'); if(l&&e.offsetX>l.clientWidth-2) pauseLyricAutoScroll(); },true);
document.addEventListener('keydown',e=>{ if(/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#np-lyrics')) pauseLyricAutoScroll(); },true);
document.addEventListener('touchmove',e=>{ if(e.target&&e.target.closest&&e.target.closest('#np-lyrics')) pauseLyricAutoScroll(); },{capture:true,passive:true});
document.addEventListener('wheel',e=>{ if(e.target&&e.target.closest&&e.target.closest('#np-lyrics, #np-lyric-region')) pauseLyricAutoScroll(); },{capture:true,passive:true});
setInterval(()=>{ const rb=document.getElementById('lyric-resume'); if(!rb) return; const on=_lyricUserScrollUntil>Date.now(); if(rb.classList.contains('hidden')===on) rb.classList.toggle('hidden',!on); },400);
/* desktop lyrics row: a tags button opens the same song map */
{ const _ltdLys=lyricToolsDesktopRow; lyricToolsDesktopRow=function(s){ const h=_ltdLys.apply(this,arguments); if(!h||!s||!lysmParts(s).length) return h; const k='<div class="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">';
  return h.replace(k,k+`<button data-act="lysm-open" data-testid="lyt-tags-button-d" aria-label="All lyric tags" title="All lyric tags" class="press grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-black/45 text-white/85 backdrop-blur-md hover:bg-white/15"><i data-lucide="tags" style="width:17px;height:17px"></i></button>`); }; }
