/* ---------- P9zzzth: album as an in-app page; performer pill colours + contrast; settings moves; notification links; Lyric Show singers ---------- */
/* ===== album page lives in the app shell like song + playlist pages ===== */
function albPageHtml(){ const a=albFor(state.param); if(!a) return `<div class="space-y-4"><button type="button" data-act="alb-back" data-testid="album-close" class="flex items-center gap-2 text-sm text-white/60 hover:text-white"><i data-lucide="arrow-left" style="width:16px;height:16px"></i>Back</button><p class="text-white/60">Album not found.</p></div>`;
  state.contextList=a.songs; const h=albHtml(a), d=document.createElement('div'); d.innerHTML=h; const pg=d.querySelector('.albx-pg'); pg.querySelector('.albx-bar')?.remove(); pg.querySelector('.albx-x')?.remove(); pg.classList.remove('soft-scroll');
  const bg=d.querySelector('.albx-bd i'); const cover=bg?bg.getAttribute('style'):'';
  return `<div class="albv albx2" data-key="${esc(a.key)}" data-testid="album-view"><button type="button" data-act="alb-back" data-testid="album-close" class="albv-back press"><i data-lucide="arrow-left"></i>Back</button><div class="albv-card"><div class="albv-bg" aria-hidden="true"><i style="${cover}"></i></div>${pg.outerHTML}</div></div>`; }
{ const _vl=viewLibrary; viewLibrary=function(){ if(state.view==='album') return albPageHtml(); return _vl.apply(this,arguments); }; }
albOpen=function(key){ if(state.view==='album'&&state.param===key){ const o=document.querySelector('.albv'), a=albFor(key); if(o&&a) albPaintNow(o,a); return; } try{ if(state.npOpen) closeNP(); }catch(e){} state._albFrom=state.view; navigate('album',key); window.scrollTo(0,0); requestAnimationFrame(()=>{ const a=albFor(key), o=document.querySelector('.albv'); if(a&&o){ albTone(a,o); const h=o.querySelector('h1'); try{ nfit(h); }catch(e){} } }); };
albClose=function(){ if(state.view!=='album') return; if(history.length>1) history.back(); else navigate('library'); };
document.addEventListener('click',e=>{ const t=e.target; if(!t||!t.closest) return; const o=t.closest('.albv'); if(!o) return; const a=albFor(o.dataset.key);
  if(t.closest('[data-act="alb-back"]')){ e.preventDefault(); e.stopImmediatePropagation(); albClose(); return; }
  if(t.closest('[data-albx-close-after]')) return;
  const pl=t.closest('[data-albx-play]'), sh=t.closest('[data-albx-shuffle]'), row=t.closest('[data-act="play"][data-id]');
  if(a&&(pl||sh||row)){ e.preventDefault(); e.stopImmediatePropagation(); const np=curSong(); if(pl&&np&&a.songs.some(s=>s.id===np.id)&&!row){ togglePlay(); return; } const list=sh?a.songs.slice().sort(()=>Math.random()-.5):a.songs; playSong(row?SONG_BY_ID[row.dataset.id]:list[0],list); setTimeout(()=>{ const x=document.querySelector('.albv'); if(x) albPaintNow(x,a); },150); } },true);
{ const _ps=playSong; playSong=function(){ const r=_ps.apply(this,arguments); setTimeout(()=>{ const o=document.querySelector('.albv'), a=o&&albFor(o.dataset.key); if(a) albPaintNow(o,a); },200); return r; }; }

