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
