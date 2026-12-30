/* ---------- P9zzztr: My Music is a normal page (#/mymusic) with one upload area ---------- */
MK_LABELS.mymusicpage='My Music'; if(typeof LIM_VIEW==='object') LIM_VIEW.mymusic=['studios','uploads'];
const ummOn=()=>state.view==='mymusic', ummUp=()=>!!document.querySelector('#view #um-root');
{ const _h=umHeaderHtml; umHeaderHtml=function(){ const t=document.createElement('template'); t.innerHTML=_h.apply(this,arguments); ['.um-head-glow','.um-head-top','.um-stack'].forEach(q=>t.content.querySelector(q)?.remove()); const h=t.content.querySelector('.um-head'), n=USER_SONGS.length;
  h.insertAdjacentHTML('afterbegin',`<div class="umm-top"><div class="min-w-0"><h1 class="font-display umm-t" data-testid="um-title">My Music</h1><p>${n?'Your own songs, saved on this device.':'Add your own songs and play them next to the catalog, even offline.'}</p></div></div>`);
  const a=h.querySelector('.um-head-acts'); if(a) h.querySelector('.umm-top').appendChild(a); if(!n) h.querySelector('.um-hero')?.remove(); return t.innerHTML; }; }
{ const _t=umToolsHtml; umToolsHtml=function(){ return USER_SONGS.length?_t.apply(this,arguments):''; }; }
{ const _b=umBodyHtml; umBodyHtml=function(){ return USER_SONGS.length?_b.apply(this,arguments):''; }; }
function ummHtml(){ umS(); return `<div class="umm" data-testid="music-manager"><button type="button" data-umm-back data-testid="um-close" class="albv-back press"><i data-lucide="arrow-left"></i>Studios</button><div id="um-root"><div class="um-panel umx umm-p"><div class="um-scroll" id="um-scroll">${umHeaderHtml()}<div class="umx-wrap">${umUpHtml()}</div><div class="um-sticky" id="um-tools-wrap">${umToolsHtml()}</div><div id="um-body" class="um-body">${umBodyHtml()}</div></div><div class="um-edit" id="um-edit" hidden></div></div></div></div>`; }
{ const _vl=viewLibrary; viewLibrary=function(){ return ummOn()?ummHtml():_vl.apply(this,arguments); }; }
function ummClean(){ umPvStop(); try{ amDestroyPreview(); }catch(e){} if(state.um) state.um.edit=null; _amEditId=null; }
/* a background refresh never throws away an open song editor */
{ const _r=renderView; renderView=function(){ if(ummOn()&&ummUp()&&state.um&&state.um.edit) return; if(!ummOn()&&ummUp()) ummClean(); if(ummOn()) document.querySelectorAll('body > #um-root').forEach(e=>e.remove()); return _r.apply(this,arguments); }; }
openMusicManager=function(){ state.umOpen=false; if(ummOn()&&ummUp()) return; ummClean(); try{ if(state.npOpen) closeNP(); }catch(e){} navigate('mymusic'); };
closeMusicManager=function(){ if(ummOn()){ ummClean(); navigate('studios'); } };
/* the older helpers only run while "open": tell them so just for the call */
const ummAs=f=>function(){ const p=ummUp(), o=state.umOpen; if(p) state.umOpen=true; try{ return f.apply(this,arguments); }finally{ if(p) state.umOpen=o; } };
umRefresh=ummAs(umRefresh);
{ const _e=umEditOpen; umEditOpen=function(){ if(!ummUp()) openMusicManager(); const r=ummAs(_e).apply(this,arguments); if(ummUp()) scrollTo(0,0); return r; }; }
{ const _a=openAddMusic; openAddMusic=function(tab,id){ if(id) return umEditOpen(id); if(!ummUp()){ closeModal(); openMusicManager(); return; } return ummAs(_a).apply(this,arguments); }; }
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-umm-back]')){ if(state.um&&state.um.edit) umEditClose(); else navigate('studios'); } });
document.addEventListener('dragover',e=>{ if(ummUp()&&e.dataTransfer&&[...e.dataTransfer.types].includes('Files')) document.getElementById('um-up')?.classList.add('is-over'); });
['drop','dragleave'].forEach(n=>document.addEventListener(n,e=>{ if(n==='drop'||!e.relatedTarget) document.getElementById('um-up')?.classList.remove('is-over'); }));
BK_LIST.push(['umed',()=>ummOn()&&!!(state.um&&state.um.edit),()=>umEditClose()]);