/* ===== performer pills: colour overrides that work on every style + automatic contrast ===== */
const PPO_SW=['#ffffff','#111114','#9328ff','#ff2d78','#22d3ee','#34d399','#facc15','#f97316'];
const PPO_K=[['ovText','Text'],['ovName','Names'],['ovBg','Badge'],['ovPill','Pills']];
function ppoApply(){ const o=perfOpts(), de=document.documentElement; PPO_K.forEach(([k])=>{ const v=o[k]||'', c='pps-'+k.toLowerCase(); de.classList.toggle(c,!!v); if(v) de.style.setProperty('--'+c,v); else de.style.removeProperty('--'+c); }); }
function ppoHtml(tp){ const o=perfOpts(); return `<div class="ppo" data-testid="${tp}-pps-colors"><p class="pps-lab">Colours <small>work with every style</small></p>${PPO_K.map(([k,l])=>{ const v=o[k]||''; return `<div class="ppo-row"><span class="ppo-l">${l}</span><div class="ppo-sw no-scrollbar"><button type="button" data-ppo="${k}:" data-testid="${tp}-pps-${k}-auto" class="ppo-auto press${v?'':' on'}" aria-pressed="${!v}">Auto</button>${PPO_SW.map(c=>`<button type="button" data-ppo="${k}:${c}" data-testid="${tp}-pps-${k}-${c.slice(1)}" class="ppo-s press${v.toLowerCase()===c?' on':''}" style="--c:${c}" aria-label="${l} ${c}" aria-pressed="${v.toLowerCase()===c}"></button>`).join('')}<label class="ppo-any press${v&&!PPO_SW.includes(v.toLowerCase())?' on':''}" title="Any colour"><input type="color" value="${v||'#ffffff'}" data-ppo-in="${k}" data-testid="${tp}-pps-${k}-input" aria-label="Any ${l.toLowerCase()} colour"><i data-lucide="pipette"></i></label></div></div>`; }).join('')}</div>`; }
{ const _s=ppsSec; ppsSec=function(){ const h=_s.apply(this,arguments); if(perfOpts().show===false) return h; const i=h.lastIndexOf('</div>'); return h.slice(0,i)+ppoHtml('nps')+h.slice(i); }; }
{ const _s=ppsSettingsHtml; ppsSettingsHtml=function(){ const h=_s.apply(this,arguments); if(perfOpts().show===false) return h; const i=h.lastIndexOf('</div>'); return h.slice(0,i)+ppoHtml('settings')+h.slice(i); }; }
function ppoSet(k,v){ state.perfOpts=Object.assign({},perfOpts(),{[k]:v}); savePerfOpts(); ppoApply(); document.querySelectorAll('.ppo').forEach(el=>{ const tp=el.dataset.testid.replace('-pps-colors',''); el.outerHTML=ppoHtml(tp); }); icons(); document.querySelectorAll('.pps-stage').forEach(s=>{ try{ s.innerHTML=ppsSample(ppsOf()); }catch(e){} }); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-ppo]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const [k,v]=b.dataset.ppo.split(':'); ppoSet(k,v||''); },true);
document.addEventListener('change',e=>{ const i=e.target.closest&&e.target.closest('[data-ppo-in]'); if(i) ppoSet(i.dataset.ppoIn,i.value); },true);
document.addEventListener('input',e=>{ const i=e.target.closest&&e.target.closest('[data-ppo-in]'); if(!i) return; const k=i.dataset.ppoIn, c='pps-'+k.toLowerCase(); document.documentElement.classList.add(c); document.documentElement.style.setProperty('--'+c,i.value); },true);
function ppoLum(c){ const m=String(c).match(/[\d.]+/g); if(!m||m.length<3) return null; if(m.length>3&&+m[3]<.35) return null; const f=v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(+m[0])+.7152*f(+m[1])+.0722*f(+m[2]); }
function ppoBgLum(el,stop){ for(let n=el;n&&n!==stop.parentElement;n=n.parentElement){ const cs=getComputedStyle(n); if(cs.backgroundImage&&cs.backgroundImage!=='none'&&/gradient/.test(cs.backgroundImage)){ const m=cs.backgroundImage.match(/rgba?\([^)]+\)/g); if(m){ const L=m.map(ppoLum).filter(x=>x!=null); if(L.length) return L.reduce((a,b)=>a+b,0)/L.length; } } const l=ppoLum(cs.backgroundColor); if(l!=null) return l; } return .02; }
function ppoContrast(){ const o=perfOpts(); document.querySelectorAll('.perf-swap').forEach(sw=>{ if(!sw.offsetWidth) return; sw.querySelectorAll('*').forEach(el=>{ if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) return; const isName=!!el.closest('[data-act="perf-artist"],[data-testid^="perf-preview-pill"]'); if((isName&&o.ovName)||(!isName&&o.ovText)){ el.style.removeProperty('color'); return; }
    if(el.dataset.ppoFix) el.style.removeProperty('color'); const fg=ppoLum(getComputedStyle(el).color); if(fg==null) return; const bg=ppoBgLum(el,sw), r=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05); if(r<3.2){ el.style.setProperty('color',bg>.4?'#111114':'#ffffff','important'); el.dataset.ppoFix='1'; } else delete el.dataset.ppoFix; }); }); }
setInterval(()=>{ try{ ppoContrast(); }catch(e){} },900); ppoApply();

/* ===== settings: performer pills + clean lyrics live under Player & sound ===== */
SETJ_MAP['settings-perf']='audio';
{ const _ss=setjSecs; setjSecs=function(){ const out=_ss.apply(this,arguments), add=[]; out.forEach(s=>{ if(s.k==='settings-perf') return; const p=s.el.querySelector&&s.el.querySelector('[data-testid="settings-perf"]'); if(p){ p.remove(); add.push({k:'settings-perf',to:'lyrics',el:p}); } }); return out.concat(add); }; }

