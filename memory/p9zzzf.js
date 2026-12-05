/* ---------- P9zzzf: Photocap Text & Stickers merged into one tab ---------- */
{ const i=PS_TOOLS.findIndex(t=>t[0]==='stickers'); if(i>=0) PS_TOOLS.splice(i,1); const tx=PS_TOOLS.find(t=>t[0]==='text'); if(tx){ tx[1]='Text & Stickers'; tx[2]='sticker'; } }
const _psRT9zzzf=psRenderTool; psRenderTool=function(){ if(_cv&&_cv.tool==='stickers') _cv.tool='text'; const r=_psRT9zzzf.apply(this,arguments); const pane=document.querySelector('#ps-panel .ps-pane');
  if(pane&&_cv&&_cv.tool==='text'&&!pane.querySelector('[data-testid=ps-add-photo]')){ pane.insertAdjacentHTML('beforeend',`<button type="button" data-pc="add-photo" data-testid="ps-add-photo" class="pc-addimg press mt-3"><span><i data-lucide="image-plus"></i></span><b>Add an image</b><small>Photos and PNGs become their own layer</small></button>`); icons(); }
  return r; };
/* Instrum: sticky transport gets a solid band behind it once stuck so the page does not peek around the top bar */
function ixTpStuck(){ const r=document.querySelector('.ix-root.is-ph:not(.is-fs)'), tp=r&&r.querySelector('.ixp-tp'); if(!tp) return; const v=parseFloat(r.style.getPropertyValue('--ixtp'))||84; tp.classList.toggle('is-stuck',tp.getBoundingClientRect().top<=v+1&&(document.scrollingElement||document.documentElement).scrollTop>4); }
window.addEventListener('scroll',()=>{ try{ ixTpSync(); ixTpStuck(); }catch(e){} },{passive:true});
/* Profile: sticky page tabs hug the top bar and get a solid band once stuck */
document.addEventListener('scroll',e=>{ const sc=e.target; if(!sc||!sc.id||!/^(profile|sx)-scroll$/.test(sc.id)) return; const T=sc.querySelector(':scope > .pfp-tabs'); if(!T) return; const t=parseFloat(getComputedStyle(T).top)||0, r=T.getBoundingClientRect().top-sc.getBoundingClientRect().top; T.classList.toggle('pft-stuck',sc.scrollTop>8&&r<=t+(parseFloat(getComputedStyle(sc).paddingTop)||0)+2); },true);
/* Text & Stickers: recently used row */
const PSR_K='treesh_ps_recent';
const psrList=()=>{ const l=LS.get(PSR_K,[]); return Array.isArray(l)?l.filter(x=>x&&(x.t==='p'?MK_PACK.some(m=>m.id===x.v):x.t==='e')):[]; };
function psrHtml(){ const l=psrList(); if(!l.length) return ''; return `<div class="psr" data-testid="ps-recent"><p class="ps-sub"><i data-lucide="history"></i>Recently used<button type="button" data-psr-clear data-testid="ps-recent-clear" class="psr-clear">Clear</button></p><div class="psr-row no-scrollbar">${l.map((x,i)=>x.t==='p'?`<button type="button" data-ps-pack="${x.v}" data-testid="ps-recent-${i}" class="psr-it" aria-label="Add sticker again"><img src="${mkPackSrc(x.v)}" alt=""></button>`:`<button type="button" data-ps-emoji="${x.v}" data-testid="ps-recent-${i}" class="psr-it is-e" aria-label="Add ${x.v} again">${x.v}</button>`).join('')}</div></div>`; }
function psrPaint(){ const host=document.querySelector('#ps-panel [data-testid=ps-text-stickers]'); if(!host) return; const old=host.querySelector('.psr'); const h=psrHtml(); if(old) old.remove(); if(h){ host.insertAdjacentHTML('afterbegin',h); icons(); } }
const _psRTpsr=psRenderTool; psRenderTool=function(){ const r=_psRTpsr.apply(this,arguments); if(_cv&&_cv.tool==='text') psrPaint(); return r; };
const _cvRLPpsr=cvRenderLayerPanel; cvRenderLayerPanel=function(){ const r=_cvRLPpsr.apply(this,arguments); try{ if(_cv&&_cv.tool==='text') psrPaint(); }catch(e){} return r; };
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest; if(!t) return; if(e.target.closest('[data-psr-clear]')){ e.preventDefault(); e.stopImmediatePropagation(); LS.set(PSR_K,[]); psrPaint(); return; }
  const b=e.target.closest('#ps-panel [data-ps-pack], #ps-panel [data-ps-emoji]'); if(!b) return; const it=b.dataset.psPack?{t:'p',v:b.dataset.psPack}:{t:'e',v:b.dataset.psEmoji}; const l=psrList().filter(x=>!(x.t===it.t&&x.v===it.v)); l.unshift(it); LS.set(PSR_K,l.slice(0,12)); setTimeout(psrPaint,60); },true);
