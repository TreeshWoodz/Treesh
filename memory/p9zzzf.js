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