/* ===== notifications: links to songs, artists, albums and pages open inside Treesh ===== */
function ntRoute(u){ const q=u.searchParams, hm=(u.hash||'').match(/^#\/([a-z-]+)(?:\/([^?#]+))?/i), song=q.get('song')||(hm&&hm[1]==='song'?decodeURIComponent(hm[2]||''):'');
  const close=()=>{ try{ if(state.ntOpen) ntcClose(); }catch(e){} };
  if(song){ const s=SONG_BY_ID[song]; if(!s){ toast('That song isn\u2019t available'); return true; } close(); setTimeout(()=>{ playSong(s,vis(SONGS)); state.npOpen=true; renderNP(); try{ if(audio.paused&&typeof dlSongLanded==='function') dlSongLanded(s.id); }catch(e){} },state.ntOpen?240:0); return true; }
  const ar=q.get('artist')||(hm&&hm[1]==='artist'?decodeURIComponent(hm[2]||''):''); if(ar){ close(); navigate('artist',ar); return true; }
  const al=q.get('album')||(hm&&hm[1]==='album'?decodeURIComponent(hm[2]||''):''); if(al){ close(); albOpen(al); return true; }
  const pl=q.get('playlist'); if(pl){ close(); navigate('playlist',pl); return true; }
  if(hm&&hm[1]){ close(); navigate(hm[1],hm[2]?decodeURIComponent(hm[2]):undefined); return true; }
  const v=q.get('view'); if(v){ close(); navigate(v); return true; } return false; }
function ntSame(u){ return u.origin===location.origin||/(^|\.)treesh\.app$/i.test(u.hostname); }
{ const _po=puOpen; puOpen=function(url){ let u; try{ u=new URL(url,location.href); }catch(e){ return; } if(ntSame(u)){ if(ntRoute(u)) return; if(u.origin!==location.origin) url=location.origin+u.pathname+u.search+u.hash; } return _po.call(this,url); }; }
newsOpen=function(id){ const it=ntFind(id); if(!it||!it.url) return; ntMarkRead([id],true); ntbDismiss(id); let u; try{ u=new URL(it.url,location.href); }catch(e){ return; }
  if(!ntSame(u)){ window.open(u.href,'_blank','noopener'); return; } if(state.ntOpen) ntcClose(); setTimeout(()=>puOpen(u.href),state.ntOpen?220:0); };
{ const _fr=ntFromRow; ntFromRow=function(r){ const it=_fr.apply(this,arguments), d=(r&&r.data)||{}; const url=d.url||d.link||d.href; if(url&&!it.url){ it.url=url; if(it.kind==='staff'&&!it.actor) it.kind='news'; it.title=it.title||d.title; it.body=it.body||d.body||d.message; } return it; }; }

/* ===== Lyric Show: the real singers of each part, photo background only when chosen ===== */
LSH_BG.unshift(['photo','Full-screen artist']); if(!LSH_BG.some(x=>x[0]===LSH.bg)) LSH.bg='photo';
function lshPart(s,t){ try{ const P=lysmParts(s); let k=-1; P.forEach((p,i)=>{ if(p.t!=null&&p.t<=t+.05) k=i; }); return k>=0?P[k]:null; }catch(e){ return null; } }
lshSinger=function(s,L,i){ const t=L[i]?L[i].t:0, p=lshPart(s,t), A=(p&&p.artists&&p.artists.length?p.artists:[{name:s.artist,image:null}]).map(a=>{ if(!a.image&&a.id&&ARTIST_BY_ID[a.id]) a=Object.assign({},a,{image:ARTIST_BY_ID[a.id].image}); if(!a.image){ const m=Object.values(ARTIST_BY_ID).find(x=>x&&x.name&&x.name.toLowerCase()===String(a.name||'').toLowerCase()); if(m) a=Object.assign({},a,{image:m.image}); } return a; });
  const withImg=A.filter(a=>a.image), alt=withImg.length?withImg[(i||0)%withImg.length]:null;
  return {name:A.map(a=>a.name).join(' & '), url:(alt||{}).image||s.coverArt, all:A}; };
{ const _pb=lshPhotoBg; const _lb=lshBg; lshBg=function(x,W,H,t,rec){ if(LSH.bg==='photo'){ const s=curSong(); if(s){ const L=LSH.L||[]; _pb(x,W,H,t,s,L,Math.max(0,lshIdx(L,t)),rec,true); x.fillStyle='rgba(0,0,0,.42)'; x.fillRect(0,0,W,H); return; } } return _lb.apply(this,arguments); }; lshPhotoBg=function(x,W,H,t,s,L,i,rec,tint){ if(LSH.bg==='photo') return _pb.apply(this,arguments); lshBg(x,W,H,t,rec); const sg=lshSinger(s,L,i), o=lshImg(sg.url,900), im=lshOk(o,rec)?o.c:null;
  if(im){ const M=Math.min(W,H), w=M*.62, h=w*1.18, X=W-w-W*.06+Math.sin(t*.4)*M*.01, Y=H*.08+Math.cos(t*.35)*M*.01, r=M*.04; x.save(); x.shadowColor='rgba(0,0,0,.6)'; x.shadowBlur=M*.06; x.beginPath(); x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h); x.fillStyle='#000'; x.fill(); x.shadowBlur=0; x.clip(); lshCover(x,im,X,Y,w,h,1.08+.05*Math.sin(t*.2)); if(tint){ x.globalCompositeOperation='color'; x.fillStyle=lshA(LSH.cols[0],.35); x.fillRect(X,Y,w,h); x.globalCompositeOperation='source-over'; } x.restore(); }
  return sg; }; }