/* Song details (player): everything on the song's page, right in the sheet */
function mdxHtml(s){ const dur=sgpDur(s), more=sgpMore(s), sim=sgpSimilar(s);
  const h=`<div class="sgp mdx" data-testid="metadata-rich">
    <button type="button" data-act="song-open" data-id="${s.id}" data-testid="open-song-page" class="mdx-open press"><i data-lucide="square-arrow-out-up-right"></i><span><b>Open the song page</b><small>Full view with everything below</small></span><i data-lucide="chevron-right"></i></button>
    ${sgpYouHtml(s,sgpYou(s))}${sgpCreditsHtml(s)}${sgpLyrics(s)}${sgpFactsHtml(s,dur)}
    ${sgpRow('More from '+esc(s.artist),more.length+' song'+(more.length!==1?'s':''),more,'more-from-artist-row','artist:'+((s.artistIds||[])[0]||''))}
    ${sgpRow('Similar vibe',[s.genre,...moodTags(s)].filter(Boolean).map(esc).join(' \u00b7 '),sim,'similar-songs-row','sgp-sim:'+s.id,_sgpWhy[s.id])}</div>`;
  return h.replace(/data-testid="(?!metadata-rich|open-song-page)/g,'data-testid="meta-'); }
function mdxPaint(id){ const s=SONG_BY_ID[id]; if(!s) return; document.querySelectorAll('#npx .pm-meta-scroll, #modal .pm-meta-scroll').forEach(sc=>{ const y=sc.scrollTop; sc.innerHTML=mdxHtml(s); sc.scrollTop=y; sc.dataset.mdx=id; }); icons(); }
const _om9zzzf=openMetadata; openMetadata=function(songId){ const r=_om9zzzf.apply(this,arguments); try{ mdxPaint(songId); }catch(e){ console.warn('mdx',e); } return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('.pm-meta-scroll [data-act="sgp-ly-more"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const id=b.dataset.id; state._sgpLy=state._sgpLy===id?null:id; mdxPaint(id); },true);
/* PhotoCap draw: a brush tip outline follows the mouse so you see the size and colour before drawing */
function psTipD(){ const cv=document.getElementById('cv-canvas'); if(!cv||!_cv) return 0; const m={eraser:2.2,marker:2.6,neon:1.4}[_cv.brush]||1; return Math.max(3,(_cv.inkSize/400)*cv.getBoundingClientRect().width*m); }
function psTipEl(){ let t=document.getElementById('ps-tip'); if(!t){ t=document.createElement('div'); t.id='ps-tip'; t.setAttribute('aria-hidden','true'); t.setAttribute('data-testid','ps-brush-tip'); document.body.appendChild(t); } return t; }
function psTipShow(x,y){ const t=psTipEl(), d=psTipD(); t.style.width=t.style.height=d+'px'; t.style.transform=`translate(${x-d/2}px,${y-d/2}px)`; t.style.setProperty('--ink',_cv.ink); t.dataset.b=_cv.brush; t.classList.add('on'); }
function psTipHide(){ const t=document.getElementById('ps-tip'); if(t) t.classList.remove('on','is-peek'); }
let _psTipXY=null;
document.addEventListener('pointermove',e=>{ if(e.pointerType==='touch') return; const cv=e.target&&e.target.id==='cv-canvas'?e.target:null; if(cv&&_cv&&_cv.tool==='draw'&&document.getElementById('modal2')&&document.getElementById('modal2').contains(cv)){ _psTipXY=[e.clientX,e.clientY]; cv.classList.add('ps-tip-on'); psTipShow(e.clientX,e.clientY); } else if(document.getElementById('ps-tip')&&!(e.target&&e.target.closest&&e.target.closest('#ps-panel'))){ _psTipXY=null; psTipHide(); } },{passive:true});
const _psValUi9zzzf=psValUi; psValUi=function(k){ const r=_psValUi9zzzf.apply(this,arguments); if(k==='ink'&&_cv&&_cv.tool==='draw'){ const cv=document.getElementById('cv-canvas'); if(cv){ const b=cv.getBoundingClientRect(), p=_psTipXY||[b.left+b.width/2,b.top+b.height/2]; psTipShow(p[0],p[1]); const t=psTipEl(); t.classList.add('is-peek'); clearTimeout(t._h); if(!_psTipXY) t._h=setTimeout(psTipHide,900); } } return r; };
const _psRT9zzzfTip=psRenderTool; psRenderTool=function(){ const r=_psRT9zzzfTip.apply(this,arguments); const cvx=document.getElementById('cv-canvas'); if(cvx&&(!_cv||_cv.tool!=='draw')) cvx.classList.remove('ps-tip-on'); if(!_cv||_cv.tool!=='draw') psTipHide(); else if(_psTipXY) psTipShow(_psTipXY[0],_psTipXY[1]); return r; };
const _cmd9zzzf=typeof closeModal2==='function'?closeModal2:null; if(_cmd9zzzf) closeModal2=function(){ psTipHide(); return _cmd9zzzf.apply(this,arguments); };
/* PhotoCap desktop: no sideways scrolling. Tools in a grid, sliders instead of scroll dials */
const psDeskMQ=window.matchMedia('(min-width:1024px) and (hover:hover)');
function psDeskSliders(){ const pn=document.getElementById('ps-panel'); if(!pn||!_cv) return; document.documentElement.classList.toggle('ps-desk',psDeskMQ.matches); if(!psDeskMQ.matches) return;
  pn.querySelectorAll('.ps-dial').forEach(d=>{ const k=d.dataset.dial, w=d.closest('.ps-dial-wrap'); if(!w||w.querySelector('.ps-rng')) return; const min=+d.dataset.min, max=+d.dataset.max, v=psGet(k);
    w.insertAdjacentHTML('beforeend',`<input type="range" class="ps-rng tr" min="${min}" max="${max}" step="1" value="${v}" data-ps-rng="${k}" data-testid="ps-range-${k}" aria-label="${esc(k)}" style="--fill:${(v-min)/(max-min)*100}%">`);
    const r=w.querySelector('.ps-rng'); r.addEventListener('input',()=>{ const n=+r.value; psSet(k,n); psValUi(k); psQueue(); }); r.addEventListener('change',()=>psSnap()); r.addEventListener('dblclick',()=>{ const home=k==='zoom'||k==='fstr'?100:0; psSet(k,home); psValUi(k); psQueue(); psSnap(); }); }); }
const _psValUiD=psValUi; psValUi=function(k){ const r=_psValUiD.apply(this,arguments); document.querySelectorAll('#ps-panel [data-ps-rng="'+k+'"]').forEach(x=>{ const v=psGet(k), min=+x.min, max=+x.max; if(+x.value!==v) x.value=v; x.style.setProperty('--fill',(v-min)/(max-min)*100+'%'); }); return r; };
const _psRTDesk=psRenderTool; psRenderTool=function(){ const r=_psRTDesk.apply(this,arguments); try{ psDeskSliders(); }catch(e){ console.warn('psdesk',e); } return r; };
psDeskMQ.addEventListener('change',()=>{ try{ if(_cv) psRenderTool(); }catch(e){} });
/* PhotoCap: stack filters. "Set filter" merges the current filter into the photo so another can go on top */
const _psState9zzzf=psState; psState=function(){ const o=JSON.parse(_psState9zzzf.apply(this,arguments)); o.src=_cv.src; o.sets=_cv.sets||0; return JSON.stringify(o); };
const _psRestore9zzzf=psRestore; psRestore=function(s){ const o=JSON.parse(s); if(o.src&&_cv&&o.src!==_cv.src){ const im=new Image(); im.onload=()=>{ if(!_cv) return; _cvImg=im; _psKey=''; psQueue(); if(typeof psThumbs==='function'&&_cv.tool==='filters') psThumbs(); }; im.src=o.src; } return _psRestore9zzzf.apply(this,arguments); };
async function psSetFilter(){ if(!_cv||!_cvImg||_cv.filter==='none'||_cv.taint) return; const im=_cvImg, W=im.naturalWidth||im.width, H=im.naturalHeight||im.height, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(im,0,0,W,H);
  const adj=_cv.adj; _cv.adj={}; let p; try{ p=psParams(); psPixels(x,W,H,p); } finally{ _cv.adj=adj; }
  const blob=await new Promise(r=>c.toBlob(r,'image/png')); if(!blob||!_cv) return; const url=URL.createObjectURL(blob), nm=(PS_FILTERS.find(f=>f.id===_cv.filter)||{}).name||'Filter';
  const ni=new Image(); ni.onload=()=>{ if(!_cv) return; _cvImg=ni; _cv.src=url; _cv.ownSrc=true; _cv.sets=(_cv.sets||0)+1; _cv.filter='none'; _cv.fstr=100; _psKey=''; psSnap(); psRenderTool(); psQueue(); if(typeof psThumbs==='function') psThumbs(); toast(nm+' set','Pick another filter to stack on top'); }; ni.src=url; }
const _psRTSet=psRenderTool; psRenderTool=function(){ const r=_psRTSet.apply(this,arguments); try{ if(_cv&&_cv.tool==='filters'){ const pn=document.querySelector('#ps-panel .ps-pane')||document.getElementById('ps-panel'); if(pn&&!pn.querySelector('[data-testid=ps-filter-set]')){ const on=_cv.filter&&_cv.filter!=='none'; pn.insertAdjacentHTML('beforeend',`<div class="ps-set"><button type="button" data-pc="ps-set" data-testid="ps-filter-set" class="ps-set-b press" ${on?'':'disabled'}><i data-lucide="layers-2"></i>Set filter</button><small>${on?'Merge this filter into the photo, then stack another on top.':(_cv.sets?`${_cv.sets} filter${_cv.sets>1?'s':''} set. Pick another to stack.`:'Pick a filter, then set it to stack more.')}</small></div>`); icons(); } } }catch(e){} return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-pc="ps-set"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); if(!b.disabled) psSetFilter(); },true);
document.addEventListener('click',e=>{ const f=e.target&&e.target.closest&&e.target.closest('#ps-panel [data-ps-filter]'); if(!f) return; setTimeout(()=>{ const b=document.querySelector('[data-testid=ps-filter-set]'); if(b){ const on=_cv&&_cv.filter!=='none'; b.disabled=!on; const sm=b.nextElementSibling; if(sm) sm.textContent=on?'Merge this filter into the photo, then stack another on top.':'Pick a filter, then set it to stack more.'; } },30); });
/* PhotoCap: double click / double tap a text layer to edit it right on the photo */
function cvlEdit(el){ const id=el.dataset.cvlId, L=_lh&&_lh.layers.find(x=>x.id===id); if(!L||L.kind==='img') return; const sp=el.querySelector('.bd-ptext-inner'); if(!sp||sp.isContentEditable) return;
  el.classList.add('cvl-editing'); sp.contentEditable='true'; sp.spellcheck=false; sp.setAttribute('data-testid','ps-text-inline-edit'); if(!(L.text||'').trim()) sp.textContent='';
  sp.focus(); try{ const r=document.createRange(); r.selectNodeContents(sp); const s=getSelection(); s.removeAllRanges(); s.addRange(r); }catch(e){}
  const stop=e=>e.stopPropagation(); ['pointerdown','pointermove','touchstart','mousedown'].forEach(t=>sp.addEventListener(t,stop));
  sp.addEventListener('input',()=>{ L.text=sp.innerText.replace(/\n+$/,''); const inp=document.querySelector(`#cv-layer-panel textarea, #cv-layer-panel input[type=text]`); if(inp&&document.activeElement!==inp) inp.value=L.text; });
  const done=()=>{ sp.removeEventListener('blur',done); L.text=sp.innerText.replace(/\n+$/,'').slice(0,300); sp.contentEditable='false'; el.classList.remove('cvl-editing'); try{ psSnap(); }catch(e){} cvRenderLayers(); try{ cvRenderLayerPanel(); }catch(e){} };
  sp.addEventListener('blur',done); sp.addEventListener('keydown',e=>{ e.stopPropagation(); if((e.key==='Enter'&&!e.shiftKey)||e.key==='Escape'){ e.preventDefault(); sp.blur(); } }); }
document.addEventListener('dblclick',e=>{ const el=e.target&&e.target.closest&&e.target.closest('#modal2 [data-cvl-id]'); if(!el||e.target.closest('.bd-ph-handle')) return; e.preventDefault(); e.stopPropagation(); cvlEdit(el); },true);
let _cvlTap=null; document.addEventListener('pointerup',e=>{ if(e.pointerType!=='touch') return; const el=e.target&&e.target.closest&&e.target.closest('#modal2 [data-cvl-id]'); if(!el||e.target.closest('.bd-ph-handle')){ _cvlTap=null; return; } const now=Date.now(), id=el.dataset.cvlId;
  if(_cvlTap&&_cvlTap.id===id&&now-_cvlTap.t<350&&Math.hypot(e.clientX-_cvlTap.x,e.clientY-_cvlTap.y)<24){ _cvlTap=null; setTimeout(()=>{ const f=document.querySelector(`#modal2 [data-cvl-id="${id}"]`); if(f) cvlEdit(f); },30); } else _cvlTap={id,t:now,x:e.clientX,y:e.clientY}; },true);
/* PhotoCap layers, Photoshop style: real previews, duplicate, copy / paste, front / back, shortcuts */
const _islThC={};
function islThumb(Ly){ const k=[Ly.kind,Ly.text,Ly.font,Ly.color,Ly.bold,Ly.italic].join('|'); if(_islThC[k]) return _islThC[k]; const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d');
  for(let i=0;i<8;i++) for(let j=0;j<8;j++){ x.fillStyle=(i+j)%2?'#3a3a44':'#2a2a32'; x.fillRect(i*12,j*12,12,12); }
  const t=String(Ly.text||'').split('\n')[0].slice(0,18)||' ', fam=(typeof SP_FONTS!=='undefined'&&SP_FONTS[Ly.font]&&SP_FONTS[Ly.font].css)||Ly.font||'system-ui, sans-serif';
  let fs=Ly.kind==='emoji'?60:44; x.textAlign='center'; x.textBaseline='middle';
  const set=()=>x.font=`${Ly.italic?'italic ':''}${Ly.bold===false?'500':'800'} ${fs}px ${fam}`; set(); while(fs>10&&x.measureText(t).width>84){ fs-=2; set(); }
  x.fillStyle=Ly.color||'#fff'; x.shadowColor='rgba(0,0,0,.45)'; x.shadowBlur=4; x.fillText(t,48,50); return _islThC[k]=c.toDataURL(); }
function islSel(){ return _cv&&(_cv.layers||[]).find(x=>x.id===_cv.sel); }
function islClone(L,off){ const n=JSON.parse(JSON.stringify(L)); n.id=bgUID(); if(off){ n.x=Math.min(95,(+n.x||50)+4); n.y=Math.min(95,(+n.y||50)+4); } return n; }
function islPut(n,after){ const A=_cv.layers; const i=after?A.indexOf(after):A.length-1; A.splice(i+1,0,n); _cv.sel=n.id; psSnap(); cvRenderLayers(); try{ cvRenderLayerPanel(); }catch(e){} if(_cv.tool==='layers') islRender(); }
function islDo(a){ if(!_cv) return; const L=islSel(), A=_cv.layers||[];
  if(a==='dup'&&L){ islPut(islClone(L,true),L); toast('Layer duplicated'); }
  else if(a==='copy'&&L){ window._islClip=JSON.parse(JSON.stringify(L)); toast('Layer copied','Paste it here or into another photo'); if(_cv.tool==='layers') islRender(); }
  else if(a==='paste'&&window._islClip){ islPut(islClone(window._islClip,true),L||null); toast('Layer pasted'); }
  else if((a==='front'||a==='back')&&L){ A.splice(A.indexOf(L),1); a==='front'?A.push(L):A.unshift(L); psSnap(); cvRenderLayers(); if(_cv.tool==='layers') islRender(); }
  else if(a==='del'&&L) islAct('del',L.id); }
const _islR9zzzf=islRender; islRender=function(){ const r=_islR9zzzf.apply(this,arguments); const pane=document.querySelector('#ps-panel .isl'); if(!pane||!_cv) return r;
  pane.querySelectorAll('[data-isl="sel"][data-id]').forEach(b=>{ const Ly=(_cv.layers||[]).find(x=>x.id===b.dataset.id); const th=b.querySelector('.isl-th'); if(Ly&&th&&Ly.kind!=='img') th.innerHTML=`<img src="${islThumb(Ly)}" alt="" data-testid="isl-thumb-${Ly.id}">`; });
  const L=islSel(), has=!!L, clip=!!window._islClip, B=(a,ic,l,dis)=>`<button type="button" data-islx="${a}" data-testid="isl-${a}" class="islx-b press" ${dis?'disabled':''} title="${l}"><i data-lucide="${ic}"></i><span>${l}</span></button>`;
  const bar=`<div class="islx" data-testid="isl-actions">${B('dup','copy-plus','Duplicate',!has)}${B('copy','clipboard-copy','Copy',!has)}${B('paste','clipboard-paste','Paste',!clip)}${B('front','bring-to-front','To front',!has)}${B('back','send-to-back','To back',!has)}${B('del','trash-2','Delete',!has)}</div>`;
  const list=pane.querySelector('.isl-list'); if(list&&!pane.querySelector('.islx')) list.insertAdjacentHTML('beforebegin',bar); icons(); return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-islx]'); if(!b||b.disabled) return; e.preventDefault(); e.stopImmediatePropagation(); islDo(b.dataset.islx); },true);
document.addEventListener('keydown',e=>{ if(!_cv||!document.querySelector('#modal2 .ps-root')) return; const t=e.target; if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName))) return; const m=e.metaKey||e.ctrlKey, k=e.key.toLowerCase();
  let a=null; if(m&&k==='d') a='dup'; else if(m&&k==='c') a='copy'; else if(m&&k==='v') a='paste'; else if(m&&e.key===']') a='front'; else if(m&&e.key==='[') a='back'; else if((e.key==='Delete'||e.key==='Backspace')&&islSel()) a='del';
  if(a&&(a==='paste'?window._islClip:islSel())){ e.preventDefault(); islDo(a); } });
